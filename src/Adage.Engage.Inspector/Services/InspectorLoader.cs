using Microsoft.AspNetCore.Html;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Options;
using Adage.Engage.Inspector.Configuration;

namespace Adage.Engage.Inspector.Services;

/// <summary>
/// Helper class for conditionally loading the Umbraco Engage Inspector
/// on pages when the appropriate query string parameters are present.
/// Can be used as a static class (using default configuration) or injected as a service.
/// </summary>
public class InspectorLoader
{
    private readonly EngageInspectorSettings _settings;

    /// <summary>
    /// Initializes a new instance of the InspectorLoader class with custom settings.
    /// </summary>
    /// <param name="settings">The inspector settings</param>
    public InspectorLoader(IOptions<EngageInspectorSettings> settings)
    {
        _settings = settings.Value;
    }

    /// <summary>
    /// Initializes a new instance of the InspectorLoader class with default settings.
    /// Used for static method access.
    /// </summary>
    private InspectorLoader()
    {
        _settings = new EngageInspectorSettings();
    }

    /// <summary>
    /// Gets a singleton instance with default settings for static method access.
    /// </summary>
    private static readonly Lazy<InspectorLoader> _defaultInstance =
        new Lazy<InspectorLoader>(() => new InspectorLoader());

    /// <summary>
    /// Checks if the inspector should be loaded based on query string parameters.
    /// </summary>
    /// <param name="httpContext">The current HTTP context</param>
    /// <returns>True if either A/B test or personalization preview parameters are present</returns>
    public bool ShouldLoadInspector(HttpContext httpContext)
    {
        if (httpContext?.Request?.Query == null)
        {
            return false;
        }

        var query = httpContext.Request.Query;
        return query.ContainsKey(_settings.ABTestVariantParameterName) ||
               query.ContainsKey(_settings.PersonalizationParameterName);
    }

    /// <summary>
    /// Renders the inspector mount point div element.
    /// Only renders if the appropriate query string parameters are present.
    /// </summary>
    /// <param name="httpContext">The current HTTP context</param>
    /// <param name="dataAttribute">Optional custom data attribute. If null, uses configured value.</param>
    /// <returns>HTML string for the mount point, or empty string if not needed</returns>
    public HtmlString RenderMountPoint(HttpContext httpContext, string? dataAttribute = null)
    {
        if (!ShouldLoadInspector(httpContext))
        {
            return new HtmlString(string.Empty);
        }

        var attribute = dataAttribute ?? _settings.MountPointDataAttribute;
        return new HtmlString($"<div {attribute}></div>");
    }

    /// <summary>
    /// Renders the inspector script and CSS references.
    /// Only renders if the appropriate query string parameters are present.
    /// </summary>
    /// <param name="httpContext">The current HTTP context</param>
    /// <param name="basePath">Optional base path for the App_Plugins directory. If null, uses configured value.</param>
    /// <returns>HTML string for script and CSS tags, or empty string if not needed</returns>
    public HtmlString RenderScripts(HttpContext httpContext, string? basePath = null)
    {
        if (!ShouldLoadInspector(httpContext))
        {
            return new HtmlString(string.Empty);
        }

        // Use provided base path or fall back to configured value
        var path = basePath ?? _settings.AssetsBasePath;

        // Resolve ~ token to application root if present
        var normalizedPath = ResolveTildePath(path, httpContext);

        var html = $@"
    <link rel=""stylesheet"" href=""{normalizedPath}/assets/index.css"">
    <script src=""{normalizedPath}/assets/index.js""></script>";

        return new HtmlString(html);
    }

    /// <summary>
    /// Resolves the ~ (tilde) token to the application's base path.
    /// </summary>
    /// <param name="path">The path that may contain a ~ token</param>
    /// <param name="httpContext">The HTTP context to get the base path from</param>
    /// <returns>The resolved path with ~ replaced by the application base path</returns>
    private static string ResolveTildePath(string path, HttpContext httpContext)
    {
        if (string.IsNullOrEmpty(path))
        {
            return path;
        }

        // Remove trailing slashes
        path = path.TrimEnd('/');

        // If path starts with ~, replace it with the application's base path
        if (path.StartsWith('~'))
        {
            var pathBase = httpContext.Request.PathBase.Value ?? "";
            return pathBase + path[1..]; // Replace ~ with base path using range operator
        }

        return path;
    }

    /// <summary>
    /// Renders both the mount point and scripts in one call.
    /// This is a convenience method that combines RenderMountPoint and RenderScripts.
    /// </summary>
    /// <param name="httpContext">The current HTTP context</param>
    /// <param name="renderMountPoint">If true, includes the mount point div. Default is true.</param>
    /// <param name="renderScripts">If true, includes the script/CSS references. Default is true.</param>
    /// <param name="basePath">Optional base path for the App_Plugins directory</param>
    /// <param name="dataAttribute">Optional custom data attribute for mount point</param>
    /// <returns>HTML string containing the requested elements, or empty string if not needed</returns>
    public HtmlString RenderAll(
        HttpContext httpContext,
        bool renderMountPoint = true,
        bool renderScripts = true,
        string? basePath = null,
        string? dataAttribute = null)
    {
        if (!ShouldLoadInspector(httpContext))
        {
            return new HtmlString(string.Empty);
        }

        var html = string.Empty;

        if (renderMountPoint)
        {
            html += RenderMountPoint(httpContext, dataAttribute).Value;
        }

        if (renderScripts)
        {
            html += RenderScripts(httpContext, basePath).Value;
        }

        return new HtmlString(html);
    }

    #region Static Methods (for backward compatibility and easy Razor access)

    /// <summary>
    /// Static method to check if inspector should load using default configuration.
    /// </summary>
    public static bool ShouldLoad(HttpContext httpContext)
    {
        return _defaultInstance.Value.ShouldLoadInspector(httpContext);
    }

    /// <summary>
    /// Static method to render mount point using default configuration.
    /// For use in Razor views without dependency injection.
    /// </summary>
    public static HtmlString Render_MountPoint(HttpContext httpContext)
    {
        return _defaultInstance.Value.RenderMountPoint(httpContext);
    }

    /// <summary>
    /// Static method to render scripts using default configuration.
    /// For use in Razor views without dependency injection.
    /// </summary>
    public static HtmlString Render_Scripts(HttpContext httpContext, string? basePath = null)
    {
        return _defaultInstance.Value.RenderScripts(httpContext, basePath);
    }

    /// <summary>
    /// Static method to render all using default configuration.
    /// For use in Razor views without dependency injection.
    /// </summary>
    public static HtmlString Render_All(
        HttpContext httpContext,
        bool renderMountPoint = true,
        bool renderScripts = true,
        string? basePath = null)
    {
        return _defaultInstance.Value.RenderAll(httpContext, renderMountPoint, renderScripts, basePath);
    }

    #endregion
}
