using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Umbraco.Cms.Web.BackOffice.Controllers;
using Umbraco.Cms.Web.Common.Attributes;
using Adage.Engage.Inspector.Configuration;
using Adage.Engage.Inspector.Models;
using Adage.Engage.Inspector.Services;

namespace Adage.Engage.Inspector.Controllers;

/// <summary>
/// API Controller for the Engage Inspector plugin.
/// Provides endpoints for inspecting and managing Umbraco Engage (uMarketingSuite) A/B test data.
/// </summary>
[PluginController("EngageInspector")]
public class EngageInspectorApiController : UmbracoAuthorizedApiController
{
    private readonly IEngageService _engageService;
    private readonly IGenCode _genCodeService;
    private readonly ILogger<EngageInspectorApiController> _logger;
    private readonly IOptions<EngageInspectorSettings> _settings;

    /// <summary>
    /// Initializes a new instance of the <see cref="EngageInspectorApiController"/> class.
    /// </summary>
    /// <param name="engageService">The Engage service for API interactions</param>
    /// <param name="genCodeService">The GenCode AI service for code generation</param>
    /// <param name="logger">The logger instance</param>
    /// <param name="settings">The settings configuration</param>
    public EngageInspectorApiController(
        IEngageService engageService,
        IGenCode genCodeService,
        ILogger<EngageInspectorApiController> logger,
        IOptions<EngageInspectorSettings> settings)
    {
        _engageService = engageService ?? throw new ArgumentNullException(nameof(engageService));
        _genCodeService = genCodeService ?? throw new ArgumentNullException(nameof(genCodeService));
        _logger = logger ?? throw new ArgumentNullException(nameof(logger));
        _settings = settings ?? throw new ArgumentNullException(nameof(settings));
    }

    /// <summary>
    /// Health check endpoint to verify the API is accessible and operational.
    /// </summary>
    /// <returns>HTTP 200 OK if the service is healthy.</returns>
    [HttpGet]
    public IActionResult HealthCheck()
    {
        return Ok(new { status = "healthy", message = "Engage Inspector API is operational" });
    }

    /// <summary>
    /// Gets the current Engage Inspector configuration settings.
    /// </summary>
    /// <returns>HTTP 200 OK with settings data.</returns>
    [HttpGet]
    public IActionResult GetSettings()
    {
        try
        {
            _logger.LogInformation("Retrieving Engage Inspector settings");

            var settingsValue = _settings.Value;

            var response = new SettingsResponse
            {
                geminiApiKey = string.IsNullOrWhiteSpace(settingsValue?.GeminiApiKey)
                    ? null
                    : settingsValue.GeminiApiKey
            };

            _logger.LogInformation("Successfully retrieved settings (GeminiApiKey configured: {IsConfigured})",
                !string.IsNullOrWhiteSpace(response.geminiApiKey));

            return Ok(response);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error while retrieving settings");
            return StatusCode(500, new { message = "An unexpected error occurred while retrieving settings" });
        }
    }

    #region A/B Test Variation Endpoints
    /// <summary>
    /// Load existing CSS and JavaScript from an A/B test variation.
    /// </summary>
    /// <param name="variationId">The variation ID to load</param>
    /// <returns>HTTP 200 OK with CSS and JavaScript strings, HTTP 400 for invalid ID, HTTP 404 if not found, HTTP 500 for server errors</returns>
    [HttpGet]
    public async Task<IActionResult> Load([FromQuery] string variationId)
    {
        if (string.IsNullOrWhiteSpace(variationId))
        {
            _logger.LogWarning("Load endpoint received null or empty variation ID");
            return BadRequest(new { message = "Variation ID is required" });
        }

        try
        {
            _logger.LogInformation("Attempting to load variation {VariationId}", variationId);

            var (css, javascript) = _engageService.LoadVariation(variationId);

            _logger.LogInformation("Successfully loaded variation {VariationId} (CSS length: {CssLength}, JS length: {JsLength})",
                variationId, css?.Length ?? 0, javascript?.Length ?? 0);

            // Return with camelCase property names for JavaScript frontend compatibility
            var response = new
            {
                css = css ?? string.Empty,
                javascript = javascript ?? string.Empty
            };

            return Ok(response);
        }
        catch (KeyNotFoundException ex)
        {
            _logger.LogWarning(ex, "Variation {VariationId} not found", variationId);
            return NotFound(new { message = $"Variation with ID '{variationId}' not found" });
        }
        catch (ArgumentException ex)
        {
            _logger.LogWarning(ex, "Invalid argument while loading variation");
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error while loading variation {VariationId}", variationId);
            return StatusCode(500, new { message = "An unexpected error occurred while loading variation" });
        }
    }

    /// <summary>
    /// Save CSS and JavaScript changes to an A/B test variation.
    /// </summary>
    /// <param name="payload">The payload containing variation ID, CSS, and JavaScript</param>
    /// <returns>HTTP 200 OK if save was successful, HTTP 400 for invalid payload, HTTP 500 for server errors</returns>
    [HttpPost]
    public async Task<IActionResult> Save([FromBody] EngageVariationPayload payload)
    {
        if (payload == null)
        {
            _logger.LogWarning("Save endpoint received null payload");
            return BadRequest(new { message = "Payload cannot be null" });
        }

        if (!ModelState.IsValid)
        {
            _logger.LogWarning("Save endpoint received invalid payload: {Errors}",
                string.Join(", ", ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage)));
            return BadRequest(ModelState);
        }

        try
        {
            _logger.LogInformation("Attempting to save variation {VariationId}", payload.Id);

            var success = _engageService.SaveVariation(
                payload.Id,
                payload.Css,
                payload.Javascript
            );

            if (success)
            {
                _logger.LogInformation("Successfully saved variation {VariationId}", payload.Id);
                return Ok(new { message = "Variation saved successfully" });
            }
            else
            {
                _logger.LogWarning("Failed to save variation {VariationId}", payload.Id);
                return StatusCode(500, new { message = "Failed to save variation to Umbraco Engage" });
            }
        }
        catch (ArgumentException ex)
        {
            _logger.LogWarning(ex, "Invalid argument while saving variation");
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error while saving variation {VariationId}", payload.Id);
            return StatusCode(500, new { message = "An unexpected error occurred while saving" });
        }
    }

    #endregion

    #region Personalization Test Variation Endpoints
    /// <summary>
    /// Load existing CSS and JavaScript from an A/B test variation.
    /// </summary>
    /// <param name="variationId">The variation ID to load</param>
    /// <returns>HTTP 200 OK with CSS and JavaScript strings, HTTP 400 for invalid ID, HTTP 404 if not found, HTTP 500 for server errors</returns>
    [HttpGet]
    public IActionResult LoadPersonalization([FromQuery] string variationId)
    {
        if (string.IsNullOrWhiteSpace(variationId))
        {
            _logger.LogWarning("Load endpoint received null or empty variation ID");
            return BadRequest(new { message = "Variation ID is required" });
        }

        try
        {
            _logger.LogInformation("Attempting to load variation {VariationId}", variationId);

            var (css, javascript) = _engageService.LoadPeronsalizationVariation(variationId);

            _logger.LogInformation("Successfully loaded variation {VariationId} (CSS length: {CssLength}, JS length: {JsLength})",
                variationId, css?.Length ?? 0, javascript?.Length ?? 0);

            // Return with camelCase property names for JavaScript frontend compatibility
            var response = new
            {
                css = css ?? string.Empty,
                javascript = javascript ?? string.Empty
            };

            return Ok(response);
        }
        catch (KeyNotFoundException ex)
        {
            _logger.LogWarning(ex, "Variation {VariationId} not found", variationId);
            return NotFound(new { message = $"Variation with ID '{variationId}' not found" });
        }
        catch (ArgumentException ex)
        {
            _logger.LogWarning(ex, "Invalid argument while loading variation");
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error while loading variation {VariationId}", variationId);
            return StatusCode(500, new { message = "An unexpected error occurred while loading variation" });
        }
    }

    /// <summary>
    /// Save CSS and JavaScript changes to an A/B test variation.
    /// </summary>
    /// <param name="payload">The payload containing variation ID, CSS, and JavaScript</param>
    /// <returns>HTTP 200 OK if save was successful, HTTP 400 for invalid payload, HTTP 500 for server errors</returns>
    [HttpPost]
    public IActionResult SavePersonalization([FromBody] EngageVariationPayload payload)
    {
        if (payload == null)
        {
            _logger.LogWarning("Save endpoint received null payload");
            return BadRequest(new { message = "Payload cannot be null" });
        }

        if (!ModelState.IsValid)
        {
            _logger.LogWarning("Save endpoint received invalid payload: {Errors}",
                string.Join(", ", ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage)));
            return BadRequest(ModelState);
        }

        try
        {
            _logger.LogInformation("Attempting to save variation {VariationId}", payload.Id);

            var success = _engageService.SavePersonalizationVariation(
                payload.Id,
                payload.Css,
                payload.Javascript
            );

            if (success)
            {
                _logger.LogInformation("Successfully saved variation {VariationId}", payload.Id);
                return Ok(new { message = "Variation saved successfully" });
            }
            else
            {
                _logger.LogWarning("Failed to save variation {VariationId}", payload.Id);
                return StatusCode(500, new { message = "Failed to save variation to Umbraco Engage" });
            }
        }
        catch (ArgumentException ex)
        {
            _logger.LogWarning(ex, "Invalid argument while saving variation");
            return BadRequest(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error while saving variation {VariationId}", payload.Id);
            return StatusCode(500, new { message = "An unexpected error occurred while saving" });
        }
    }

    #endregion

    #region Generate Code Endpoint

    /// <summary>
    /// Generate CSS and JavaScript code using AI based on a natural language prompt.
    /// </summary>
    /// <param name="request">The request payload containing the prompt and element selector</param>
    /// <returns>HTTP 200 OK with generated code, HTTP 400 for invalid payload, HTTP 500 for server errors</returns>
    [HttpPost]
    public async Task<IActionResult> Generate([FromBody] GeminiRequestPayload request)
    {
        if (request == null)
        {
            _logger.LogWarning("Generate endpoint received null payload");
            return BadRequest(new { error = "Payload cannot be null" });
        }

        if (!ModelState.IsValid)
        {
            _logger.LogWarning("Generate endpoint received invalid payload: {Errors}",
                string.Join(", ", ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage)));
            return BadRequest(new { error = "Invalid request payload" });
        }

        try
        {
            _logger.LogInformation("Generating code for prompt: {Prompt}, selector: {ElementSelector}, pageHtml length: {PageHtmlLength}",
                request.Prompt, request.ElementSelector, request.PageHtml?.Length ?? 0);

            var result = await _genCodeService.GenerateCodeAsync(request.Prompt, request.ElementSelector, request.PageHtml);

            if (!result.Success)
            {
                _logger.LogWarning("Code generation failed: {ErrorMessage}", result.ErrorMessage);
                return BadRequest(new { error = result.ErrorMessage });
            }

            _logger.LogInformation("Successfully generated code");

            // Return with camelCase property names for JavaScript frontend compatibility
            var response = new
            {
                css = result.Css,
                javascript = result.Javascript
            };

            return Ok(response);
        }
        catch (ArgumentException ex)
        {
            _logger.LogWarning(ex, "Invalid argument while generating code");
            return BadRequest(new { error = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error while generating code");
            return StatusCode(500, new { error = "An unexpected error occurred while generating code" });
        }
    }

    #endregion
}
