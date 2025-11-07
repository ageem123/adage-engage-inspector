import { useEffect } from 'react';
import './Notification.css';

/**
 * Props for the Notification component
 */
export interface NotificationProps {
  /** Type of notification */
  type: 'success' | 'error' | 'info';
  /** Notification message */
  message: string;
  /** Callback when notification is dismissed */
  onDismiss: () => void;
  /** Auto-close after 5 seconds (default: true for success, false for error) */
  autoClose?: boolean;
  /** Optional retry callback for error notifications */
  onRetry?: () => void;
}

/**
 * Notification Component
 *
 * Displays user feedback notifications with auto-dismiss for success messages
 * and manual dismiss with optional retry for error messages.
 *
 * @component
 */
function Notification({ type, message, onDismiss, autoClose, onRetry }: NotificationProps) {
  // Determine auto-close behavior
  const shouldAutoClose = autoClose !== undefined ? autoClose : type === 'success';

  useEffect(() => {
    if (shouldAutoClose) {
      const timer = setTimeout(onDismiss, 5000);
      return () => clearTimeout(timer);
    }
  }, [shouldAutoClose, onDismiss]);

  const getTypeStyles = () => {
    switch (type) {
      case 'success':
        return {
          borderColor: 'var(--umb-color-positive, #4caf50)',
          iconColor: 'var(--umb-color-positive, #4caf50)',
          icon: '✓'
        };
      case 'error':
        return {
          borderColor: 'var(--umb-color-danger, #f44336)',
          iconColor: 'var(--umb-color-danger, #f44336)',
          icon: '✕'
        };
      case 'info':
        return {
          borderColor: 'var(--umb-color-interactive, #3544b1)',
          iconColor: 'var(--umb-color-interactive, #3544b1)',
          icon: 'ℹ'
        };
    }
  };

  const styles = getTypeStyles();

  return (
    <div
      className="notification"
      role="alert"
      aria-live={type === 'error' ? 'assertive' : 'polite'}
      style={{ borderColor: styles.borderColor }}
    >
      <div className="notification-content">
        <span
          className="notification-icon"
          style={{ color: styles.iconColor }}
          aria-hidden="true"
        >
          {styles.icon}
        </span>
        <span className="notification-message">{message}</span>
      </div>
      <div className="notification-actions">
        {type === 'error' && onRetry && (
          <button
            className="notification-retry-btn"
            onClick={onRetry}
            aria-label="Retry"
          >
            Retry
          </button>
        )}
        <button
          className="notification-close-btn"
          onClick={onDismiss}
          aria-label="Close notification"
        >
          ×
        </button>
      </div>
    </div>
  );
}

export default Notification;
