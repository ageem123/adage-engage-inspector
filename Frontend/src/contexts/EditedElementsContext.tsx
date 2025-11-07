import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { CSSProperties } from 'react';

/**
 * Represents a single edited element in the list
 */
export interface EditedElement {
  /** Unique identifier for the list item */
  id: string;
  /** The CSS selector for the element */
  selector: string;
  /** Short display identifier (e.g., "H1: Welcome..." or "Button: Add to Cart") */
  identifier: string;
  /** Manual CSS changes as a CSSProperties object */
  cssChanges: CSSProperties;
  /** AI-generated CSS code (raw CSS string) */
  aiGeneratedCSS: string;
  /** AI-generated JavaScript code */
  aiGeneratedJavascript: string;
  /** Reference to the DOM element */
  element: HTMLElement;
  /** Tag name of the element */
  tagName: string;
  /** CSS classes of the element */
  classList: string[];
  /** Current innerHTML content */
  innerHTML: string;
  /** Current classes as string array */
  classes: string[];
}

/**
 * Context value interface
 */
interface EditedElementsContextValue {
  /** Array of edited elements */
  editedElements: EditedElement[];
  /** ID of the currently active element */
  activeElementId: string | null;
  /** Add a new element to the list and make it active */
  addElement: (element: HTMLElement, selector: string) => void;
  /** Set the active element by ID */
  setActiveElement: (id: string) => void;
  /** Update an element's CSS changes */
  updateElementCSS: (id: string, css: CSSProperties) => void;
  /** Update an element's AI-generated CSS */
  updateElementAICSS: (id: string, css: string) => void;
  /** Update an element's AI-generated JavaScript */
  updateElementAIJS: (id: string, js: string) => void;
  /** Update an element's innerHTML */
  updateElementInnerHTML: (id: string, innerHTML: string) => void;
  /** Update an element's classes */
  updateElementClasses: (id: string, classes: string[]) => void;
  /** Update an element's selector and potentially its element reference and identifier */
  updateElementSelector: (id: string, selector: string, newElement?: HTMLElement) => void;
  /** Get the currently active element */
  getActiveElement: () => EditedElement | null;
  /** Remove an element from the list */
  removeElement: (id: string) => void;
  /** Clear all elements */
  clearAll: () => void;
  /** Compile all CSS changes with metadata */
  compileAllCss: () => string;
  /** Compile all JavaScript code with metadata */
  compileAllJs: () => string;
  /** Load elements from parsed CSS and JavaScript */
  loadElements: (css: string, javascript: string) => void;
}

const EditedElementsContext = createContext<EditedElementsContextValue | null>(null);

/**
 * Provider component for edited elements state management
 */
export function EditedElementsProvider({ children }: { children: ReactNode }) {
  const [editedElements, setEditedElements] = useState<EditedElement[]>([]);
  const [activeElementId, setActiveElementId] = useState<string | null>(null);

  /**
   * Generate a short identifier for display (e.g., "H1: Welcome..." or "Button: Add to Cart")
   */
  const generateIdentifier = (element: HTMLElement): string => {
    const tagName = element.tagName;
    const innerText = element.innerText || element.textContent || '';
    const truncatedText = innerText.trim().substring(0, 20);

    if (truncatedText) {
      return `${tagName}: ${truncatedText}${innerText.length > 20 ? '...' : ''}`;
    }

    // Fallback to class name if no text
    if (element.classList.length > 0) {
      return `${tagName}.${element.classList[0]}`;
    }

    // Fallback to just tag name
    return tagName;
  };

  /**
   * Add a new element to the list and make it active
   */
  const addElement = useCallback((element: HTMLElement, selector: string) => {
    // Check if element already exists in the list by selector
    const existingElement = editedElements.find(el => el.selector === selector);

    if (existingElement) {
      // Element already exists, just make it active
      setActiveElementId(existingElement.id);
      return;
    }

    // Generate unique ID
    const id = `element-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Create new edited element
    const newElement: EditedElement = {
      id,
      selector,
      identifier: generateIdentifier(element),
      cssChanges: {},
      aiGeneratedCSS: '',
      aiGeneratedJavascript: '',
      element,
      tagName: element.tagName,
      classList: Array.from(element.classList),
      innerHTML: element.innerHTML,
      classes: Array.from(element.classList),
    };

    // Add to list and make it active
    setEditedElements(prev => [...prev, newElement]);
    setActiveElementId(id);
  }, [editedElements]);

  /**
   * Set the active element by ID
   */
  const setActiveElement = useCallback((id: string) => {
    setActiveElementId(id);
  }, []);

  /**
   * Update an element's CSS changes
   */
  const updateElementCSS = useCallback((id: string, css: CSSProperties) => {
    setEditedElements(prev =>
      prev.map(el =>
        el.id === id ? { ...el, cssChanges: css } : el
      )
    );
  }, []);

  /**
   * Update an element's AI-generated CSS
   */
  const updateElementAICSS = useCallback((id: string, css: string) => {
    setEditedElements(prev =>
      prev.map(el =>
        el.id === id ? { ...el, aiGeneratedCSS: css } : el
      )
    );
  }, []);

  /**
   * Update an element's AI-generated JavaScript
   */
  const updateElementAIJS = useCallback((id: string, js: string) => {
    setEditedElements(prev =>
      prev.map(el =>
        el.id === id ? { ...el, aiGeneratedJavascript: js } : el
      )
    );
  }, []);

  /**
   * Update an element's innerHTML
   */
  const updateElementInnerHTML = useCallback((id: string, innerHTML: string) => {
    setEditedElements(prev =>
      prev.map(el =>
        el.id === id ? { ...el, innerHTML } : el
      )
    );
  }, []);

  /**
   * Update an element's classes
   */
  const updateElementClasses = useCallback((id: string, classes: string[]) => {
    setEditedElements(prev =>
      prev.map(el =>
        el.id === id ? { ...el, classes } : el
      )
    );
  }, []);

  /**
   * Update an element's selector and potentially its element reference and identifier
   */
  const updateElementSelector = useCallback((id: string, selector: string, newElement?: HTMLElement) => {
    setEditedElements(prev =>
      prev.map(el => {
        if (el.id === id) {
          const updates: Partial<EditedElement> = { selector };

          // If a new element is provided, update element reference and identifier
          if (newElement) {
            updates.element = newElement;
            updates.identifier = generateIdentifier(newElement);
            updates.tagName = newElement.tagName;
            updates.classList = Array.from(newElement.classList);
            // Reset innerHTML and classes to the new element's values
            // This ensures StyleEditor shows the new element's content
            updates.innerHTML = newElement.innerHTML;
            updates.classes = Array.from(newElement.classList);
            // Clear any manual CSS changes from the old element
            // User can re-apply styles to the new element if needed
            updates.cssChanges = {};
            // Note: We keep aiGeneratedCSS and aiGeneratedJavascript
            // as they are based on the selector, not the specific element
          }

          return { ...el, ...updates };
        }
        return el;
      })
    );
  }, []);

  /**
   * Get the currently active element
   */
  const getActiveElement = useCallback((): EditedElement | null => {
    if (!activeElementId) return null;
    return editedElements.find(el => el.id === activeElementId) || null;
  }, [activeElementId, editedElements]);

  /**
   * Revert DOM changes for a specific element
   */
  const revertDOMChanges = useCallback((editedElement: EditedElement) => {
    const domElement = editedElement.element;

    // Revert manual CSS changes (inline styles)
    if (Object.keys(editedElement.cssChanges).length > 0) {
      Object.keys(editedElement.cssChanges).forEach((property) => {
        // Convert camelCase to kebab-case for removeProperty
        const kebabProperty = property.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);
        // Remove the inline style property to revert to stylesheet/computed styles
        domElement.style.removeProperty(kebabProperty);
      });
    }

    // Revert AI-generated CSS (if applied as inline styles)
    if (editedElement.aiGeneratedCSS) {
      // AI-generated CSS is applied as inline styles via parseCssToStyles in AIAssistant
      // We need to remove those properties
      // Parse the CSS string to extract properties
      const cssLines = editedElement.aiGeneratedCSS.split(/[;\n]/);
      cssLines.forEach((line) => {
        const colonIndex = line.indexOf(':');
        if (colonIndex > -1) {
          const property = line.substring(0, colonIndex).trim();
          if (property) {
            // Convert kebab-case to camelCase for style property removal
            const camelProperty = property.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
            domElement.style.removeProperty(camelProperty);
          }
        }
      });
    }

    // Revert innerHTML changes (restore original)
    // Note: We stored the initial innerHTML when adding the element
    // But we don't have the "original" innerHTML before any edits
    // For now, we'll leave innerHTML as-is since reverting could cause data loss
    // This is a known limitation

    // Revert class changes (restore original classList)
    if (editedElement.classes.length > 0) {
      // Restore to original classList from when element was first added
      domElement.className = editedElement.classList.join(' ');
    }

    // Note: AI-generated JavaScript effects cannot be reliably reverted
    // This is documented as a known limitation in the dev notes
  }, []);

  /**
   * Remove an element from the list and revert its DOM changes
   */
  const removeElement = useCallback((id: string) => {
    // Find the element before removing it so we can revert DOM changes
    const elementToRemove = editedElements.find(el => el.id === id);

    if (elementToRemove) {
      // Revert DOM changes before removing from state
      revertDOMChanges(elementToRemove);
    }

    // Remove from state
    setEditedElements(prev => prev.filter(el => el.id !== id));

    // If removing the active element, set another element as active
    if (activeElementId === id) {
      const remainingElements = editedElements.filter(el => el.id !== id);
      if (remainingElements.length > 0) {
        setActiveElementId(remainingElements[0].id);
      } else {
        setActiveElementId(null);
      }
    }
  }, [activeElementId, editedElements, revertDOMChanges]);

  /**
   * Clear all elements
   */
  const clearAll = useCallback(() => {
    setEditedElements([]);
    setActiveElementId(null);
  }, []);

  /**
   * Compile all CSS changes from all edited elements into a single CSS string with metadata
   * Merging strategy: AI CSS overwrites manual CSS for the same element
   */
  const compileAllCss = useCallback((): string => {
    let compiledCss = '';

    for (const element of editedElements) {
      // Determine if element has manual CSS changes
      const hasManualCSS = Object.keys(element.cssChanges).length > 0;
      const hasAICSS = element.aiGeneratedCSS.trim().length > 0;

      // Strategy: AI overwrites manual (use AI if present, otherwise use manual)
      if (hasAICSS) {
        // Use AI-generated CSS with metadata
        compiledCss += `/* EL_ID: ${element.id} SEL: ${element.selector} TYPE: ai */\n`;
        compiledCss += element.aiGeneratedCSS.trim();
        compiledCss += `\n/* END EL_ID: ${element.id} */\n\n`;
      } else if (hasManualCSS) {
        // Use manual CSS changes with metadata
        compiledCss += `/* EL_ID: ${element.id} SEL: ${element.selector} TYPE: manual */\n`;
        compiledCss += `${element.selector} {\n`;

        // Convert CSSProperties object to CSS string
        Object.entries(element.cssChanges).forEach(([key, value]) => {
          // Convert camelCase to kebab-case
          const kebabKey = key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);
          compiledCss += `  ${kebabKey}: ${value};\n`;
        });

        compiledCss += `}\n`;
        compiledCss += `/* END EL_ID: ${element.id} */\n\n`;
      }
    }

    return compiledCss.trim();
  }, [editedElements]);

  /**
   * Compile all JavaScript code from all edited elements into a single JS string with metadata
   * Includes both AI-generated JavaScript and JavaScript to apply CSS changes (manual or AI)
   * Strategy: AI CSS overwrites manual CSS (follows same strategy as compileAllCss)
   */
  const compileAllJs = useCallback((): string => {
    let compiledJs = '';

    console.log('[compileAllJs] Starting compilation for', editedElements.length, 'elements');

    for (const element of editedElements) {
      const hasManualCSS = Object.keys(element.cssChanges).length > 0;
      const hasAICSS = element.aiGeneratedCSS.trim().length > 0;
      const hasAIJS = element.aiGeneratedJavascript.trim().length > 0;

      // Check if innerHTML has been modified
      const hasInnerHTMLChange = element.innerHTML && element.innerHTML.trim().length > 0;

      console.log('[compileAllJs] Element:', element.selector);
      console.log('  - cssChanges:', element.cssChanges);
      console.log('  - aiGeneratedCSS:', element.aiGeneratedCSS);
      console.log('  - innerHTML:', element.innerHTML);
      console.log('  - hasManualCSS:', hasManualCSS);
      console.log('  - hasAICSS:', hasAICSS);
      console.log('  - hasInnerHTMLChange:', hasInnerHTMLChange);
      console.log('  - hasAIJS:', hasAIJS);

      // Strategy: AI CSS overwrites manual CSS (same as compileAllCss)
      // Generate JavaScript to apply CSS changes and innerHTML using MutationObserver pattern
      const shouldApplyManualCSS = hasManualCSS && !hasAICSS; // Only use manual CSS if no AI CSS exists
      const shouldApplyAICSS = hasAICSS; // Use AI CSS if it exists (overwrites manual)

      if (shouldApplyManualCSS || shouldApplyAICSS || hasInnerHTMLChange) {
        const cssType = shouldApplyAICSS ? 'ai' : 'manual';
        compiledJs += `/* EL_ID: ${element.id} SEL: ${element.selector} TYPE: ${cssType} */\n`;
        compiledJs += `(function() {\n`;
        compiledJs += `  function applyChanges(el) {\n`;

        // Apply manual CSS properties as inline styles (only if no AI CSS)
        if (shouldApplyManualCSS) {
          Object.entries(element.cssChanges).forEach(([key, value]) => {
            compiledJs += `    el.style.${key} = '${value}';\n`;
          });
        }

        // Apply AI-generated CSS as inline styles (overwrites manual)
        if (shouldApplyAICSS) {
          // Parse AI CSS string and convert to inline styles
          // Simple CSS parser - extract property: value pairs
          const cssLines = element.aiGeneratedCSS.split(/[;\n]/);
          cssLines.forEach((line) => {
            const colonIndex = line.indexOf(':');
            if (colonIndex > -1) {
              const property = line.substring(0, colonIndex).trim();
              let value = line.substring(colonIndex + 1).trim();

              // Skip if empty or if it's part of a selector (contains { or })
              if (!property || !value || property.includes('{') || value.includes('{') || value.includes('}')) {
                return;
              }

              // Convert kebab-case to camelCase for JavaScript style property
              const camelProperty = property.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());

              // Escape single quotes in the value
              value = value.replace(/'/g, "\\'");

              compiledJs += `    el.style.${camelProperty} = '${value}';\n`;
            }
          });
        }

        // Apply innerHTML changes
        if (hasInnerHTMLChange) {
          // Escape single quotes, backslashes, and newlines in innerHTML for JavaScript string
          const escapedHTML = element.innerHTML
            .replace(/\\/g, '\\\\')
            .replace(/'/g, "\\'")
            .replace(/\n/g, '\\n')
            .replace(/\r/g, '\\r');
          compiledJs += `    el.innerHTML = '${escapedHTML}';\n`;
        }

        compiledJs += `  }\n\n`;

        // Try to apply immediately
        compiledJs += `  var element = document.querySelector('${element.selector}');\n`;
        compiledJs += `  if (element) {\n`;
        compiledJs += `    applyChanges(element);\n`;
        compiledJs += `  } else {\n`;

        // Use MutationObserver to wait for element if not immediately available
        compiledJs += `    var observer = new MutationObserver(function(mutations, obs) {\n`;
        compiledJs += `      var el = document.querySelector('${element.selector}');\n`;
        compiledJs += `      if (el) {\n`;
        compiledJs += `        applyChanges(el);\n`;
        compiledJs += `        obs.disconnect();\n`;
        compiledJs += `      }\n`;
        compiledJs += `    });\n`;
        compiledJs += `    observer.observe(document.body, { childList: true, subtree: true });\n`;
        compiledJs += `  }\n`;

        compiledJs += `})();\n`;
        compiledJs += `/* END EL_ID: ${element.id} */\n\n`;
      }

      // Add AI-generated JavaScript with metadata
      if (hasAIJS) {
        compiledJs += `/* EL_ID: ${element.id} SEL: ${element.selector} TYPE: ai */\n`;
        compiledJs += element.aiGeneratedJavascript.trim();
        compiledJs += `\n/* END EL_ID: ${element.id} */\n\n`;
      }
    }

    return compiledJs.trim();
  }, [editedElements]);

  /**
   * Parse CSS and JavaScript with metadata and load elements into context
   * Parses metadata comments to reconstruct EditedElement objects
   */
  const loadElements = useCallback((css: string, javascript: string) => {
    const loadedElements: EditedElement[] = [];

    console.log('loadElements called with CSS length:', css?.length || 0, 'JS length:', javascript?.length || 0);

    // Regular expression to match metadata blocks
    // Format: /* EL_ID: {id} SEL: {selector} TYPE: {type} */ ... /* END EL_ID: {id} */
    // Note: Selector can contain spaces, so we match everything between SEL: and TYPE:
    const metadataRegex = /\/\*\s*EL_ID:\s*(\S+)\s+SEL:\s*(.+?)\s+TYPE:\s*(manual|ai)\s*\*\/([\s\S]*?)\/\*\s*END\s+EL_ID:\s*\1\s*\*\//g;

    // Parse CSS blocks
    let cssMatch;
    let cssMatchCount = 0;
    while ((cssMatch = metadataRegex.exec(css)) !== null) {
      cssMatchCount++;
      const [, , selector, , content] = cssMatch; // oldId and type not needed here
      const trimmedContent = content.trim();
      console.log(`CSS match #${cssMatchCount}: selector=${selector}, content length=${trimmedContent.length}`);

      // Try to find the DOM element
      const domElement = document.querySelector(selector) as HTMLElement | null;
      if (!domElement) {
        console.warn(`Could not find DOM element for selector: ${selector}`);
        continue;
      }

      // Generate new UUID for this element
      const newId = crypto.randomUUID();

      // Create EditedElement object
      const element: EditedElement = {
        id: newId,
        selector,
        identifier: generateIdentifier(domElement),
        cssChanges: {}, // We'll store compiled CSS in aiGeneratedCSS instead
        aiGeneratedCSS: trimmedContent, // Store all CSS in aiGeneratedCSS field
        aiGeneratedJavascript: '',
        element: domElement,
        tagName: domElement.tagName,
        classList: Array.from(domElement.classList),
        innerHTML: domElement.innerHTML,
        classes: Array.from(domElement.classList),
      };

      loadedElements.push(element);
    }

    // Parse JavaScript blocks
    metadataRegex.lastIndex = 0; // Reset regex
    let jsMatch;
    let jsMatchCount = 0;
    while ((jsMatch = metadataRegex.exec(javascript)) !== null) {
      jsMatchCount++;
      const [, , selector, , content] = jsMatch; // oldId and type not needed here
      const trimmedContent = content.trim();
      console.log(`JS match #${jsMatchCount}: selector=${selector}, content length=${trimmedContent.length}`);

      // Find if we already have this element from CSS parsing
      let element = loadedElements.find(el => el.selector === selector);

      if (element) {
        // Update existing element with JavaScript
        element.aiGeneratedJavascript = trimmedContent;
      } else {
        // Create new element for JavaScript-only entry
        const domElement = document.querySelector(selector) as HTMLElement | null;
        if (!domElement) {
          console.warn(`Could not find DOM element for selector: ${selector}`);
          continue;
        }

        const newId = crypto.randomUUID();
        element = {
          id: newId,
          selector,
          identifier: generateIdentifier(domElement),
          cssChanges: {},
          aiGeneratedCSS: '',
          aiGeneratedJavascript: trimmedContent,
          element: domElement,
          tagName: domElement.tagName,
          classList: Array.from(domElement.classList),
          innerHTML: domElement.innerHTML,
          classes: Array.from(domElement.classList),
        };
        loadedElements.push(element);
      }
    }

    console.log(`Parsed CSS matches: ${cssMatchCount}, JS matches: ${jsMatchCount}`);
    console.log(`Total loaded elements: ${loadedElements.length}`);
    console.log('Loaded elements details:', loadedElements.map(el => ({
      id: el.id,
      selector: el.selector,
      hasCSS: !!el.aiGeneratedCSS,
      hasJS: !!el.aiGeneratedJavascript
    })));

    // Clear existing elements (this will call revertDOMChanges on each)
    clearAll();

    // Set new elements (without setting an active element)
    // This allows the panel to open in list-only mode, where the user
    // can select which element to edit from the list
    setEditedElements(loadedElements);

    // Don't set an active element - let user choose from the list
  }, [clearAll]);

  const value: EditedElementsContextValue = {
    editedElements,
    activeElementId,
    addElement,
    setActiveElement,
    updateElementCSS,
    updateElementAICSS,
    updateElementAIJS,
    updateElementInnerHTML,
    updateElementClasses,
    updateElementSelector,
    getActiveElement,
    removeElement,
    clearAll,
    compileAllCss,
    compileAllJs,
    loadElements,
  };

  return (
    <EditedElementsContext.Provider value={value}>
      {children}
    </EditedElementsContext.Provider>
  );
}

/**
 * Hook to access the edited elements context
 */
export function useEditedElements() {
  const context = useContext(EditedElementsContext);
  if (!context) {
    throw new Error('useEditedElements must be used within EditedElementsProvider');
  }
  return context;
}
