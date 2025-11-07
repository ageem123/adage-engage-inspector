/**
 * API Client for communicating with the Umbraco Engage Inspector backend.
 */

/**
 * Request payload for saving a variation
 */
export interface SaveVariationRequest {
  id: string;
  css: string;
  javascript: string;
}

/**
 * Response from save variation endpoint
 */
export interface SaveVariationResponse {
  message: string;
}

/**
 * Request payload for generating code from AI
 */
export interface GenerateCodeRequest {
  prompt: string;
  elementSelector: string;
  pageHtml?: string;
}

/**
 * Response from generate code endpoint
 */
export interface GenerateCodeResponse {
  css: string;
  javascript: string;
}

/**
 * Response from load variation endpoint
 */
export interface LoadVariationResponse {
  css: string;
  javascript: string;
}

/**
 * API Client class for making requests to the backend
 */
class ApiClient {
  private baseUrl: string;

  constructor() {
    // In production, this would be the Umbraco backend URL
    // For development, use environment variable or default to empty (same origin)
    this.baseUrl = import.meta.env.VITE_UMBRACO_API_BASE_URL || '';
  }

  /**
   * Determine if we're working with A/B test or personalization based on query string
   * @returns { type: 'abtest' | 'personalization', id: string } or null if neither is found
   */
  private getVariationType(): { type: 'abtest' | 'personalization', id: string } | null {
    const urlParams = new URLSearchParams(window.location.search);
    const abtestId = urlParams.get('engagePreviewAbTestVariantId');
    const personalizationId = urlParams.get('engagePreviewAppliedPersonalizationId');

    if (abtestId) {
      return { type: 'abtest', id: abtestId };
    } else if (personalizationId) {
      return { type: 'personalization', id: personalizationId };
    }
    return null;
  }

  /**
   * Save CSS and JavaScript changes to an A/B test variation or personalization
   * @param id The variation ID
   * @param css The CSS rules to apply
   * @param javascript The JavaScript code to execute (optional)
   * @returns Promise resolving to the save response
   * @throws Error if the save fails
   */
  async saveVariation(
    id: string,
    css: string,
    javascript: string = ''
  ): Promise<SaveVariationResponse> {
    const variationType = this.getVariationType();

    if (!variationType) {
      throw new Error('Neither engagePreviewAbTestVariantId nor engagePreviewAppliedPersonalizationId found in URL');
    }

    const endpoint = variationType.type === 'abtest' ? 'Save' : 'SavePersonalization';
    const url = `${this.baseUrl}/umbraco/backoffice/EngageInspector/EngageInspectorApi/${endpoint}`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Important for Umbraco auth cookies
        body: JSON.stringify({ id, css, javascript }),
      });

      if (!response.ok) {
        // Try to parse error message from response
        let errorText = await response.text();

        // Remove Umbraco Back Office XSSI protection prefix if present
        if (errorText.startsWith(")]}',")) {
          errorText = errorText.substring(5).trimStart();
        }

        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { message: `HTTP ${response.status}: ${response.statusText}` };
        }

        throw new Error(errorData.message || `Failed to save variation (HTTP ${response.status})`);
      }

      // Success - get response text first
      let responseText = await response.text();

      // Remove Umbraco Back Office XSSI protection prefix ")]}',\n" if present
      // This prefix is added by Umbraco to prevent JSON hijacking
      if (responseText.startsWith(")]}',")) {
        responseText = responseText.substring(5).trimStart();
      }

      // Parse the cleaned JSON, but if it fails, return a default success message
      try {
        return JSON.parse(responseText);
      } catch {
        // If JSON parsing fails, return a default success response
        return { message: 'Changes saved successfully' };
      }
    } catch (error) {
      // Re-throw with more context if it's a network error
      if (error instanceof TypeError) {
        throw new Error('Network error: Unable to connect to the server');
      }
      throw error;
    }
  }

  /**
   * Generate CSS and JavaScript code using AI from a natural language prompt
   * @param prompt The natural language description of desired changes
   * @param elementSelector The CSS selector of the target element
   * @param pageHtml Optional full HTML of the current page for context
   * @returns Promise resolving to generated CSS and JavaScript
   * @throws Error if the generation fails
   */
  async generateCode(
    prompt: string,
    elementSelector: string,
    pageHtml?: string
  ): Promise<GenerateCodeResponse> {
    const url = `${this.baseUrl}/umbraco/backoffice/EngageInspector/EngageInspectorApi/generate`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Important for Umbraco auth cookies
        body: JSON.stringify({ prompt, elementSelector, pageHtml }),
      });

      if (!response.ok) {
        // Handle specific HTTP status codes with user-friendly messages
        if (response.status === 401) {
          throw new Error('You are not authorized to use this feature. Please log in again.');
        } else if (response.status === 429) {
          throw new Error('Too many requests. Please wait a moment and try again.');
        } else if (response.status === 500) {
          throw new Error('The AI service encountered an error. Please try again.');
        }

        // Try to parse error message from response
        const errorData = await response.json().catch(() => ({
          message: `HTTP ${response.status}: ${response.statusText}`
        }));

        throw new Error(errorData.message || 'An error occurred while generating code. Please try again.');
      }

      // Success - get response text first
      let responseText = await response.text();

      // Remove Umbraco Back Office XSSI protection prefix ")]}',\n" if present
      // This prefix is added by Umbraco to prevent JSON hijacking
      if (responseText.startsWith(")]}',")) {
        responseText = responseText.substring(5).trimStart();
      }

      // Parse the cleaned JSON
      const data = JSON.parse(responseText);
      return {
        css: data.css || '',
        javascript: data.javascript || ''
      };
    } catch (error) {
      // Re-throw with more context if it's a network error
      if (error instanceof TypeError) {
        throw new Error('Unable to connect. Please check your internet connection.');
      }
      throw error;
    }
  }

  /**
   * Load CSS and JavaScript from an existing A/B test variation or personalization
   * @param id The variation ID
   * @returns Promise resolving to the CSS and JavaScript strings
   * @throws Error if the load fails
   */
  async loadVariation(id: string): Promise<LoadVariationResponse> {
    const variationType = this.getVariationType();

    if (!variationType) {
      throw new Error('Neither engagePreviewAbTestVariantId nor engagePreviewAppliedPersonalizationId found in URL');
    }

    const endpoint = variationType.type === 'abtest' ? 'Load' : 'LoadPersonalization';
    const url = `${this.baseUrl}/umbraco/backoffice/EngageInspector/EngageInspectorApi/${endpoint}?variationId=${encodeURIComponent(id)}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Important for Umbraco auth cookies
      });

      if (!response.ok) {
        // Try to parse error message from response
        let errorText = await response.text();

        // Remove Umbraco Back Office XSSI protection prefix if present
        if (errorText.startsWith(")]}',")) {
          errorText = errorText.substring(5).trimStart();
        }

        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { message: `HTTP ${response.status}: ${response.statusText}` };
        }

        throw new Error(errorData.message || `Failed to load variation (HTTP ${response.status})`);
      }

      // Success - get response text first
      let responseText = await response.text();

      // Remove Umbraco Back Office XSSI protection prefix ")]}',\n" if present
      if (responseText.startsWith(")]}',")) {
        responseText = responseText.substring(5).trimStart();
      }

      // Parse the cleaned JSON
      const data = JSON.parse(responseText);
      return {
        css: data.css || '',
        javascript: data.javascript || ''
      };
    } catch (error) {
      // Re-throw with more context if it's a network error
      if (error instanceof TypeError) {
        throw new Error('Network error: Unable to connect to the server');
      }
      throw error;
    }
  }
}

/**
 * Singleton instance of the API client
 */
export const apiClient = new ApiClient();
