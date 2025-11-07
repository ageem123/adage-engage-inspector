import { useState } from 'react';
import './FloatingSaveButton.css';
import { apiClient } from '../services/apiClient';
import { useEditedElements } from '../contexts/EditedElementsContext';
import Notification from './Notification';

/**
 * FloatingSaveButton Component
 *
 * Shows a floating Save button when there are pending edited elements
 * and the inspector panel is closed. Allows users to save all changes
 * after using the Apply workflow.
 */
function FloatingSaveButton() {
  const { editedElements, compileAllCss, compileAllJs, clearAll } = useEditedElements();
  const [isSaving, setIsSaving] = useState(false);
  const [notification, setNotification] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  // Don't render if no edited elements
  if (editedElements.length === 0) {
    return null;
  }

  const handleSave = async () => {
    setIsSaving(true);
    setNotification(null);

    try {
      // Get variation ID from query string parameter (support both A/B test and personalization)
      const urlParams = new URLSearchParams(window.location.search);
      const abtestId = urlParams.get('engagePreviewAbTestVariantId');
      const personalizationId = urlParams.get('engagePreviewAppliedPersonalizationId');
      const variationId = abtestId || personalizationId;

      if (!variationId) {
        throw new Error('Variation ID not found in URL');
      }

      // Compile all CSS and JavaScript
      const allCssCode = compileAllCss();
      const allJavascriptCode = compileAllJs();

      // Debug: Log what we're about to send
      console.log('=== SAVE DEBUG ===');
      console.log('Elements to save:', editedElements.length);
      console.log('CSS length:', allCssCode.length);
      console.log('JavaScript length:', allJavascriptCode.length);
      console.log('CSS:', allCssCode);
      console.log('JavaScript:', allJavascriptCode);
      console.log('==================');

      // Send to API
      await apiClient.saveVariation(variationId, allCssCode, allJavascriptCode);

      // Success - clear state
      clearAll();

      // Refresh the opener page
      if (window.opener) {
        try {
          window.opener.location.reload();
        } catch (e) {
          console.warn('Could not refresh opener page:', e);
        }
      }

      // Refresh current page
      window.location.reload();
    } catch (error) {
      setNotification({
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to save changes'
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <button
        className="floating-save-button"
        onClick={handleSave}
        disabled={isSaving}
        type="button"
        title={`Save ${editedElements.length} element${editedElements.length > 1 ? 's' : ''} to server`}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M15.8333 17.5H4.16667C3.24619 17.5 2.5 16.7538 2.5 15.8333V4.16667C2.5 3.24619 3.24619 2.5 4.16667 2.5H13.3333L17.5 6.66667V15.8333C17.5 16.7538 16.7538 17.5 15.8333 17.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M14.1667 17.5V10.8333H5.83333V17.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M5.83333 2.5V6.66667H12.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="floating-save-button-text">
          {isSaving ? 'Saving...' : `Save ${editedElements.length}`}
        </span>
      </button>

      {notification && (
        <Notification
          type={notification.type}
          message={notification.message}
          onDismiss={() => setNotification(null)}
        />
      )}
    </>
  );
}

export default FloatingSaveButton;
