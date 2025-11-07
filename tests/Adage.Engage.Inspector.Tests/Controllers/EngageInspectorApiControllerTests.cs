using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Moq;
using Adage.Engage.Inspector.Configuration;
using Adage.Engage.Inspector.Controllers;
using Adage.Engage.Inspector.Models;
using Adage.Engage.Inspector.Services;

namespace Adage.Engage.Inspector.Tests.Controllers;

/// <summary>
/// Unit tests for the EngageInspectorApiController.
/// </summary>
public class EngageInspectorApiControllerTests
{
    private readonly Mock<IEngageService> _mockEngageService;
    private readonly Mock<IGenCode> _mockGenCodeService;
    private readonly Mock<ILogger<EngageInspectorApiController>> _mockLogger;
    private readonly Mock<IOptions<EngageInspectorSettings>> _mockSettings;

    public EngageInspectorApiControllerTests()
    {
        _mockEngageService = new Mock<IEngageService>();
        _mockGenCodeService = new Mock<IGenCode>();
        _mockLogger = new Mock<ILogger<EngageInspectorApiController>>();
        _mockSettings = new Mock<IOptions<EngageInspectorSettings>>();
    }
    [Fact]
    public void HealthCheck_ReturnsOkResult()
    {
        // Arrange
        var controller = new EngageInspectorApiController(
            _mockEngageService.Object,
            _mockGenCodeService.Object,
            _mockLogger.Object,
            _mockSettings.Object);

        // Act
        var result = controller.HealthCheck();

        // Assert
        Assert.IsType<OkObjectResult>(result);
    }

    [Fact]
    public void HealthCheck_ReturnsHealthyStatus()
    {
        // Arrange
        var controller = new EngageInspectorApiController(
            _mockEngageService.Object,
            _mockGenCodeService.Object,
            _mockLogger.Object,
            _mockSettings.Object);

        // Act
        var result = controller.HealthCheck() as OkObjectResult;

        // Assert
        Assert.NotNull(result);
        var value = result.Value;
        Assert.NotNull(value);

        // Verify the response contains status and message properties
        var statusProperty = value.GetType().GetProperty("status");
        var messageProperty = value.GetType().GetProperty("message");

        Assert.NotNull(statusProperty);
        Assert.NotNull(messageProperty);
        Assert.Equal("healthy", statusProperty.GetValue(value));
        Assert.Equal("Engage Inspector API is operational", messageProperty.GetValue(value));
    }

    [Fact]
    public async Task GenerateCode_WithValidRequest_ReturnsOkWithGeneratedCode()
    {
        // Arrange
        var request = new GeminiRequestPayload
        {
            Prompt = "Make the button red",
            ElementSelector = ".my-button"
        };

        var genCodeResponse = new GenCodeResponse
        {
            Success = true,
            Css = ".my-button { color: red; }",
            Javascript = "console.log('test');",
            ErrorMessage = null
        };

        _mockGenCodeService
            .Setup(s => s.GenerateCodeAsync(request.Prompt, request.ElementSelector, It.IsAny<string?>()))
            .ReturnsAsync(genCodeResponse);

        var controller = new EngageInspectorApiController(
            _mockEngageService.Object,
            _mockGenCodeService.Object,
            _mockLogger.Object,
            _mockSettings.Object);

        // Act
        var result = await controller.Generate(request);

        // Assert
        var okResult = Assert.IsType<OkObjectResult>(result);
        var value = okResult.Value;
        Assert.NotNull(value);

        var cssProperty = value.GetType().GetProperty("css");
        var javascriptProperty = value.GetType().GetProperty("javascript");

        Assert.NotNull(cssProperty);
        Assert.NotNull(javascriptProperty);
        Assert.Equal(genCodeResponse.Css, cssProperty.GetValue(value));
        Assert.Equal(genCodeResponse.Javascript, javascriptProperty.GetValue(value));
    }

    [Fact]
    public async Task GenerateCode_WithNullRequest_ReturnsBadRequest()
    {
        // Arrange
        var controller = new EngageInspectorApiController(
            _mockEngageService.Object,
            _mockGenCodeService.Object,
            _mockLogger.Object,
            _mockSettings.Object);

        // Act
        var result = await controller.Generate(null!);

        // Assert
        var badRequestResult = Assert.IsType<BadRequestObjectResult>(result);
        Assert.NotNull(badRequestResult.Value);
    }

    [Fact]
    public async Task GenerateCode_WithServiceFailure_ReturnsBadRequest()
    {
        // Arrange
        var request = new GeminiRequestPayload
        {
            Prompt = "Test prompt",
            ElementSelector = ".test"
        };

        var genCodeResponse = new GenCodeResponse
        {
            Success = false,
            ErrorMessage = "AI service error"
        };

        _mockGenCodeService
            .Setup(s => s.GenerateCodeAsync(request.Prompt, request.ElementSelector, It.IsAny<string?>()))
            .ReturnsAsync(genCodeResponse);

        var controller = new EngageInspectorApiController(
            _mockEngageService.Object,
            _mockGenCodeService.Object,
            _mockLogger.Object,
            _mockSettings.Object);

        // Act
        var result = await controller.Generate(request);

        // Assert
        var badRequestResult = Assert.IsType<BadRequestObjectResult>(result);
        Assert.NotNull(badRequestResult.Value);
    }

    [Fact]
    public async Task GenerateCode_WithException_ReturnsInternalServerError()
    {
        // Arrange
        var request = new GeminiRequestPayload
        {
            Prompt = "Test prompt",
            ElementSelector = ".test"
        };

        _mockGenCodeService
            .Setup(s => s.GenerateCodeAsync(It.IsAny<string>(), It.IsAny<string>(), It.IsAny<string?>()))
            .ThrowsAsync(new Exception("Unexpected error"));

        var controller = new EngageInspectorApiController(
            _mockEngageService.Object,
            _mockGenCodeService.Object,
            _mockLogger.Object,
            _mockSettings.Object);

        // Act
        var result = await controller.Generate(request);

        // Assert
        var statusCodeResult = Assert.IsType<ObjectResult>(result);
        Assert.Equal(500, statusCodeResult.StatusCode);
    }

    [Fact]
    public async Task GenerateCode_CallsGeminiServiceWithCorrectParameters()
    {
        // Arrange
        var request = new GeminiRequestPayload
        {
            Prompt = "Test prompt",
            ElementSelector = ".test-selector"
        };

        var genCodeResponse = new GenCodeResponse
        {
            Success = true,
            Css = "",
            Javascript = ""
        };

        _mockGenCodeService
            .Setup(s => s.GenerateCodeAsync(request.Prompt, request.ElementSelector, It.IsAny<string?>()))
            .ReturnsAsync(genCodeResponse);

        var controller = new EngageInspectorApiController(
            _mockEngageService.Object,
            _mockGenCodeService.Object,
            _mockLogger.Object,
            _mockSettings.Object);

        // Act
        await controller.Generate(request);

        // Assert
        _mockGenCodeService.Verify(
            s => s.GenerateCodeAsync(request.Prompt, request.ElementSelector, It.IsAny<string?>()),
            Times.Once);
    }

    [Fact]
    public void GetSettings_WithConfiguredApiKey_ReturnsOkWithSettings()
    {
        // Arrange
        var settings = new EngageInspectorSettings
        {
            GeminiApiKey = "test-api-key-12345"
        };

        _mockSettings.Setup(s => s.Value).Returns(settings);

        var controller = new EngageInspectorApiController(
            _mockEngageService.Object,
            _mockGenCodeService.Object,
            _mockLogger.Object,
            _mockSettings.Object);

        // Act
        var result = controller.GetSettings();

        // Assert
        var okResult = Assert.IsType<OkObjectResult>(result);
        var response = Assert.IsType<SettingsResponse>(okResult.Value);
        Assert.Equal("test-api-key-12345", response.geminiApiKey);
    }

    [Fact]
    public void GetSettings_WithNullApiKey_ReturnsOkWithNullApiKey()
    {
        // Arrange
        var settings = new EngageInspectorSettings
        {
            GeminiApiKey = null!
        };

        _mockSettings.Setup(s => s.Value).Returns(settings);

        var controller = new EngageInspectorApiController(
            _mockEngageService.Object,
            _mockGenCodeService.Object,
            _mockLogger.Object,
            _mockSettings.Object);

        // Act
        var result = controller.GetSettings();

        // Assert
        var okResult = Assert.IsType<OkObjectResult>(result);
        var response = Assert.IsType<SettingsResponse>(okResult.Value);
        Assert.Null(response.geminiApiKey);
    }

    [Fact]
    public void GetSettings_WithEmptyApiKey_ReturnsOkWithNullApiKey()
    {
        // Arrange
        var settings = new EngageInspectorSettings
        {
            GeminiApiKey = string.Empty
        };

        _mockSettings.Setup(s => s.Value).Returns(settings);

        var controller = new EngageInspectorApiController(
            _mockEngageService.Object,
            _mockGenCodeService.Object,
            _mockLogger.Object,
            _mockSettings.Object);

        // Act
        var result = controller.GetSettings();

        // Assert
        var okResult = Assert.IsType<OkObjectResult>(result);
        var response = Assert.IsType<SettingsResponse>(okResult.Value);
        Assert.Null(response.geminiApiKey);
    }

    [Fact]
    public void GetSettings_WithWhitespaceApiKey_ReturnsOkWithNullApiKey()
    {
        // Arrange
        var settings = new EngageInspectorSettings
        {
            GeminiApiKey = "   "
        };

        _mockSettings.Setup(s => s.Value).Returns(settings);

        var controller = new EngageInspectorApiController(
            _mockEngageService.Object,
            _mockGenCodeService.Object,
            _mockLogger.Object,
            _mockSettings.Object);

        // Act
        var result = controller.GetSettings();

        // Assert
        var okResult = Assert.IsType<OkObjectResult>(result);
        var response = Assert.IsType<SettingsResponse>(okResult.Value);
        Assert.Null(response.geminiApiKey);
    }
}
