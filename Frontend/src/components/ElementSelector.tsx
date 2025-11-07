import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { select } from 'optimal-select';

/**
 * Props for the ElementSelector component
 */
export interface ElementSelectorProps {
  /** Whether the element selector is active (inspection mode is on) */
  isActive: boolean;
  /** Callback invoked when an element is selected */
  onElementSelected: (element: HTMLElement, selector: string) => void;
}

/**
 * ElementSelector Component
 *
 * Provides hover highlighting and click selection for page elements
 * when inspection mode is active. Uses MutationObserver to handle
 * dynamically loaded content.
 *
 * @component
 */
function ElementSelector({ isActive, onElementSelected }: ElementSelectorProps) {
  const [highlightStyle, setHighlightStyle] = useState<React.CSSProperties>({
    display: 'none'
  });

  // Use ref to always have current callback without re-attaching listeners
  const onElementSelectedRef = useRef(onElementSelected);

  useEffect(() => {
    onElementSelectedRef.current = onElementSelected;
  }, [onElementSelected]);

  useEffect(() => {
    if (!isActive) {
      // Clear highlight when deactivated
      setHighlightStyle({ display: 'none' });
      return;
    }

    // Event handler for mouseover - highlights hovered element
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;

      // Don't highlight inspector's own UI elements
      // Check for multiple class patterns used by inspector components
      if (target.closest('.umbraco-engage-inspector') ||
          target.closest('.engage-inspector') ||
          target.closest('.floating-save-button') ||
          target.closest('.inspector-panel') ||
          target.closest('.inspector-entry-point')) {
        setHighlightStyle({ display: 'none' });
        return;
      }

      const rect = target.getBoundingClientRect();

      setHighlightStyle({
        display: 'block',
        position: 'absolute',
        top: `${rect.top + window.scrollY}px`,
        left: `${rect.left + window.scrollX}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
        border: '2px solid var(--umb-color-focus, #3544b1)',
        pointerEvents: 'none',
        zIndex: 9999,
        boxSizing: 'border-box'
      });
    };

    // Event handler for mouseout - removes highlight
    const handleMouseOut = () => {
      setHighlightStyle({ display: 'none' });
    };

    // Event handler for click - selects element
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;

      // Don't select inspector's own UI elements
      // Check for multiple class patterns used by inspector components
      if (target.closest('.umbraco-engage-inspector') ||
          target.closest('.engage-inspector') ||
          target.closest('.floating-save-button') ||
          target.closest('.inspector-panel') ||
          target.closest('.inspector-entry-point')) {
        return;
      }

      // Prevent default behavior and stop propagation
      e.preventDefault();
      e.stopPropagation();

      // Generate CSS selector for the element using optimal-select
      const selector = select(target);

      // Call the parent callback using ref (always current version)
      onElementSelectedRef.current(target, selector);

      // Clear highlight after selection
      setHighlightStyle({ display: 'none' });
    };

    // Attach event listeners
    document.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('mouseout', handleMouseOut);
    document.addEventListener('click', handleClick, true); // Use capture phase

    // Cleanup function
    return () => {
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseout', handleMouseOut);
      document.removeEventListener('click', handleClick, true);
      setHighlightStyle({ display: 'none' });
    };
  }, [isActive]);

  // MutationObserver to handle dynamically loaded content
  useEffect(() => {
    if (!isActive) return;

    const observer = new MutationObserver(() => {
      // When DOM changes, event listeners are still attached to document
      // so no need to re-attach. This observer is here for future enhancements.
      // For now, it ensures we're aware of DOM changes.
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    return () => {
      observer.disconnect();
    };
  }, [isActive]);

  // Render highlight overlay using portal to document.body
  // This ensures the highlight can overlay ANY element on the page, not just within #root
  const highlightElement = (
    <div
      data-inspector-highlight
      style={highlightStyle}
      aria-hidden="true"
    />
  );

  // Use portal to render outside React root for proper page-wide highlighting
  return createPortal(highlightElement, document.body);
}


export default ElementSelector;
