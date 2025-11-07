using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Moq;
using Moq.Protected;
using System.Net;
using System.Text;
using System.Text.Json;
using Adage.Engage.Inspector.Configuration;
using Adage.Engage.Inspector.Services;
using Xunit;

namespace Adage.Engage.Inspector.Tests.Services;

public class GenCodeTests
{
    private readonly Mock<ILogger<GenCode>> _mockLogger;
    private readonly Mock<IConfiguration> _mockConfiguration;
    private readonly Mock<IOptions<EngageInspectorSettings>> _mockSettings;
    private readonly Mock<HttpMessageHandler> _mockHttpMessageHandler;
    private readonly HttpClient _httpClient;

    public GenCodeTests()
    {
        _mockLogger = new Mock<ILogger<GenCode>>();
        _mockConfiguration = new Mock<IConfiguration>();
        _mockSettings = new Mock<IOptions<EngageInspectorSettings>>();
        _mockHttpMessageHandler = new Mock<HttpMessageHandler>();
        _httpClient = new HttpClient(_mockHttpMessageHandler.Object);

        // Setup default configuration
        SetupConfiguration("test-api-key", "https://test.googleapis.com/", "gemini-pro", "30000", "2048", "0.7");
    }

    private void SetupConfiguration(string apiKey, string baseUrl, string model, string timeout, string maxTokens, string temperature)
    {
        // Setup settings with API key
        var settings = new EngageInspectorSettings
        {
            GeminiApiKey = apiKey
        };
        _mockSettings.Setup(s => s.Value).Returns(settings);

        // Setup other configuration
        _mockConfiguration.Setup(c => c["Gemini:BaseUrl"]).Returns(baseUrl);
        _mockConfiguration.Setup(c => c["Gemini:Model"]).Returns(model);
        _mockConfiguration.Setup(c => c["Gemini:Timeout"]).Returns(timeout);
        _mockConfiguration.Setup(c => c["Gemini:MaxTokens"]).Returns(maxTokens);
        _mockConfiguration.Setup(c => c["Gemini:Temperature"]).Returns(temperature);
    }

    [Fact]
    public async Task GenerateCodeAsync_WithValidResponse_ReturnsCssAndJavaScript()
    {
        // Arrange
        var geminiResponse = new
        {
            candidates = new[]
            {
                new
                {
                    content = new
                    {
                        parts = new[]
                        {
                            new
                            {
                                text = "```css\n.button { color: red; }\n```\n\n```javascript\nconst btn = document.querySelector('.button');\n```"
                            }
                        }
                    }
                }
            }
        };

        var responseContent = new StringContent(JsonSerializer.Serialize(geminiResponse), Encoding.UTF8, "application/json");
        var httpResponse = new HttpResponseMessage
        {
            StatusCode = HttpStatusCode.OK,
            Content = responseContent
        };

        _mockHttpMessageHandler
            .Protected()
            .Setup<Task<HttpResponseMessage>>(
                "SendAsync",
                ItExpr.IsAny<HttpRequestMessage>(),
                ItExpr.IsAny<CancellationToken>())
            .ReturnsAsync(httpResponse);

        var service = new GenCode(_httpClient, _mockLogger.Object, _mockConfiguration.Object, _mockSettings.Object);

        // Act
        var result = await service.GenerateCodeAsync("Make the button red", ".button");

        // Assert
        Assert.True(result.Success);
        Assert.Contains("color: red", result.Css);
        Assert.Contains("querySelector", result.Javascript);
        Assert.Null(result.ErrorMessage);
    }

    [Fact]
    public async Task GenerateCodeAsync_WithOnlyCss_ReturnsOnlyCss()
    {
        // Arrange
        var geminiResponse = new
        {
            candidates = new[]
            {
                new
                {
                    content = new
                    {
                        parts = new[]
                        {
                            new
                            {
                                text = "```css\n.button { color: blue; }\n```"
                            }
                        }
                    }
                }
            }
        };

        var responseContent = new StringContent(JsonSerializer.Serialize(geminiResponse), Encoding.UTF8, "application/json");
        var httpResponse = new HttpResponseMessage
        {
            StatusCode = HttpStatusCode.OK,
            Content = responseContent
        };

        _mockHttpMessageHandler
            .Protected()
            .Setup<Task<HttpResponseMessage>>(
                "SendAsync",
                ItExpr.IsAny<HttpRequestMessage>(),
                ItExpr.IsAny<CancellationToken>())
            .ReturnsAsync(httpResponse);

        var service = new GenCode(_httpClient, _mockLogger.Object, _mockConfiguration.Object, _mockSettings.Object);

        // Act
        var result = await service.GenerateCodeAsync("Style the button", ".button");

        // Assert
        Assert.True(result.Success);
        Assert.Contains("color: blue", result.Css);
        Assert.Empty(result.Javascript);
    }

    [Fact]
    public async Task GenerateCodeAsync_WithOnlyJavaScript_ReturnsOnlyJavaScript()
    {
        // Arrange
        var geminiResponse = new
        {
            candidates = new[]
            {
                new
                {
                    content = new
                    {
                        parts = new[]
                        {
                            new
                            {
                                text = "```javascript\nalert('Hello');\n```"
                            }
                        }
                    }
                }
            }
        };

        var responseContent = new StringContent(JsonSerializer.Serialize(geminiResponse), Encoding.UTF8, "application/json");
        var httpResponse = new HttpResponseMessage
        {
            StatusCode = HttpStatusCode.OK,
            Content = responseContent
        };

        _mockHttpMessageHandler
            .Protected()
            .Setup<Task<HttpResponseMessage>>(
                "SendAsync",
                ItExpr.IsAny<HttpRequestMessage>(),
                ItExpr.IsAny<CancellationToken>())
            .ReturnsAsync(httpResponse);

        var service = new GenCode(_httpClient, _mockLogger.Object, _mockConfiguration.Object, _mockSettings.Object);

        // Act
        var result = await service.GenerateCodeAsync("Add an alert", ".button");

        // Assert
        Assert.True(result.Success);
        Assert.Empty(result.Css);
        Assert.Contains("alert", result.Javascript);
    }

    [Fact]
    public async Task GenerateCodeAsync_WithHttpError401_ReturnsConfigurationErrorMessage()
    {
        // Arrange
        var httpResponse = new HttpResponseMessage
        {
            StatusCode = HttpStatusCode.Unauthorized,
            Content = new StringContent("Unauthorized", Encoding.UTF8)
        };

        _mockHttpMessageHandler
            .Protected()
            .Setup<Task<HttpResponseMessage>>(
                "SendAsync",
                ItExpr.IsAny<HttpRequestMessage>(),
                ItExpr.IsAny<CancellationToken>())
            .ReturnsAsync(httpResponse);

        var service = new GenCode(_httpClient, _mockLogger.Object, _mockConfiguration.Object, _mockSettings.Object);

        // Act
        var result = await service.GenerateCodeAsync("Test prompt", ".test");

        // Assert
        Assert.False(result.Success);
        Assert.Equal("AI service is not configured. Please contact your administrator.", result.ErrorMessage);
    }

    [Fact]
    public async Task GenerateCodeAsync_WithHttpError429_ReturnsRateLimitErrorMessage()
    {
        // Arrange
        var httpResponse = new HttpResponseMessage
        {
            StatusCode = (HttpStatusCode)429,
            Content = new StringContent("Rate limit exceeded", Encoding.UTF8)
        };

        _mockHttpMessageHandler
            .Protected()
            .Setup<Task<HttpResponseMessage>>(
                "SendAsync",
                ItExpr.IsAny<HttpRequestMessage>(),
                ItExpr.IsAny<CancellationToken>())
            .ReturnsAsync(httpResponse);

        var service = new GenCode(_httpClient, _mockLogger.Object, _mockConfiguration.Object, _mockSettings.Object);

        // Act
        var result = await service.GenerateCodeAsync("Test prompt", ".test");

        // Assert
        Assert.False(result.Success);
        Assert.Equal("AI service rate limit exceeded. Please try again in a few minutes.", result.ErrorMessage);
    }

    [Fact]
    public async Task GenerateCodeAsync_WithTimeout_ReturnsTimeoutErrorMessage()
    {
        // Arrange
        _mockHttpMessageHandler
            .Protected()
            .Setup<Task<HttpResponseMessage>>(
                "SendAsync",
                ItExpr.IsAny<HttpRequestMessage>(),
                ItExpr.IsAny<CancellationToken>())
            .ThrowsAsync(new TaskCanceledException("Request timeout"));

        var service = new GenCode(_httpClient, _mockLogger.Object, _mockConfiguration.Object, _mockSettings.Object);

        // Act
        var result = await service.GenerateCodeAsync("Test prompt", ".test");

        // Assert
        Assert.False(result.Success);
        Assert.Equal("AI service is taking too long to respond. Please try again.", result.ErrorMessage);
    }

    [Fact]
    public async Task GenerateCodeAsync_WithEmptyResponse_ReturnsInvalidResponseErrorMessage()
    {
        // Arrange
        var geminiResponse = new
        {
            candidates = Array.Empty<object>()
        };

        var responseContent = new StringContent(JsonSerializer.Serialize(geminiResponse), Encoding.UTF8, "application/json");
        var httpResponse = new HttpResponseMessage
        {
            StatusCode = HttpStatusCode.OK,
            Content = responseContent
        };

        _mockHttpMessageHandler
            .Protected()
            .Setup<Task<HttpResponseMessage>>(
                "SendAsync",
                ItExpr.IsAny<HttpRequestMessage>(),
                ItExpr.IsAny<CancellationToken>())
            .ReturnsAsync(httpResponse);

        var service = new GenCode(_httpClient, _mockLogger.Object, _mockConfiguration.Object, _mockSettings.Object);

        // Act
        var result = await service.GenerateCodeAsync("Test prompt", ".test");

        // Assert
        Assert.False(result.Success);
        Assert.Equal("AI service returned an invalid response. Please try again.", result.ErrorMessage);
    }

    [Fact]
    public async Task GenerateCodeAsync_WithMalformedJson_ReturnsGenericErrorMessage()
    {
        // Arrange
        var httpResponse = new HttpResponseMessage
        {
            StatusCode = HttpStatusCode.OK,
            Content = new StringContent("{ invalid json", Encoding.UTF8, "application/json")
        };

        _mockHttpMessageHandler
            .Protected()
            .Setup<Task<HttpResponseMessage>>(
                "SendAsync",
                ItExpr.IsAny<HttpRequestMessage>(),
                ItExpr.IsAny<CancellationToken>())
            .ReturnsAsync(httpResponse);

        var service = new GenCode(_httpClient, _mockLogger.Object, _mockConfiguration.Object, _mockSettings.Object);

        // Act
        var result = await service.GenerateCodeAsync("Test prompt", ".test");

        // Assert
        Assert.False(result.Success);
        Assert.Equal("An error occurred while generating code. Please try again.", result.ErrorMessage);
    }

    [Fact]
    public async Task GenerateCodeAsync_WithMissingApiKey_ReturnsError()
    {
        // Arrange
        var mockConfig = new Mock<IConfiguration>();
        var mockSettings = new Mock<IOptions<EngageInspectorSettings>>();
        var settings = new EngageInspectorSettings { GeminiApiKey = string.Empty };
        mockSettings.Setup(s => s.Value).Returns(settings);

        var service = new GenCode(_httpClient, _mockLogger.Object, mockConfig.Object, mockSettings.Object);

        // Act
        var result = await service.GenerateCodeAsync("test prompt", ".test-selector");

        // Assert
        Assert.False(result.Success);
        Assert.Contains("AI service is not configured", result.ErrorMessage);
    }

    [Fact]
    public async Task GenerateCodeAsync_WithNullPrompt_ThrowsArgumentException()
    {
        // Arrange
        var service = new GenCode(_httpClient, _mockLogger.Object, _mockConfiguration.Object, _mockSettings.Object);

        // Act & Assert
        await Assert.ThrowsAsync<ArgumentException>(() =>
            service.GenerateCodeAsync(null!, ".test"));
    }

    [Fact]
    public async Task GenerateCodeAsync_WithEmptyPrompt_ThrowsArgumentException()
    {
        // Arrange
        var service = new GenCode(_httpClient, _mockLogger.Object, _mockConfiguration.Object, _mockSettings.Object);

        // Act & Assert
        await Assert.ThrowsAsync<ArgumentException>(() =>
            service.GenerateCodeAsync("", ".test"));
    }

    [Fact]
    public async Task GenerateCodeAsync_WithNullElementSelector_ThrowsArgumentException()
    {
        // Arrange
        var service = new GenCode(_httpClient, _mockLogger.Object, _mockConfiguration.Object, _mockSettings.Object);

        // Act & Assert
        await Assert.ThrowsAsync<ArgumentException>(() =>
            service.GenerateCodeAsync("Test prompt", null!));
    }

    [Fact]
    public async Task GenerateCodeAsync_WithEmptyElementSelector_ThrowsArgumentException()
    {
        // Arrange
        var service = new GenCode(_httpClient, _mockLogger.Object, _mockConfiguration.Object, _mockSettings.Object);

        // Act & Assert
        await Assert.ThrowsAsync<ArgumentException>(() =>
            service.GenerateCodeAsync("Test prompt", ""));
    }

    [Fact]
    public async Task GenerateCodeAsync_IncludesPromptAndSelectorInRequest()
    {
        // Arrange
        HttpRequestMessage? capturedRequest = null;

        var geminiResponse = new
        {
            candidates = new[]
            {
                new
                {
                    content = new
                    {
                        parts = new[]
                        {
                            new { text = "```css\n.test { color: red; }\n```" }
                        }
                    }
                }
            }
        };

        var responseContent = new StringContent(JsonSerializer.Serialize(geminiResponse), Encoding.UTF8, "application/json");
        var httpResponse = new HttpResponseMessage
        {
            StatusCode = HttpStatusCode.OK,
            Content = responseContent
        };

        _mockHttpMessageHandler
            .Protected()
            .Setup<Task<HttpResponseMessage>>(
                "SendAsync",
                ItExpr.IsAny<HttpRequestMessage>(),
                ItExpr.IsAny<CancellationToken>())
            .ReturnsAsync(httpResponse)
            .Callback<HttpRequestMessage, CancellationToken>((req, token) => capturedRequest = req);

        var service = new GenCode(_httpClient, _mockLogger.Object, _mockConfiguration.Object, _mockSettings.Object);

        // Act
        await service.GenerateCodeAsync("Make it red", ".my-button");

        // Assert
        Assert.NotNull(capturedRequest);
        var requestBody = await capturedRequest!.Content!.ReadAsStringAsync();
        Assert.Contains("Make it red", requestBody);
        Assert.Contains(".my-button", requestBody);
    }
}
