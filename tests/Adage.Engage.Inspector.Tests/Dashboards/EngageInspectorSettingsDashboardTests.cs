using Umbraco.Cms.Core.Dashboards;
using Adage.Engage.Inspector.Dashboards;
using Xunit;

namespace Adage.Engage.Inspector.Tests.Dashboards;

public class EngageInspectorSettingsDashboardTests
{
    [Fact]
    public void Dashboard_HasCorrectAlias()
    {
        // Arrange
        var dashboard = new EngageInspectorSettingsDashboard();

        // Act
        var alias = dashboard.Alias;

        // Assert
        Assert.Equal("engageInspectorSettings", alias);
    }

    [Fact]
    public void Dashboard_HasCorrectViewPath()
    {
        // Arrange
        var dashboard = new EngageInspectorSettingsDashboard();

        // Act
        var view = dashboard.View;

        // Assert
        Assert.Equal("/App_Plugins/EngageInspector/dashboards/settings.html", view);
    }

    [Fact]
    public void Dashboard_IsInSettingsSection()
    {
        // Arrange
        var dashboard = new EngageInspectorSettingsDashboard();

        // Act
        var sections = dashboard.Sections;

        // Assert
        Assert.NotNull(sections);
        Assert.Single(sections);
        Assert.Equal("settings", sections[0]);
    }

    [Fact]
    public void Dashboard_HasAccessRulesConfigured()
    {
        // Arrange
        var dashboard = new EngageInspectorSettingsDashboard();

        // Act
        var accessRules = dashboard.AccessRules;

        // Assert
        Assert.NotNull(accessRules);
        Assert.Single(accessRules);
        Assert.Equal(AccessRuleType.GrantBySection, accessRules[0].Type);
        Assert.Equal("settings", accessRules[0].Value);
    }

    [Fact]
    public void Dashboard_RestrictsAccessToSettingsSection()
    {
        // Arrange
        var dashboard = new EngageInspectorSettingsDashboard();

        // Act
        var accessRules = dashboard.AccessRules;
        var settingsRule = accessRules[0];

        // Assert
        // Verify that the access rule grants access by settings section
        // This ensures only users with settings section access (administrators) can view the dashboard
        Assert.Equal(AccessRuleType.GrantBySection, settingsRule.Type);
        Assert.Equal("settings", settingsRule.Value);
    }

    [Fact]
    public void Dashboard_ImplementsIDashboardInterface()
    {
        // Arrange & Act
        var dashboard = new EngageInspectorSettingsDashboard();

        // Assert
        Assert.IsAssignableFrom<IDashboard>(dashboard);
    }
}
