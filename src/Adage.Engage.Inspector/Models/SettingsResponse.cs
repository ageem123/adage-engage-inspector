namespace Adage.Engage.Inspector.Models;

/// <summary>
/// Response DTO for settings endpoint.
/// Contains configuration values exposed to the Umbraco backoffice dashboard.
/// </summary>
public class SettingsResponse
{
    /// <summary>
    /// Gets or sets the Gemini API key.
    /// Null or empty if not configured in appsettings.json.
    /// </summary>
    public string? geminiApiKey { get; set; }
}
