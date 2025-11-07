namespace Adage.Engage.Inspector.Models;

/// <summary>
/// Response payload containing AI-generated CSS and JavaScript code.
/// </summary>
public class GeminiResponsePayload
{
    /// <summary>
    /// Generated CSS code.
    /// </summary>
    public string Css { get; set; } = string.Empty;

    /// <summary>
    /// Generated JavaScript code.
    /// </summary>
    public string Javascript { get; set; } = string.Empty;
}
