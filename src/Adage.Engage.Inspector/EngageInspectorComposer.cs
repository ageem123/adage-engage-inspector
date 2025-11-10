using Microsoft.Extensions.DependencyInjection;
using Umbraco.Cms.Core.Composing;
using Umbraco.Cms.Core.DependencyInjection;
using Adage.Engage.Inspector.Configuration;
using Adage.Engage.Inspector.Dashboards;
using Adage.Engage.Inspector.Services;

namespace Adage.Engage.Inspector;

/// <summary>
/// Composer for registering Engage Inspector services with dependency injection.
/// </summary>
public class EngageInspectorComposer : IComposer
{
    /// <summary>
    /// Compose the Umbraco application by registering services.
    /// </summary>
    /// <param name="builder">The Umbraco builder</param>
    public void Compose(IUmbracoBuilder builder)
    {
        // Register configuration settings
        builder.Services.Configure<EngageInspectorSettings>(
            builder.Config.GetSection("EngageInspector"));

        // Register EngageService with HttpClient
        builder.Services.AddHttpClient<IEngageService, EngageService>();

        // Register GenCode with HttpClient
        builder.Services.AddHttpClient<IGenCode, GenCode>();

        // Register InspectorLoader service
        builder.Services.AddScoped<InspectorLoader>();

        // Register Settings Dashboard
        builder.Dashboards().Add<EngageInspectorSettingsDashboard>();
    }
}
