import { useState, useEffect } from 'react';
import './AIAssistant.css';
import { SelectedElementData } from './InspectorPanel';
import { apiClient } from '../services/apiClient';

/**
 * Props for the AIAssistant component
 */
export interface AIAssistantProps {
  /** The currently selected element */
  selectedElement: SelectedElementData;
  /** Initial AI-generated CSS from tracked state */
  initialGeneratedCss?: string;
  /** Initial AI-generated JavaScript from tracked state */
  initialGeneratedJavascript?: string;
  /** Callback invoked when generated code changes */
  onChange: (css: string, javascript: string) => void;
  /** Callback invoked when changes have been applied (dirty state) */
  onDirty: (isDirty: boolean) => void;
}

/**
 * AIAssistant Component
 *
 * Provides a natural language interface for AI-powered code generation.
 * Users can describe desired changes in plain English, and the AI generates
 * CSS and JavaScript code to implement those changes.
 *
 * Features:
 * - Multi-line text area for natural language prompts
 * - Generate button to trigger AI code generation
 * - Loading state with spinner during generation
 * - Syntax-highlighted display of generated CSS and JavaScript
 * - Real-time preview of generated code on selected element
 * - Apply Changes button to mark changes as dirty
 * - Error handling with user-friendly messages
 *
 * @component
 */
function AIAssistant({
  selectedElement,
  initialGeneratedCss,
  initialGeneratedJavascript,
  onChange,
  onDirty
}: AIAssistantProps) {
  // State management
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedCss, setGeneratedCss] = useState('');
  const [generatedJavascript, setGeneratedJavascript] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Initialize state from tracked AI-generated code when element becomes active
  useEffect(() => {
    if (initialGeneratedCss !== undefined) {
      setGeneratedCss(initialGeneratedCss);
    }
    if (initialGeneratedJavascript !== undefined) {
      setGeneratedJavascript(initialGeneratedJavascript);
    }
  }, [initialGeneratedCss, initialGeneratedJavascript]);

  // Handle prompt input change
  const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPrompt(e.target.value);
  };

  /**
   * Parse CSS string and return style object
   * Converts CSS properties to camelCase for JavaScript
   */
  const parseCssToStyles = (css: string): Record<string, string> => {
    const styles: Record<string, string> = {};

    // Simple CSS parser - extract property: value pairs
    const lines = css.split(/[;\n]/);

    for (const line of lines) {
      const colonIndex = line.indexOf(':');
      if (colonIndex > -1) {
        const property = line.substring(0, colonIndex).trim();
        const value = line.substring(colonIndex + 1).trim();

        if (property && value) {
          // Convert kebab-case to camelCase (e.g., background-color -> backgroundColor)
          const camelProperty = property.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
          styles[camelProperty] = value;
        }
      }
    }

    return styles;
  };

  /**
   * Apply generated CSS to the selected element as inline styles
   */
  const applyCssToElement = (element: HTMLElement, css: string) => {
    try {
      const styles = parseCssToStyles(css);
      Object.assign(element.style, styles);
    } catch (error) {
      console.error('Error applying CSS to element:', error);
    }
  };

  /**
   * Execute generated JavaScript in the context of the selected element
   */
  const executeJavascript = (js: string, element: HTMLElement) => {
    try {
      // Create a function with element in scope
      const func = new Function('element', js);
      func(element);
    } catch (error) {
      console.error('Error executing generated JavaScript:', error);
    }
  };

  // Handle Generate button click
  const handleGenerate = async () => {
    if (prompt.trim().length === 0) return;

    // Clear previous errors and generated code
    setError(null);
    setGeneratedCss('');
    setGeneratedJavascript('');
    setLoading(true);

    try {
      // Get the entire page HTML for context
      const pageHtml = document.documentElement.outerHTML;

      // Call the API to generate code with page HTML context
      const result = await apiClient.generateCode(prompt, selectedElement.selector, pageHtml);

      // Store the generated code in state
      setGeneratedCss(result.css);
      setGeneratedJavascript(result.javascript);

      // STORY 6.1: Immediately apply code for live preview (AC1)
      if (selectedElement?.element) {
        if (result.css) {
          applyCssToElement(selectedElement.element, result.css);
        }
        if (result.javascript) {
          executeJavascript(result.javascript, selectedElement.element);
        }
      }

      // STORY 6.1: Immediately save to context (AC2)
      onChange(result.css, result.javascript);

      // STORY 6.1: Mark as dirty to enable Save button
      onDirty(true);

      // Success
      setError(null);
    } catch (err) {
      // Handle errors
      const errorMessage = err instanceof Error ? err.message : 'An error occurred while generating code. Please try again.';
      setError(errorMessage);

      // STORY 6.1: On error, do NOT apply code or update context (AC6)
      // Error handling already prevents onChange from being called
    } finally {
      setLoading(false);
    }
  };

  // STORY 6.1: Removed handleApplyChanges - code is now applied automatically in handleGenerate

  // Handle error dismissal
  const handleDismissError = () => {
    setError(null);
  };

  // Check if Generate button should be disabled
  const isGenerateDisabled = prompt.trim().length === 0 || loading;

  return (
    <div className="ai-assistant">
      {/* Prompt Input Section */}
      <div className="ai-prompt-section">
        <label htmlFor="ai-prompt-input" className="ai-label">
          Describe your changes:
        </label>
        <textarea
          id="ai-prompt-input"
          className="ai-prompt-input"
          value={prompt}
          onChange={handlePromptChange}
          placeholder="Describe the changes you want to make. Example: Make this button larger and change the text color to blue"
          rows={4}
          aria-label="Natural language prompt for AI code generation"
          disabled={loading}
        />
        <div className="ai-char-count" aria-live="polite">
          {prompt.length} characters
        </div>
      </div>

      {/* Generate Button */}
      <div className="ai-generate-section">
        <button
          className="ai-generate-btn"
          onClick={handleGenerate}
          disabled={isGenerateDisabled}
          aria-label="Generate Code from prompt"
          type="button"
        >
          {loading ? 'Generating...' : 'Generate Code'}
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="ai-loading" role="status" aria-live="polite" aria-busy="true">
          <div className="ai-spinner" aria-hidden="true"></div>
          <span className="ai-loading-text">Generating code...</span>
        </div>
      )}

      {/* Error Display */}
      {error && !loading && (
        <div className="ai-error" role="alert" aria-live="assertive">
          <div className="ai-error-content">
            <svg
              className="ai-error-icon"
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M10 0C4.48 0 0 4.48 0 10C0 15.52 4.48 20 10 20C15.52 20 20 15.52 20 10C20 4.48 15.52 0 10 0ZM11 15H9V13H11V15ZM11 11H9V5H11V11Z"
                fill="currentColor"
              />
            </svg>
            <span className="ai-error-message">{error}</span>
          </div>
          <button
            className="ai-error-dismiss"
            onClick={handleDismissError}
            aria-label="Dismiss error message"
            type="button"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M12 4L4 12M4 4L12 12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      )}

      {/* Generated Code Display */}
      {!loading && (generatedCss || generatedJavascript) && (
        <div className="ai-code-display">
          {/* Generated CSS */}
          {generatedCss && (
            <div className="ai-code-section">
              <h4 className="ai-code-heading">Generated CSS</h4>
              <pre className="ai-code-block" aria-label="Generated CSS code">
                <code>{generatedCss}</code>
              </pre>
            </div>
          )}

          {/* Generated JavaScript */}
          {generatedJavascript && (
            <div className="ai-code-section">
              <h4 className="ai-code-heading">Generated JavaScript</h4>
              <pre className="ai-code-block" aria-label="Generated JavaScript code">
                <code>{generatedJavascript}</code>
              </pre>
            </div>
          )}

          {/* STORY 6.1: Removed Apply Changes Button - code is now applied automatically */}
        </div>
      )}
    </div>
  );
}

export default AIAssistant;
