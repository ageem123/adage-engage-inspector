/**
 * Type declarations for optimal-select library
 * https://github.com/Autarc/optimal-select
 */
declare module 'optimal-select' {
  /**
   * Options for the select function
   */
  export interface Options {
    /**
     * Root element to search within (default: document)
     */
    root?: Element | Document;

    /**
     * Skip specific selectors (e.g., ['class', 'tag'])
     */
    skip?: string[];

    /**
     * Priority order for selector strategies
     */
    priority?: string[];

    /**
     * Custom attributes to use for selection
     */
    attributes?: string[];
  }

  /**
   * Generates an optimal CSS selector for the given element
   * @param element - The HTML element to generate a selector for
   * @param options - Optional configuration
   * @returns A CSS selector string that uniquely identifies the element
   */
  export function select(element: Element, options?: Options): string;

  /**
   * Gets an array of all selectors that could identify the element
   * @param element - The HTML element to analyze
   * @param options - Optional configuration
   * @returns Array of potential selector strings
   */
  export function getSingleSelector(element: Element, options?: Options): string[];

  /**
   * Gets the optimal unique selector path for the element
   * @param element - The HTML element to analyze
   * @param options - Optional configuration
   * @returns Selector string
   */
  export function getMultiSelector(element: Element, options?: Options): string[];
}
