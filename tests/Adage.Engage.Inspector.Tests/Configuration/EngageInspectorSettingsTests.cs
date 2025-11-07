using Adage.Engage.Inspector.Configuration;
using Xunit;

namespace Adage.Engage.Inspector.Tests.Configuration;

public class EngageInspectorSettingsTests
{
    [Fact]
    public void EngageInspectorSettings_DefaultConstructor_InitializesWithEmptyString()
    {
        // Arrange & Act
        var settings = new EngageInspectorSettings();

        // Assert
        Assert.NotNull(settings.GeminiApiKey);
        Assert.Equal(string.Empty, settings.GeminiApiKey);
    }

    [Fact]
    public void EngageInspectorSettings_GeminiApiKey_CanBeSet()
    {
        // Arrange
        var settings = new EngageInspectorSettings();
        var testApiKey = "test-api-key-12345";

        // Act
        settings.GeminiApiKey = testApiKey;

        // Assert
        Assert.Equal(testApiKey, settings.GeminiApiKey);
    }

    [Fact]
    public void EngageInspectorSettings_GeminiApiKey_CanBeSetToNull()
    {
        // Arrange
        var settings = new EngageInspectorSettings
        {
            GeminiApiKey = "initial-key"
        };

        // Act
        settings.GeminiApiKey = null!;

        // Assert
        Assert.Null(settings.GeminiApiKey);
    }
}
