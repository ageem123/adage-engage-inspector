using System.ComponentModel.DataAnnotations;

namespace Adage.Engage.Inspector.Models;

/// <summary>
/// Payload for requesting AI-generated code from the Gemini API.
/// </summary>
public class GeminiRequestPayload
{
    /// <summary>
    /// The natural language prompt describing the desired code changes.
    /// </summary>
    [Required(ErrorMessage = "Prompt is required")]
    public string Prompt { get; set; } = string.Empty;

    /// <summary>
    /// The CSS selector for the target element.
    /// </summary>
    [Required(ErrorMessage = "Element selector is required")]
    public string ElementSelector { get; set; } = string.Empty;

    /// <summary>
    /// The full HTML of the current page for context (optional).
    /// </summary>
    public string? PageHtml { get; set; }
}
