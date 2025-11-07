using System.ComponentModel.DataAnnotations;

namespace Adage.Engage.Inspector.Models;

/// <summary>
/// Payload for saving CSS and JavaScript to an A/B test variation in Umbraco Engage.
/// </summary>
public class EngageVariationPayload
{
    /// <summary>
    /// The ID of the A/B test variation.
    /// </summary>
    [Required(ErrorMessage = "Variation ID is required")]
    public string Id { get; set; } = string.Empty;

    /// <summary>
    /// CSS rules to apply to the variation.
    /// </summary>
    public string Css { get; set; } = string.Empty;

    /// <summary>
    /// JavaScript code to execute for the variation.
    /// </summary>
    public string Javascript { get; set; } = string.Empty;
}
