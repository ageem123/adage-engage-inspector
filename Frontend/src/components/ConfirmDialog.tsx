import { useEffect, useRef } from 'react';
import './ConfirmDialog.css';

/**
 * Props for the ConfirmDialog component
 */
export interface ConfirmDialogProps {
  /** Whether the dialog is open */
  isOpen: boolean;
  /** Dialog title */
  title: string;
  /** Dialog message/question */
  message: string;
  /** Text for confirm button (default: 'Confirm') */
  confirmText?: string;
  /** Text for cancel button (default: 'Cancel') */
  cancelText?: string;
  /** Callback when confirm button is clicked */
  onConfirm: () => void;
  /** Callback when cancel button is clicked or dialog is dismissed */
  onCancel: () => void;
  /** Style confirm button as danger/warning (default: false) */
  confirmDanger?: boolean;
}

/**
 * ConfirmDialog Component
 *
 * A modal confirmation dialog with customizable title, message, and buttons.
 * Used to confirm destructive actions like discarding changes.
 *
 * Features:
 * - Modal overlay with backdrop
 * - Keyboard accessible (ESC to cancel)
 * - Focus management (auto-focus on confirm button)
 * - ARIA attributes for screen readers
 * - Danger styling option for destructive actions
 *
 * @component
 */
function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  confirmDanger = false
}: ConfirmDialogProps) {
  const confirmButtonRef = useRef<HTMLButtonElement>(null);

  // Set focus to confirm button when dialog opens
  useEffect(() => {
    if (isOpen && confirmButtonRef.current) {
      confirmButtonRef.current.focus();
    }
  }, [isOpen]);

  // Handle ESC key to close dialog
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onCancel();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div className="confirm-dialog-backdrop" onClick={onCancel}>
      <div
        className="confirm-dialog"
        role="alertdialog"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-message"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="confirm-dialog-title" className="confirm-dialog-title">
          {title}
        </h2>
        <p id="confirm-dialog-message" className="confirm-dialog-message">
          {message}
        </p>
        <div className="confirm-dialog-actions">
          <button
            className="btn btn-secondary"
            onClick={onCancel}
            type="button"
          >
            {cancelText}
          </button>
          <button
            ref={confirmButtonRef}
            className={`btn ${confirmDanger ? 'btn-danger' : 'btn-primary'}`}
            onClick={onConfirm}
            type="button"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDialog;
