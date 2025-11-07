import { EditedElement } from '../contexts/EditedElementsContext';
import './EditedElementListItem.css';

/**
 * Props for the EditedElementListItem component
 */
export interface EditedElementListItemProps {
  /** The edited element to display */
  element: EditedElement;
  /** Whether this item is currently active */
  isActive: boolean;
  /** Callback when the item is clicked */
  onClick: (id: string) => void;
  /** Optional callback when remove button is clicked */
  onRemove?: (id: string) => void;
}

/**
 * EditedElementListItem Component
 *
 * Renders a single item in the edited elements list, displaying:
 * - Element identifier (tag name and text preview)
 * - CSS selector snippet
 * - Visual indication of active state
 *
 * Features:
 * - Click to select/activate
 * - Visual highlight when active
 * - Accessible keyboard navigation
 * - WCAG 2.1 AA compliant
 *
 * @component
 */
function EditedElementListItem({
  element,
  isActive,
  onClick,
  onRemove
}: EditedElementListItemProps) {
  const handleClick = () => {
    onClick(element.id);
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering onClick
    if (onRemove) {
      onRemove(element.id);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick(element.id);
    }
  };

  return (
    <div
      className={`edited-element-list-item ${isActive ? 'active' : ''}`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-pressed={isActive}
      aria-label={`Select ${element.identifier} for editing`}
    >
      <div className="list-item-content">
        <div className="list-item-identifier">
          {element.identifier}
        </div>
        <div className="list-item-selector" title={element.selector}>
          {element.selector}
        </div>
      </div>
      {onRemove && (
        <button
          className="list-item-remove"
          onClick={handleRemove}
          aria-label={`Remove ${element.identifier} from list`}
          type="button"
          title="Remove from list"
        >
          <svg
            width="14"
            height="14"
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
      )}
    </div>
  );
}

export default EditedElementListItem;
