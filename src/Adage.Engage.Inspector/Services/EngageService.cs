using Microsoft.Extensions.Logging;
using Umbraco.Engage.Infrastructure.AbTesting.Repositories.Interfaces;
using Umbraco.Engage.Infrastructure.Personalization.AppliedPersonalizations;

namespace Adage.Engage.Inspector.Services;

/// <summary>
/// Service for interacting with the Umbraco Engage (uMarketingSuite) API.
/// Handles communication for saving CSS and JavaScript changes to A/B test variations.
/// </summary>
public class EngageService : IEngageService
{
    private readonly HttpClient _httpClient;
    private readonly ILogger<EngageService> _logger;
    private readonly IAbTestVariantRepository abTestRepository;
    private readonly IAppliedPersonalizationRepository appliedPersonalizationRepository;

    /// <summary>
    /// Initializes a new instance of the <see cref="EngageService"/> class.
    /// </summary>
    /// <param name="httpClient">The HTTP client for API requests</param>
    /// <param name="logger">The logger instance</param>
    public EngageService(HttpClient httpClient, ILogger<EngageService> logger, 
        IAbTestVariantRepository abTestRepository, IAppliedPersonalizationRepository personalizationRepository)
    {
        _httpClient = httpClient ?? throw new ArgumentNullException(nameof(httpClient));
        _logger = logger ?? throw new ArgumentNullException(nameof(logger));
        this.abTestRepository = abTestRepository;
        this.appliedPersonalizationRepository = personalizationRepository;
    }

    #region AB Testing

    /// <inheritdoc/>
    public (string css, string javascript) LoadVariation(string id)
    {
        if (string.IsNullOrWhiteSpace(id))
        {
            throw new ArgumentException("Variation ID cannot be null or empty", nameof(id));
        }

        try
        {
            _logger.LogInformation("Loading variation {VariationId}", id);

            var testInfo = abTestRepository.GetById(long.Parse(id));
            if (testInfo == null)
            {
                _logger.LogWarning("Variation {VariationId} not found", id);
                throw new KeyNotFoundException($"Variation with ID '{id}' not found");
            }

            _logger.LogInformation("Successfully loaded variation {VariationId} with CSS length: {CssLength}, JS length: {JsLength}",
                id, testInfo.Css?.Length ?? 0, testInfo.Javascript?.Length ?? 0);

            return (testInfo.Css ?? string.Empty, testInfo.Javascript ?? string.Empty);
        }
        catch (KeyNotFoundException)
        {
            throw; // Re-throw KeyNotFoundException as-is
        }
        catch (FormatException ex)
        {
            _logger.LogError(ex, "Invalid variation ID format: {VariationId}", id);
            throw new ArgumentException($"Invalid variation ID format: {id}", nameof(id), ex);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error while loading variation {VariationId}", id);
            throw;
        }
    }


    /// <inheritdoc/>
    public bool SaveVariation(string id, string css, string javascript)
    {
        if (string.IsNullOrWhiteSpace(id))
        {
            throw new ArgumentException("Variation ID cannot be null or empty", nameof(id));
        }
        var testInfo = abTestRepository.GetById(long.Parse(id));
        if (testInfo == null)
        {
            _logger.LogInformation($"variation {id} not found", id);
            return false;
        }
        try
        {
            _logger.LogInformation("Saving variation {VariationId} with CSS length: {CssLength}, JS length: {JsLength}",
                id, css?.Length ?? 0, javascript?.Length ?? 0);

            // TODO: Replace with actual Umbraco Engage API endpoint when available
            // For now, this is a placeholder implementation that simulates the API call
            // The actual endpoint structure will depend on the Umbraco Engage API documentation

            testInfo.Css = css;
            testInfo.Javascript = javascript;

            abTestRepository.Update(testInfo);
            _logger.LogInformation("Successfully saved variation {VariationId}", id);
            return true;
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "HTTP error while saving variation {VariationId}", id);
            return false;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error while saving variation {VariationId}", id);
            return false;
        }
    }
    #endregion

    #region Personalization Variations

    /// <inheritdoc/>
    public (string css, string javascript) LoadPeronsalizationVariation(string id)
    {
        if (string.IsNullOrWhiteSpace(id))
        {
            throw new ArgumentException("Variation ID cannot be null or empty", nameof(id));
        }

        try
        {
            _logger.LogInformation("Loading variation {VariationId}", id);

            var testInfo = appliedPersonalizationRepository.GetById(long.Parse(id));
            if (testInfo == null)
            {
                _logger.LogWarning("Variation {VariationId} not found", id);
                throw new KeyNotFoundException($"Variation with ID '{id}' not found");
            }

            _logger.LogInformation("Successfully loaded variation {VariationId} with CSS length: {CssLength}, JS length: {JsLength}",
                id, testInfo.Css?.Length ?? 0, testInfo.Javascript?.Length ?? 0);

            return (testInfo.Css ?? string.Empty, testInfo.Javascript ?? string.Empty);
        }
        catch (KeyNotFoundException)
        {
            throw; // Re-throw KeyNotFoundException as-is
        }
        catch (FormatException ex)
        {
            _logger.LogError(ex, "Invalid variation ID format: {VariationId}", id);
            throw new ArgumentException($"Invalid variation ID format: {id}", nameof(id), ex);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error while loading variation {VariationId}", id);
            throw;
        }
    }


    /// <inheritdoc/>
    public bool SavePersonalizationVariation(string id, string css, string javascript)
    {
        if (string.IsNullOrWhiteSpace(id))
        {
            throw new ArgumentException("Variation ID cannot be null or empty", nameof(id));
        }
        var testInfo = appliedPersonalizationRepository.GetById(long.Parse(id));
        if (testInfo == null)
        {
            _logger.LogInformation($"variation {id} not found", id);
            return false;
        }
        try
        {
            _logger.LogInformation("Saving variation {VariationId} with CSS length: {CssLength}, JS length: {JsLength}",
                id, css?.Length ?? 0, javascript?.Length ?? 0);

            // TODO: Replace with actual Umbraco Engage API endpoint when available
            // For now, this is a placeholder implementation that simulates the API call
            // The actual endpoint structure will depend on the Umbraco Engage API documentation

            testInfo.Css = css;
            testInfo.Javascript = javascript;

            appliedPersonalizationRepository.Save(testInfo);
            _logger.LogInformation("Successfully saved variation {VariationId}", id);
            return true;
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "HTTP error while saving variation {VariationId}", id);
            return false;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unexpected error while saving variation {VariationId}", id);
            return false;
        }
    }
    #endregion
}
