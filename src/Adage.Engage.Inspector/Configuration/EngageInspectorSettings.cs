namespace Adage.Engage.Inspector.Configuration;

/// <summary>
/// Configuration settings for the Engage Inspector plugin.
/// </summary>
public class EngageInspectorSettings
{
    /// <summary>
    /// Gets or sets the Gemini API key for AI-powered code generation.
    /// </summary>
    public string GeminiApiKey { get; set; } = string.Empty;

    /// <summary>
    /// Gets or sets the query string parameter name for A/B test variant preview.
    /// Default: "engagePreviewAbTestVariantId"
    /// </summary>
    public string ABTestVariantParameterName { get; set; } = "engagePreviewAbTestVariantId";

    /// <summary>
    /// Gets or sets the query string parameter name for personalization preview.
    /// Default: "engagePreviewAppliedPersonalizationId"
    /// </summary>
    public string PersonalizationParameterName { get; set; } = "engagePreviewAppliedPersonalizationId";

    /// <summary>
    /// Gets or sets the base path for the App_Plugins directory containing inspector assets.
    /// Default: "/app_plugins/EngageInspector"
    /// Note: Use relative paths (starting with /) or absolute URLs. The ~ token is not supported in browser URLs.
    /// </summary>
    public string AssetsBasePath { get; set; } = "/app_plugins/EngageInspector";

    /// <summary>
    /// Gets or sets the data attribute name for the inspector mount point.
    /// Default: "data-adage-engage-inspector"
    /// </summary>
    public string MountPointDataAttribute { get; set; } = "data-adage-engage-inspector";
}
