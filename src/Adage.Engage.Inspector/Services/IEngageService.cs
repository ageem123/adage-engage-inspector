namespace Adage.Engage.Inspector.Services;

/// <summary>
/// Service interface for interacting with the Umbraco Engage (uMarketingSuite) API.
/// </summary>
public interface IEngageService
{
    /// <summary>
    /// Saves CSS and JavaScript changes to an A/B test variation.
    /// </summary>
    /// <param name="id">The variation ID</param>
    /// <param name="css">The CSS rules to apply</param>
    /// <param name="javascript">The JavaScript code to execute</param>
    /// <returns>True if the save was successful, false otherwise</returns>
    bool SaveVariation(string id, string css, string javascript);

    /// <summary>
    /// Loads CSS and JavaScript from an existing A/B test variation.
    /// </summary>
    /// <param name="id">The variation ID</param>
    /// <returns>A tuple containing CSS and JavaScript strings</returns>
    /// <exception cref="KeyNotFoundException">Thrown when the variation is not found</exception>
    (string css, string javascript) LoadVariation(string id);

    /// <summary>
    /// Saves CSS and JavaScript changes to an A/B test variation.
    /// </summary>
    /// <param name="id">The variation ID</param>
    /// <param name="css">The CSS rules to apply</param>
    /// <param name="javascript">The JavaScript code to execute</param>
    /// <returns>True if the save was successful, false otherwise</returns>
    bool SavePersonalizationVariation(string id, string css, string javascript);

    /// <summary>
    /// Loads CSS and JavaScript from an existing A/B test variation.
    /// </summary>
    /// <param name="id">The variation ID</param>
    /// <returns>A tuple containing CSS and JavaScript strings</returns>
    /// <exception cref="KeyNotFoundException">Thrown when the variation is not found</exception>
    (string css, string javascript) LoadPeronsalizationVariation(string id);
}
