import { useState, useEffect } from 'react';
import './InspectorEntryPoint.css';

/**
 * Props for the InspectorEntryPoint component.
 */
interface InspectorEntryPointProps {
  /**
   * Callback function invoked when inspection mode is toggled.
   * @param isActive - The new state of inspection mode (true = active, false = inactive)
   */
  onToggle: (isActive: boolean) => void;

  /**
   * Optional controlled state for inspection mode.
   * When provided, component syncs with parent state.
   * @default false
   */
  isActive?: boolean;
}

/**
 * InspectorEntryPoint Component
 *
 * Renders a floating action button (FAB) that toggles inspection mode on/off.
 * This is the primary entry point for users to activate the Umbraco Engage Inspector tool.
 *
 * Features:
 * - Fixed position in bottom-right corner
 * - Visual feedback for active/inactive states
 * - Full keyboard accessibility (Space/Enter)
 * - WCAG 2.1 AA compliant
 * - Uses Umbraco UI design tokens
 * - Controlled component that syncs with parent state
 *
 * @param props - Component props
 * @returns The floating action button component
 */
function InspectorEntryPoint({ onToggle, isActive: controlledIsActive }: InspectorEntryPointProps) {
  const [internalIsActive, setInternalIsActive] = useState(controlledIsActive ?? false);

  // Sync internal state with controlled prop when it changes
  useEffect(() => {
    if (controlledIsActive !== undefined) {
      setInternalIsActive(controlledIsActive);
    }
  }, [controlledIsActive]);

  const isActive = controlledIsActive ?? internalIsActive;

  /**
   * Handles toggle action for inspection mode.
   * Updates internal state and notifies parent via callback.
   */
  const handleToggle = () => {
    const newState = !isActive;
    if (controlledIsActive === undefined) {
      setInternalIsActive(newState);
    }
    onToggle(newState);
  };

  /**
   * Handles keyboard events for accessibility.
   * Triggers toggle on Space or Enter key press.
   */
  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      handleToggle();
    }
  };

  return (
    <button
      className={`inspector-entry-point ${isActive ? 'active' : ''}`}
      onClick={handleToggle}
      onKeyDown={handleKeyDown}
      aria-label="Toggle inspection mode"
      aria-pressed={isActive}
      type="button"
    >
      {/* Inspector icon - using simple SVG for now, will integrate Umbraco icons */}
      <svg
        className="inspector-icon"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="2" />
        <path d="M15 15L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </button>
  );
}

export default InspectorEntryPoint;
