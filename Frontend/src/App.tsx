import { useState, useCallback, useEffect, useRef } from 'react';
import InspectorEntryPoint from './components/InspectorEntryPoint';
import ElementSelector from './components/ElementSelector';
import InspectorPanel from './components/InspectorPanel';
import FloatingSaveButton from './components/FloatingSaveButton';
import { EditedElementsProvider, useEditedElements } from './contexts/EditedElementsContext';
import { apiClient } from './services/apiClient';
import Notification from './components/Notification';

/**
 * Selected element data structure
 */
interface SelectedElementData {
  element: HTMLElement;
  selector: string;
  tagName: string;
  classList: string[];
}

/**
 * Internal app component that uses the EditedElementsContext
 */
function AppContent() {
  const [isInspectionActive, setIsInspectionActive] = useState(false);
  const [selectedElement, setSelectedElement] = useState<SelectedElementData | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isAutoLoading, setIsAutoLoading] = useState(false);
  const [autoLoadError, setAutoLoadError] = useState<string | null>(null);
  const hasAutoLoadedRef = useRef(false);
  const { addElement, loadElements, editedElements } = useEditedElements();

  /**
   * STORY 6.2: Auto-load previous edits on page mount
   */
  useEffect(() => {
    // Only run once on mount, don't wait for inspection to be activated
    if (!hasAutoLoadedRef.current) {
      hasAutoLoadedRef.current = true;

      const autoLoadPreviousEdits = async () => {
        setIsAutoLoading(true);
        setAutoLoadError(null);

        try {
          // Get variation ID from query string
          const urlParams = new URLSearchParams(window.location.search);
          const abtestId = urlParams.get('engagePreviewAbTestVariantId');
          const personalizationId = urlParams.get('engagePreviewAppliedPersonalizationId');
          const variationId = abtestId || personalizationId;

          if (!variationId) {
            console.log('No variation ID found, skipping auto-load');
            return;
          }

          // Call API to load variation
          const response = await apiClient.loadVariation(variationId);

          // Check if response has edits
          if (!response.css && !response.javascript) {
            console.log('No previous edits found');
            return;
          }

          // Parse and load elements
          loadElements(response.css, response.javascript);

          console.log('Auto-loaded previous edits successfully');
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Failed to load previous edits';
          setAutoLoadError(errorMessage);
          console.error('Auto-load error:', error);
        } finally {
          setIsAutoLoading(false);
        }
      };

      autoLoadPreviousEdits();
    }
  }, [loadElements]);

  /**
   * Handles the toggle of inspection mode.
   * @param active - The new state of inspection mode
   */
  const handleInspectionToggle = useCallback((active: boolean) => {
    setIsInspectionActive(active);
    console.log('Inspection mode:', active ? 'ON' : 'OFF');

    // If turning on inspection mode and there are auto-loaded elements, open the panel
    if (active && editedElements.length > 0) {
      setIsPanelOpen(true);
      console.log('Opening panel with auto-loaded elements');
    }

    // Clear selection when exiting inspection mode
    if (!active) {
      setSelectedElement(null);
      setIsPanelOpen(false);
    }
  }, [editedElements.length]);

  /**
   * Handles element selection from ElementSelector component
   * Adds element to the edited elements list and makes it active
   * @param element - The selected HTML element
   * @param selector - The generated CSS selector for the element
   */
  const handleElementSelected = useCallback((element: HTMLElement, selector: string) => {
    const elementData: SelectedElementData = {
      element,
      selector,
      tagName: element.tagName,
      classList: Array.from(element.classList)
    };

    setSelectedElement(elementData);

    // Add element to the context (will become active automatically)
    addElement(element, selector);

    // Open panel (keep inspection mode active for re-entry after closing panel)
    setIsPanelOpen(true);

    console.log('Element selected and added to list:', elementData);
  }, [addElement]);

  /**
   * Handles closing the InspectorPanel
   * Keeps inspection mode active so user can select another element
   */
  const handlePanelClose = useCallback(() => {
    setSelectedElement(null);
    setIsPanelOpen(false);
    // Keep inspection mode active for element selection (don't toggle it)
  }, []);

  /**
   * Handles saving changes from the InspectorPanel
   */
  const handleSave = useCallback(() => {
    // TODO: Future stories will implement actual save to Umbraco Engage API
    console.log('Save changes for element:', selectedElement);
    // Keep panel open after save
  }, [selectedElement]);

  return (
    <div className="umbraco-engage-inspector">
      {/* Inspector components - no visual content in root div */}
      <InspectorEntryPoint
        onToggle={handleInspectionToggle}
        isActive={isInspectionActive}
      />
      <ElementSelector
        isActive={isInspectionActive && !isPanelOpen}
        onElementSelected={handleElementSelected}
      />

      {/* STORY 6.2: Show loading indicator during auto-load */}
      {isAutoLoading && (
        <div
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            backgroundColor: 'white',
            padding: '12px 16px',
            borderRadius: '4px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            zIndex: 10000,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <div
            style={{
              width: '16px',
              height: '16px',
              border: '2px solid #f3f3f3',
              borderTop: '2px solid #3544b1',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }}
          />
          <span>Loading previous edits...</span>
        </div>
      )}

      {/* STORY 6.2: Show error notification if auto-load fails */}
      {autoLoadError && (
        <Notification
          type="error"
          message={autoLoadError}
          onDismiss={() => setAutoLoadError(null)}
        />
      )}

      {/* STORY 6.2: Only render panel if it should be open */}
      {(isPanelOpen || selectedElement) && (
        <InspectorPanel
          selectedElement={selectedElement}
          onClose={handlePanelClose}
          onSave={handleSave}
        />
      )}

      <FloatingSaveButton />
    </div>
  );
}

/**
 * Root component for the Umbraco Engage Inspector.
 * Wraps the app with the EditedElementsProvider.
 * Only renders if the appropriate query string parameter is present.
 */
function App() {
  // Check if either query string parameter is present
  const urlParams = new URLSearchParams(window.location.search);
  const hasABTestId = urlParams.has('engagePreviewAbTestVariantId');
  const hasPersonalizationId = urlParams.has('engagePreviewAppliedPersonalizationId');

  // Don't render the inspector if neither parameter is present
  if (!hasABTestId && !hasPersonalizationId) {
    return null;
  }

  return (
    <EditedElementsProvider>
      <AppContent />
    </EditedElementsProvider>
  );
}

export default App;
