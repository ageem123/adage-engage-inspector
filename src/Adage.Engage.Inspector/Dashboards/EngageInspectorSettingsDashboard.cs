using Umbraco.Cms.Core.Dashboards;

namespace Adage.Engage.Inspector.Dashboards;

/// <summary>
/// Dashboard for viewing Engage Inspector settings in the Umbraco backoffice.
/// </summary>
public class EngageInspectorSettingsDashboard : IDashboard
{
    /// <summary>
    /// Gets the unique alias for this dashboard.
    /// </summary>
    public string Alias => "Engage Inspector Settings";

    /// <summary>
    /// Gets the path to the dashboard view.
    /// </summary>
    public string View => "/App_Plugins/EngageInspector/dashboards/settings.html";

    /// <summary>
    /// Gets the sections where this dashboard should appear.
    /// </summary>
    public string[] Sections => new[] { "settings" };

    /// <summary>
    /// Gets the access rules for this dashboard.
    /// Restricts access to administrators only.
    /// </summary>
    public IAccessRule[] AccessRules => new IAccessRule[]
    {
        new AccessRule { Type = AccessRuleType.GrantBySection, Value = "settings" }
    };
}
