namespace Adage.Engage.Inspector.Services;

/// <summary>
/// Interface for the GenCode AI service that generates CSS and JavaScript code from natural language prompts.
/// </summary>
public interface IGenCode
{
    /// <summary>
    /// Generates CSS and/or JavaScript code based on a natural language prompt and element selector.
    /// </summary>
    /// <param name="prompt">The natural language prompt describing the desired code changes</param>
    /// <param name="elementSelector">The CSS selector for the target element</param>
    /// <param name="pageHtml">Optional full HTML of the current page for context</param>
    /// <returns>A GenCodeResponse containing generated CSS and JavaScript code</returns>
    Task<GenCodeResponse> GenerateCodeAsync(string prompt, string elementSelector, string? pageHtml = null);
}

/// <summary>
/// Response model from the GenCode AI service containing generated code.
/// </summary>
public class GenCodeResponse
{
    /// <summary>
    /// Generated CSS code.
    /// </summary>
    public string Css { get; set; } = string.Empty;

    /// <summary>
    /// Generated JavaScript code.
    /// </summary>
    public string Javascript { get; set; } = string.Empty;

    /// <summary>
    /// Indicates whether the code generation was successful.
    /// </summary>
    public bool Success { get; set; }

    /// <summary>
    /// Error message if the generation failed.
    /// </summary>
    public string? ErrorMessage { get; set; }
}
