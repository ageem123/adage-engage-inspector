import { useState, useEffect, useRef, useCallback, CSSProperties } from 'react';
import './InspectorPanel.css';
import StyleEditor from './StyleEditor';
import AIAssistant from './AIAssistant';
import Notification from './Notification';
import ConfirmDialog from './ConfirmDialog';
import EditedElementListItem from './EditedElementListItem';
import { apiClient } from '../services/apiClient';
import { useEditedElements } from '../contexts/EditedElementsContext';

/**
 * Selected element data structure
 */
export interface SelectedElementData {
  element: HTMLElement;
  selector: string;
  tagName: string;
  classList: string[];
}

/**
 * Props for the InspectorPanel component
 */
export interface InspectorPanelProps {
  /** The currently selected element, or null if no element is selected */
  selectedElement: SelectedElementData | null;
  /** Callback invoked when the panel should be closed */
  onClose: () => void;
  /** Callback invoked when changes should be saved */
  onSave: () => void;
}

/**
 * Tab types for the panel
 */
type TabType = 'styles' | 'ai-assistant';

/**
 * InspectorPanel Component
 *
 * Main UI container for the Umbraco Engage Inspector editing tools.
 * Displays a list of edited elements and provides tabbed interface
 * for different editing modes (Styles, AI Assistant) for the active element.
 *
 * Features:
 * - List of all edited elements with active state highlighting
 * - Floating, draggable panel
 * - Tab navigation between Styles and AI Assistant
 * - Action buttons (Apply, Save)
 * - Apply: Commits current element changes and closes dialog
 * - Save: Saves all edited elements to the API and reloads page
 * - Full keyboard accessibility (ESC to close, tab navigation)
 * - WCAG 2.1 AA compliant
 *
 * @component
 */
function InspectorPanel({
  selectedElement,
  onClose,
  onSave
}: InspectorPanelProps) {
  // Get edited elements context
  const {
    editedElements,
    activeElementId,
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
  } = useEditedElements();

  // Debug: Log edited elements in panel
  console.log('InspectorPanel - editedElements count:', editedElements.length);
  console.log('InspectorPanel - editedElements:', editedElements.map(el => ({ id: el.id, selector: el.selector })));

  // Get the currently active element
  const activeElement = getActiveElement();

  // ALL HOOKS MUST BE CALLED BEFORE ANY CONDITIONAL RETURNS (Rules of Hooks)
  const [activeTab, setActiveTab] = useState<TabType>('styles');
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [notification, setNotification] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [showLoadConfirm, setShowLoadConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectorCopied, setSelectorCopied] = useState(false);
  const [isEditingSelector, setIsEditingSelector] = useState(false);
  const [editedSelector, setEditedSelector] = useState('');
  const [selectorValidation, setSelectorValidation] = useState<{
    isValid: boolean;
    message: string;
    status: 'valid' | 'invalid' | 'ambiguous' | 'idle';
  }>({ isValid: true, message: '', status: 'idle' });

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const selectorInputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Use refs for callbacks to avoid re-attaching event listeners
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Set initial focus to close button when panel opens
  useEffect(() => {
    if (selectedElement && closeButtonRef.current) {
      closeButtonRef.current.focus();
    }
  }, [selectedElement]);

  // Handle ESC key to close panel
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  // Handle dragging functionality
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    // Only start drag if clicking on header, not buttons
    if ((e.target as HTMLElement).closest('button')) {
      return;
    }

    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
  }, [position]);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const panelWidth = 350;
      const panelHeight = panelRef.current?.offsetHeight || 400;

      let newX = e.clientX - dragStart.x;
      let newY = e.clientY - dragStart.y;

      // Boundary checking - keep panel within viewport
      const maxX = window.innerWidth - panelWidth;
      const maxY = window.innerHeight - panelHeight;

      newX = Math.max(0, Math.min(newX, maxX));
      newY = Math.max(0, Math.min(newY, maxY));

      setPosition({ x: newX, y: newY });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragStart]);

  // Handle CSS change from StyleEditor
  const handleStyleChange = useCallback((css: CSSProperties) => {
    if (activeElementId) {
      updateElementCSS(activeElementId, css);
    }
  }, [activeElementId, updateElementCSS]);

  // Handle innerHTML change from StyleEditor
  const handleInnerHTMLChange = useCallback((innerHTML: string) => {
    if (activeElementId) {
      updateElementInnerHTML(activeElementId, innerHTML);
    }
  }, [activeElementId, updateElementInnerHTML]);

  // Handle classes change from StyleEditor
  const handleClassesChange = useCallback((classes: string[]) => {
    if (activeElementId) {
      updateElementClasses(activeElementId, classes);
    }
  }, [activeElementId, updateElementClasses]);

  // Handle dirty state change from StyleEditor
  const handleDirtyChange = useCallback((dirty: boolean) => {
    setIsDirty(dirty);
  }, []);

  // Handle Apply button click - commit current element changes and switch to list-only mode
  const handleApplyClick = useCallback(() => {
    if (!isDirty) return;

    // Clear dirty state
    setIsDirty(false);

    // Clear notification
    setNotification(null);

    // Clear active element to switch to list-only mode
    // Panel stays open showing the list of edited elements with Save button
    setActiveElement(''); // Empty string clears the active element

    // Also clear selectedElement in parent to ensure consistency
    onClose();
  }, [isDirty, setActiveElement, onClose]);

  // Handle Save button click - save all edited elements
  const handleSaveClick = useCallback(async () => {
    // Allow saving if there are any edited elements (not just when current element is dirty)
    if ((editedElements.length === 0 && !isDirty) || isSaving) return;

    setIsSaving(true);
    setNotification(null);

    try {
      // Get variation ID from query string parameter (support both A/B test and personalization)
      const urlParams = new URLSearchParams(window.location.search);
      const abtestId = urlParams.get('engagePreviewAbTestVariantId');
      const personalizationId = urlParams.get('engagePreviewAppliedPersonalizationId');
      const variationId = abtestId || personalizationId;

      if (!variationId) {
        throw new Error('Variation ID not found in URL (neither engagePreviewAbTestVariantId nor engagePreviewAppliedPersonalizationId parameter is present)');
      }

      // Compile all CSS and JavaScript using the context compilation functions
      // These functions include metadata comments for parsing in Story 4.5
      const allCssCode = compileAllCss();
      const allJavascriptCode = compileAllJs();

      // Send CSS and JavaScript to save
      await apiClient.saveVariation(variationId, allCssCode, allJavascriptCode);

      // Success - clear state and show notification
      setNotification({
        type: 'success',
        message: 'Changes saved successfully!'
      });
      setIsDirty(false);
      clearAll(); // Clear the edited elements state (AC8)
      onSave(); // Call parent callback

      // Refresh the opener page (if opened from another page)
      if (window.opener) {
        try {
          window.opener.location.reload();
        } catch (e) {
          // Silently fail if cross-origin (different domain)
          console.warn('Could not refresh opener page (possibly cross-origin):', e);
        }
      }

      // Refresh the current page to show the applied changes
      window.location.reload();
    } catch (error) {
      // Error - do NOT clear state on failure
      setNotification({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to save changes'
      });
    } finally {
      setIsSaving(false);
    }
  }, [isDirty, isSaving, editedElements.length, compileAllCss, compileAllJs, clearAll, onSave]);

  // Handle Load Previous Edits button click
  const handleLoadClick = useCallback(() => {
    // Show confirmation if there are unsaved edits
    if (isDirty || editedElements.length > 0) {
      setShowLoadConfirm(true);
    } else {
      // No unsaved changes, load immediately
      executeLoad();
    }
  }, [isDirty, editedElements.length]);

  // Execute the load action
  const executeLoad = useCallback(async () => {
    setIsLoading(true);
    setNotification(null);

    try {
      // Get variation ID from query string (support both A/B test and personalization)
      const urlParams = new URLSearchParams(window.location.search);
      const abtestId = urlParams.get('engagePreviewAbTestVariantId');
      const personalizationId = urlParams.get('engagePreviewAppliedPersonalizationId');
      const variationId = abtestId || personalizationId;

      if (!variationId) {
        throw new Error('Variation ID not found in URL');
      }

      // Call API to load variation
      const response = await apiClient.loadVariation(variationId);

      // Check if response is empty
      if (!response.css && !response.javascript) {
        setNotification({
          type: 'info',
          message: 'No previous edits found for this variation.'
        });
        return;
      }

      // Parse and load elements
      loadElements(response.css, response.javascript);

      // Success notification
      setNotification({
        type: 'success',
        message: `Loaded ${editedElements.length} element(s) successfully!`
      });
      setIsDirty(false);
    } catch (error) {
      // Error notification
      setNotification({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to load previous edits'
      });
    } finally {
      setIsLoading(false);
    }
  }, [loadElements, editedElements.length]);

  // Handle confirm load
  const handleConfirmLoad = useCallback(() => {
    setShowLoadConfirm(false);
    executeLoad();
  }, [executeLoad]);

  // Handle cancel load
  const handleCancelLoad = useCallback(() => {
    setShowLoadConfirm(false);
  }, []);

  // Handle notification dismissal
  const handleNotificationDismiss = useCallback(() => {
    setNotification(null);
  }, []);

  // Handle retry for failed saves
  const handleRetry = useCallback(() => {
    setNotification(null);
    handleSaveClick();
  }, [handleSaveClick]);

  // Handle selector click to copy to clipboard
  const handleSelectorClick = useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent drag handler from interfering

    if (!activeElement) return;

    try {
      await navigator.clipboard.writeText(activeElement.selector);
      setSelectorCopied(true);

      // Reset the copied state after 2 seconds
      setTimeout(() => {
        setSelectorCopied(false);
      }, 2000);
    } catch (error) {
      console.error('Failed to copy selector to clipboard:', error);
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = activeElement.selector;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        setSelectorCopied(true);
        setTimeout(() => {
          setSelectorCopied(false);
        }, 2000);
      } catch (err) {
        console.error('Fallback copy failed:', err);
      }
      document.body.removeChild(textArea);
    }
  }, [activeElement]);

  // Validate a CSS selector
  const validateSelector = useCallback((selector: string): {
    isValid: boolean;
    element: HTMLElement | null;
    count: number;
    message: string;
    status: 'valid' | 'invalid' | 'ambiguous';
  } => {
    if (!selector || selector.trim() === '') {
      return { isValid: false, element: null, count: 0, message: 'Selector cannot be empty', status: 'invalid' };
    }

    try {
      // Try to query all matching elements
      const elements = document.querySelectorAll(selector);
      const count = elements.length;

      if (count === 0) {
        return { isValid: false, element: null, count: 0, message: 'No elements match this selector', status: 'invalid' };
      } else if (count === 1) {
        return {
          isValid: true,
          element: elements[0] as HTMLElement,
          count: 1,
          message: 'Valid selector (1 element)',
          status: 'valid'
        };
      } else {
        return {
          isValid: false,
          element: elements[0] as HTMLElement,
          count,
          message: `Ambiguous selector (${count} elements match)`,
          status: 'ambiguous'
        };
      }
    } catch (error) {
      return {
        isValid: false,
        element: null,
        count: 0,
        message: 'Invalid CSS selector syntax',
        status: 'invalid'
      };
    }
  }, []);

  // Handle double-click on selector to start editing
  const handleSelectorDoubleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!activeElement) return;

    setIsEditingSelector(true);
    setEditedSelector(activeElement.selector);
    setSelectorValidation({ isValid: true, message: '', status: 'idle' });

    // Focus the input after render
    setTimeout(() => {
      selectorInputRef.current?.focus();
      selectorInputRef.current?.select();
    }, 0);
  }, [activeElement]);

  // Handle selector input change
  const handleSelectorChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setEditedSelector(e.target.value);
  }, []);

  // Handle selector validation and save
  const handleSelectorBlur = useCallback(() => {
    if (!activeElement || !isEditingSelector) return;

    const trimmedSelector = editedSelector.trim();

    // If selector hasn't changed, just exit edit mode
    if (trimmedSelector === activeElement.selector) {
      setIsEditingSelector(false);
      setSelectorValidation({ isValid: true, message: '', status: 'idle' });
      return;
    }

    // Validate the new selector
    const validation = validateSelector(trimmedSelector);

    if (validation.isValid && validation.element) {
      // Update the selector in context
      updateElementSelector(activeElement.id, trimmedSelector, validation.element);

      // Show success feedback briefly
      setSelectorValidation({
        isValid: true,
        message: validation.message,
        status: 'valid'
      });

      // Temporarily highlight the matched element
      const matchedElement = validation.element;
      const originalOutline = matchedElement.style.outline;
      matchedElement.style.outline = '3px solid #4CAF50';
      setTimeout(() => {
        matchedElement.style.outline = originalOutline;
      }, 2000);

      // Exit edit mode after a brief delay
      setTimeout(() => {
        setIsEditingSelector(false);
        setSelectorValidation({ isValid: true, message: '', status: 'idle' });
      }, 500);
    } else {
      // Show error feedback
      setSelectorValidation({
        isValid: false,
        message: validation.message,
        status: validation.status
      });
    }
  }, [activeElement, isEditingSelector, editedSelector, validateSelector, updateElementSelector]);

  // Handle Enter key to save, Escape to cancel
  const handleSelectorKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSelectorBlur();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsEditingSelector(false);
      setSelectorValidation({ isValid: true, message: '', status: 'idle' });
      if (activeElement) {
        setEditedSelector(activeElement.selector);
      }
    }
  }, [handleSelectorBlur, activeElement]);

  // Calculate panel style with position
  const panelStyle: React.CSSProperties = {
    transform: position.x === 0 && position.y === 0
      ? 'translate(-50%, -50%)' // Centered initially
      : `translate(${position.x}px, ${position.y}px)` // Dragged position
  };

  // Handle backdrop click - only close if clicking directly on backdrop
  const handleBackdropClick = useCallback((e: React.MouseEvent) => {
    // Only close if the click target is the backdrop itself, not a child element
    if (e.target === e.currentTarget) {
      onClose();
    }
  }, [onClose]);

  // Don't render if no elements in the list (AFTER all hooks are called - Rules of Hooks)
  if (editedElements.length === 0) {
    return null;
  }

  // Close dialog if selectedElement is null AND no elements in the list
  // This ensures the dialog closes completely when Apply or Close was clicked
  // BUT allows the panel to open in list-only mode when edits are auto-loaded
  if (selectedElement === null && editedElements.length === 0) {
    return null;
  }

  // Determine if we're in "list-only" mode (no active element in context)
  const isListOnlyMode = activeElement === null;

  return (
    <>
      {/* Backdrop overlay */}
      <div className="inspector-panel-backdrop" onClick={handleBackdropClick} />

      {/* Panel */}
      <div
        ref={panelRef}
        className="inspector-panel"
        style={panelStyle}
        role="dialog"
        aria-labelledby="inspector-panel-title"
        aria-modal="true"
      >
        {/* Header */}
        <div
          className="inspector-panel-header"
          onMouseDown={handleMouseDown}
          style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
        >
          <div className="inspector-panel-title" id="inspector-panel-title">
            <span className="element-tag">Multi-Element Editor</span>
            {activeElement && (
              <div className="selector-container">
                {isEditingSelector ? (
                  <div className="selector-edit-wrapper">
                    <input
                      ref={selectorInputRef}
                      type="text"
                      className={`element-selector-input ${selectorValidation.status}`}
                      value={editedSelector}
                      onChange={handleSelectorChange}
                      onBlur={handleSelectorBlur}
                      onKeyDown={handleSelectorKeyDown}
                      onMouseDown={(e) => e.stopPropagation()}
                      aria-label="Edit CSS selector"
                    />
                    {selectorValidation.status !== 'idle' && (
                      <div className={`selector-validation-message ${selectorValidation.status}`}>
                        {selectorValidation.message}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="selector-view-wrapper">
                    <button
                      className="element-selector"
                      onClick={handleSelectorClick}
                      onMouseDown={(e) => e.stopPropagation()}
                      title={`Click to copy: ${activeElement.selector}`}
                      type="button"
                      aria-label="Click to copy CSS selector"
                    >
                      {activeElement.selector}
                      {selectorCopied && <span className="selector-copied-tooltip">Copied!</span>}
                    </button>
                    <button
                      className="selector-edit-button"
                      onClick={handleSelectorDoubleClick}
                      onMouseDown={(e) => e.stopPropagation()}
                      title="Edit CSS selector"
                      type="button"
                      aria-label="Edit CSS selector"
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                      >
                        <path
                          d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"
                          fill="currentColor"
                        />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
          <button
            ref={closeButtonRef}
            className="inspector-panel-close"
            onClick={onClose}
            aria-label="Close panel"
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

        {/* Element List */}
        <div className="inspector-panel-list">
          <div className="inspector-panel-list-header">
            <h3 className="inspector-panel-list-title">Edited Elements ({editedElements.length})</h3>
            <button
              className="inspector-panel-load-btn"
              onClick={handleLoadClick}
              disabled={isLoading}
              type="button"
              aria-label="Load previous edits"
              title="Load previous edits from this variation"
            >
              {isLoading ? 'Loading...' : 'Load Previous Edits'}
            </button>
          </div>
          {editedElements.map((element) => (
            <EditedElementListItem
              key={element.id}
              element={element}
              isActive={element.id === activeElementId}
              onClick={setActiveElement}
              onRemove={removeElement}
            />
          ))}
        </div>

        {/* Tab Navigation */}
        <div className="inspector-panel-tabs" role="tablist">
          <button
            className={`tab ${activeTab === 'styles' ? 'tab-active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setActiveTab('styles');
            }}
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            role="tab"
            aria-selected={activeTab === 'styles'}
            aria-controls="tab-panel-styles"
            type="button"
          >
            Styles
          </button>
          <button
            className={`tab ${activeTab === 'ai-assistant' ? 'tab-active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setActiveTab('ai-assistant');
            }}
            onMouseDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            role="tab"
            aria-selected={activeTab === 'ai-assistant'}
            aria-controls="tab-panel-ai-assistant"
            type="button"
          >
            AI Coder
          </button>
        </div>

        {/* Tab Content */}
        <div className="inspector-panel-content">
          {activeElement ? (
            <>
              {activeTab === 'styles' && (
                <div
                  id="tab-panel-styles"
                  role="tabpanel"
                  aria-labelledby="tab-styles"
                  className="tab-content"
                >
                  <StyleEditor
                    key={activeElement.id}
                    selectedElement={{
                      element: activeElement.element,
                      selector: activeElement.selector,
                      tagName: activeElement.tagName,
                      classList: activeElement.classList,
                    }}
                    initialCssChanges={activeElement.cssChanges}
                    initialInnerHTML={activeElement.innerHTML}
                    initialClasses={activeElement.classes}
                    onChange={handleStyleChange}
                    onDirty={handleDirtyChange}
                    onInnerHTMLChange={handleInnerHTMLChange}
                    onClassesChange={handleClassesChange}
                  />
                </div>
              )}
              {activeTab === 'ai-assistant' && (
                <div
                  id="tab-panel-ai-assistant"
                  role="tabpanel"
                  aria-labelledby="tab-ai-assistant"
                  className="tab-content"
                >
                  <AIAssistant
                    key={activeElement.id}
                    selectedElement={{
                      element: activeElement.element,
                      selector: activeElement.selector,
                      tagName: activeElement.tagName,
                      classList: activeElement.classList,
                    }}
                    initialGeneratedCss={activeElement.aiGeneratedCSS}
                    initialGeneratedJavascript={activeElement.aiGeneratedJavascript}
                    onChange={(css, javascript) => {
                      // Store AI-generated CSS and JavaScript in context
                      if (activeElementId) {
                        updateElementAICSS(activeElementId, css);
                        updateElementAIJS(activeElementId, javascript);
                      }
                    }}
                    onDirty={handleDirtyChange}
                  />
                </div>
              )}
            </>
          ) : (
            <div className="placeholder-text">
              <p><strong>{editedElements.length} element{editedElements.length > 1 ? 's' : ''} ready to save</strong></p>
              <p>Click an element in the list to edit it, or click Save to save all changes.</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="inspector-panel-footer">
          {isListOnlyMode ? (
            /* List-only mode: Show only Save and Close buttons */
            <>
              <button
                className="btn btn-secondary"
                onClick={onClose}
                type="button"
              >
                Close
              </button>
              <button
                className="btn btn-primary"
                onClick={handleSaveClick}
                disabled={isSaving}
                type="button"
                title="Save all edited elements to the server"
              >
                {isSaving ? 'Saving...' : `Save (${editedElements.length} Element${editedElements.length !== 1 ? 's' : ''})`}
              </button>
            </>
          ) : (
            /* Editing mode: Show Apply and Save buttons */
            <>
              <button
                className="btn btn-accent"
                onClick={handleApplyClick}
                disabled={!isDirty}
                type="button"
                title="Continue editting changes and close to select another element"
              >
                Continue Edits
              </button>
              <button
                className="btn btn-primary"
                onClick={handleSaveClick}
                disabled={(editedElements.length === 0 && !isDirty) || isSaving}
                type="button"
                title="Save all elements to the server"
              >
                {isSaving ? 'Saving...' : `Save (${editedElements.length} Element${editedElements.length !== 1 ? 's' : ''})`}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Notification */}
      {notification && (
        <Notification
          type={notification.type}
          message={notification.message}
          onDismiss={handleNotificationDismiss}
          onRetry={notification.type === 'error' ? handleRetry : undefined}
        />
      )}

      {/* Load Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showLoadConfirm}
        title="Load Previous Edits?"
        message="Loading previous edits will replace your current unsaved changes. Are you sure you want to continue?"
        confirmText="Load Edits"
        cancelText="Cancel"
        onConfirm={handleConfirmLoad}
        onCancel={handleCancelLoad}
        confirmDanger={true}
      />
    </>
  );
}

export default InspectorPanel;
