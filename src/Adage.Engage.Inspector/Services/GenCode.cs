using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.RegularExpressions;
using Adage.Engage.Inspector.Configuration;

namespace Adage.Engage.Inspector.Services;

/// <summary>
/// Service for communicating with the Google Gemini API to generate CSS and JavaScript code from natural language prompts.
/// </summary>
public class GenCode : IGenCode
{
    private readonly HttpClient _httpClient;
    private readonly ILogger<GenCode> _logger;
    private readonly IConfiguration _configuration;
    private readonly EngageInspectorSettings _settings;
    private readonly string _baseUrl;
    private readonly string _model;
    private readonly int _timeout;
    private readonly int _maxTokens;
    private readonly double _temperature;

    /// <summary>
    /// Initializes a new instance of the <see cref="GenCode"/> class.
    /// </summary>
    /// <param name="httpClient">The HTTP client for API requests</param>
    /// <param name="logger">The logger instance</param>
    /// <param name="configuration">The configuration instance for accessing API settings</param>
    /// <param name="settings">The Engage Inspector settings containing the API key</param>
    public GenCode(
        HttpClient httpClient,
        ILogger<GenCode> logger,
        IConfiguration configuration,
        IOptions<EngageInspectorSettings> settings)
    {
        _httpClient = httpClient ?? throw new ArgumentNullException(nameof(httpClient));
        _logger = logger ?? throw new ArgumentNullException(nameof(logger));
        _configuration = configuration ?? throw new ArgumentNullException(nameof(configuration));
        _settings = settings?.Value ?? throw new ArgumentNullException(nameof(settings));

        // Load configuration values
        _baseUrl = _configuration["Gemini:BaseUrl"] ?? "https://generativelanguage.googleapis.com/";
        _model = _configuration["Gemini:Model"] ?? "gemini-2.5-pro";
        _timeout = int.TryParse(_configuration["Gemini:Timeout"], out var timeout) ? timeout : 30000;
        _maxTokens = int.TryParse(_configuration["Gemini:MaxTokens"], out var maxTokens) ? maxTokens : 2048;
        _temperature = double.TryParse(_configuration["Gemini:Temperature"], out var temperature) ? temperature : 0.7;

        // Configure HttpClient
        _httpClient.Timeout = TimeSpan.FromMilliseconds(_timeout);
    }

    /// <inheritdoc/>
    public async Task<GenCodeResponse> GenerateCodeAsync(string prompt, string elementSelector, string? pageHtml = null)
    {
        if (string.IsNullOrWhiteSpace(prompt))
        {
            throw new ArgumentException("Prompt cannot be null or empty", nameof(prompt));
        }

        if (string.IsNullOrWhiteSpace(elementSelector))
        {
            throw new ArgumentException("Element selector cannot be null or empty", nameof(elementSelector));
        }

        if (string.IsNullOrWhiteSpace(_settings.GeminiApiKey))
        {
            _logger.LogError("Gemini API key is not configured in EngageInspector:GeminiApiKey setting");
            return new GenCodeResponse
            {
                Success = false,
                ErrorMessage = "AI service is not configured. Please contact your administrator."
            };
        }

        try
        {
            _logger.LogInformation("Generating code for element selector: {ElementSelector}, with page HTML: {HasPageHtml}",
                elementSelector, !string.IsNullOrWhiteSpace(pageHtml));

            // Construct the full prompt with system instructions
            var fullPrompt = BuildPrompt(prompt, elementSelector, pageHtml);

            // Build the request payload
            var requestPayload = new
            {
                contents = new[]
                {
                    new
                    {
                        parts = new[]
                        {
                            new { text = fullPrompt }
                        }
                    }
                },
                generationConfig = new
                {
                    temperature = _temperature,
                    maxOutputTokens = _maxTokens
                }
            };

            // Build the request URL with API key
            var requestUrl = $"{_baseUrl}v1beta/models/{_model}:generateContent?key={_settings.GeminiApiKey}";

            // Make the API request
            var response = await _httpClient.PostAsJsonAsync(requestUrl, requestPayload);

            // Handle HTTP errors
            if (!response.IsSuccessStatusCode)
            {
                return await HandleErrorResponse(response);
            }

            // Parse the response
            var responseContent = await response.Content.ReadAsStringAsync();
            var geminiApiResponse = JsonSerializer.Deserialize<GeminiApiResponse>(responseContent, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });

            if (geminiApiResponse?.Candidates == null || geminiApiResponse.Candidates.Length == 0)
            {
                _logger.LogWarning("Gemini API returned no candidates in response");
                return new GenCodeResponse
                {
                    Success = false,
                    ErrorMessage = "AI service returned an invalid response. Please try again."
                };
            }

            // Extract the generated text
            var generatedText = geminiApiResponse.Candidates[0]?.Content?.Parts?[0]?.Text;

            if (string.IsNullOrWhiteSpace(generatedText))
            {
                _logger.LogWarning("Gemini API returned empty text");
                return new GenCodeResponse
                {
                    Success = false,
                    ErrorMessage = "AI service returned an invalid response. Please try again."
                };
            }

            // Log the raw generated text for debugging
            _logger.LogDebug("Raw generated text from Gemini: {GeneratedText}", generatedText);

            // Parse CSS and JavaScript from the generated text
            var (css, javascript) = ParseGeneratedCode(generatedText);

            _logger.LogInformation("Successfully generated code. CSS length: {CssLength}, JS length: {JsLength}",
                css.Length, javascript.Length);

            return new GenCodeResponse
            {
                Success = true,
                Css = css,
                Javascript = javascript
            };
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "HTTP error while calling Gemini API");
            return new GenCodeResponse
            {
                Success = false,
                ErrorMessage = "An error occurred while generating code. Please try again."
            };
        }
        catch (TaskCanceledException ex)
        {
            _logger.LogError(ex, "Timeout while calling Gemini API");
            return new GenCodeResponse
            {
                Success = false,
                ErrorMessage = "AI service is taking too long to respond. Please try again."
            };
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error while calling Gemini API");
            return new GenCodeResponse
            {
                Success = false,
                ErrorMessage = "An error occurred while generating code. Please try again."
            };
        }
    }

    /// <summary>
    /// Builds the full prompt with system instructions for the Gemini API.
    /// </summary>
    private string BuildPrompt(string userPrompt, string elementSelector, string? pageHtml)
    {
        var promptBuilder = new System.Text.StringBuilder();
        promptBuilder.AppendLine("You are a code generator for web development. Generate valid CSS and/or JavaScript code based on the user's request.");
        promptBuilder.AppendLine();
        promptBuilder.AppendLine("IMPORTANT INSTRUCTIONS:");
        promptBuilder.AppendLine("- Generate ONLY valid CSS and/or JavaScript code");
        promptBuilder.AppendLine("- Format CSS code blocks with ```css");
        promptBuilder.AppendLine("- Format JavaScript code blocks with ```javascript");
        promptBuilder.AppendLine($"- Target the element selector: {elementSelector}");
        promptBuilder.AppendLine("- Ensure code is safe and does not include malicious content");
        promptBuilder.AppendLine("- when creating javascript create it using the mutation observer pattern to observe changes to the element selector");
        promptBuilder.AppendLine();

        // Include page HTML context if provided
        if (!string.IsNullOrWhiteSpace(pageHtml))
        {
            promptBuilder.AppendLine("CURRENT PAGE HTML CONTEXT:");
            promptBuilder.AppendLine(pageHtml);
            promptBuilder.AppendLine();
        }

        promptBuilder.AppendLine($"User Request: {userPrompt}");
        promptBuilder.AppendLine();
        promptBuilder.AppendLine($"Element Selector: {elementSelector}");

        return promptBuilder.ToString();
    }

    /// <summary>
    /// Parses CSS and JavaScript code blocks from the generated text.
    /// </summary>
    private (string css, string javascript) ParseGeneratedCode(string generatedText)
    {
        var css = string.Empty;
        var javascript = string.Empty;

        // Extract CSS code blocks
        var cssPattern = @"```css\s*(.*?)\s*```";
        var cssMatch = Regex.Match(generatedText, cssPattern, RegexOptions.Singleline | RegexOptions.IgnoreCase);
        if (cssMatch.Success)
        {
            css = cssMatch.Groups[1].Value.Trim();
            _logger.LogDebug("Extracted CSS: {Css}", css);
        }
        else
        {
            _logger.LogDebug("No CSS code block found in generated text");
        }

        // Extract JavaScript code blocks
        var jsPattern = @"```(?:javascript|js)\s*(.*?)\s*```";
        var jsMatch = Regex.Match(generatedText, jsPattern, RegexOptions.Singleline | RegexOptions.IgnoreCase);
        if (jsMatch.Success)
        {
            javascript = jsMatch.Groups[1].Value.Trim();
            _logger.LogDebug("Extracted JavaScript: {Javascript}", javascript);
        }
        else
        {
            _logger.LogDebug("No JavaScript code block found in generated text");
        }

        return (css, javascript);
    }

    /// <summary>
    /// Handles error responses from the Gemini API.
    /// </summary>
    private async Task<GenCodeResponse> HandleErrorResponse(HttpResponseMessage response)
    {
        var statusCode = (int)response.StatusCode;
        var errorContent = await response.Content.ReadAsStringAsync();

        _logger.LogError("Gemini API returned error {StatusCode}: {ErrorContent}", statusCode, errorContent);

        string errorMessage = statusCode switch
        {
            401 => "AI service is not configured. Please contact your administrator.",
            429 => "AI service rate limit exceeded. Please try again in a few minutes.",
            _ => "An error occurred while generating code. Please try again."
        };

        return new GenCodeResponse
        {
            Success = false,
            ErrorMessage = errorMessage
        };
    }
}

/// <summary>
/// Internal model for deserializing Gemini API responses.
/// </summary>
internal class GeminiApiResponse
{
    public GeminiCandidate[]? Candidates { get; set; }
}

internal class GeminiCandidate
{
    public GeminiContent? Content { get; set; }
}

internal class GeminiContent
{
    public GeminiPart[]? Parts { get; set; }
}

internal class GeminiPart
{
    public string? Text { get; set; }
}
