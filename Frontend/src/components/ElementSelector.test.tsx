import { render, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import ElementSelector from './ElementSelector';

describe('ElementSelector', () => {
  let mockCallback: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockCallback = vi.fn();

    // Setup: Create test elements in document body
    document.body.innerHTML = `
      <div id="test-container">
        <div id="test-element" class="test-class highlight-target">Test Content</div>
        <button class="btn primary">Click Me</button>
        <section class="content">
          <p>First paragraph</p>
          <p>Second paragraph</p>
        </section>
        <div class="umbraco-engage-inspector">
          <button>Inspector Button</button>
        </div>
      </div>
    `;
  });

  afterEach(() => {
    // Let React Testing Library cleanup first (unmounts portals)
    cleanup();

    // Then clear the test container
    const testContainer = document.getElementById('test-container');
    if (testContainer) {
      testContainer.remove();
    }
  });

  describe('Conditional Activation', () => {
    it('does not activate when isActive is false', () => {
      render(<ElementSelector isActive={false} onElementSelected={mockCallback} />);

      const element = document.getElementById('test-element');
      fireEvent.mouseOver(element!);
      fireEvent.click(element!);

      expect(mockCallback).not.toHaveBeenCalled();
    });

    it('activates when isActive is true', () => {
      render(<ElementSelector isActive={true} onElementSelected={mockCallback} />);

      const element = document.getElementById('test-element');
      fireEvent.click(element!);

      expect(mockCallback).toHaveBeenCalled();
    });

    it('does not attach event listeners when isActive is false', () => {
      const { rerender } = render(
        <ElementSelector isActive={false} onElementSelected={mockCallback} />
      );

      const element = document.getElementById('test-element');
      fireEvent.click(element!);
      expect(mockCallback).not.toHaveBeenCalled();

      // Activate the component
      rerender(<ElementSelector isActive={true} onElementSelected={mockCallback} />);

      fireEvent.click(element!);
      expect(mockCallback).toHaveBeenCalledTimes(1);
    });
  });

  describe('Hover Detection and Highlighting', () => {
    it('renders highlight overlay component', () => {
      render(
        <ElementSelector isActive={true} onElementSelected={mockCallback} />
      );

      // Highlight is rendered via portal to document.body
      const highlight = document.querySelector('[data-inspector-highlight]');
      expect(highlight).toBeInTheDocument();
    });

    it('shows highlight on mouseover when active', () => {
      render(
        <ElementSelector isActive={true} onElementSelected={mockCallback} />
      );

      const element = document.getElementById('test-element') as HTMLElement;
      fireEvent.mouseOver(element);

      // Highlight is rendered via portal to document.body
      const highlight = document.querySelector(
        '[data-inspector-highlight]'
      ) as HTMLElement;
      expect(highlight.style.display).not.toBe('none');
      expect(highlight.style.border).toContain('var(--umb-color-focus');
      expect(highlight.style.zIndex).toBe('9999');
    });

    it('hides highlight on mouseout', () => {
      render(
        <ElementSelector isActive={true} onElementSelected={mockCallback} />
      );

      const element = document.getElementById('test-element') as HTMLElement;
      fireEvent.mouseOver(element);

      // Highlight is rendered via portal to document.body
      const highlight = document.querySelector(
        '[data-inspector-highlight]'
      ) as HTMLElement;
      expect(highlight.style.display).not.toBe('none');

      fireEvent.mouseOut(element);
      expect(highlight.style.display).toBe('none');
    });

    it('positions highlight overlay correctly based on element bounds', () => {
      render(
        <ElementSelector isActive={true} onElementSelected={mockCallback} />
      );

      const element = document.getElementById('test-element') as HTMLElement;

      // Mock getBoundingClientRect
      const mockRect = {
        top: 100,
        left: 50,
        width: 200,
        height: 150,
        bottom: 250,
        right: 250,
        x: 50,
        y: 100,
        toJSON: () => {}
      };
      vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(mockRect);

      fireEvent.mouseOver(element);

      // Highlight is rendered via portal to document.body
      const highlight = document.querySelector(
        '[data-inspector-highlight]'
      ) as HTMLElement;
      expect(highlight.style.width).toBe('200px');
      expect(highlight.style.height).toBe('150px');
      expect(highlight.style.position).toBe('absolute');
    });

    it('does not highlight inspector UI elements', () => {
      render(
        <ElementSelector isActive={true} onElementSelected={mockCallback} />
      );

      const inspectorElement = document.querySelector('.umbraco-engage-inspector button') as HTMLElement;
      fireEvent.mouseOver(inspectorElement);

      // Highlight is rendered via portal to document.body
      const highlight = document.querySelector(
        '[data-inspector-highlight]'
      ) as HTMLElement;
      expect(highlight.style.display).toBe('none');
    });
  });

  describe('Click Selection', () => {
    it('calls onElementSelected callback when element is clicked', () => {
      render(<ElementSelector isActive={true} onElementSelected={mockCallback} />);

      const element = document.getElementById('test-element') as HTMLElement;
      fireEvent.click(element);

      expect(mockCallback).toHaveBeenCalledTimes(1);
      expect(mockCallback).toHaveBeenCalledWith(
        element,
        expect.any(String)
      );
    });

    it('prevents default click behavior in inspection mode', () => {
      render(<ElementSelector isActive={true} onElementSelected={mockCallback} />);

      const element = document.getElementById('test-element') as HTMLElement;
      const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true });
      const preventDefaultSpy = vi.spyOn(clickEvent, 'preventDefault');

      element.dispatchEvent(clickEvent);

      expect(preventDefaultSpy).toHaveBeenCalled();
    });

    it('stops event propagation on click', () => {
      render(<ElementSelector isActive={true} onElementSelected={mockCallback} />);

      const element = document.getElementById('test-element') as HTMLElement;
      const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true });
      const stopPropagationSpy = vi.spyOn(clickEvent, 'stopPropagation');

      element.dispatchEvent(clickEvent);

      expect(stopPropagationSpy).toHaveBeenCalled();
    });

    it('does not select inspector UI elements', () => {
      render(<ElementSelector isActive={true} onElementSelected={mockCallback} />);

      const inspectorButton = document.querySelector('.umbraco-engage-inspector button') as HTMLElement;
      fireEvent.click(inspectorButton);

      expect(mockCallback).not.toHaveBeenCalled();
    });

    it('clears highlight after selection', () => {
      render(
        <ElementSelector isActive={true} onElementSelected={mockCallback} />
      );

      const element = document.getElementById('test-element') as HTMLElement;
      fireEvent.mouseOver(element);
      fireEvent.click(element);

      // Highlight is rendered via portal to document.body
      const highlight = document.querySelector(
        '[data-inspector-highlight]'
      ) as HTMLElement;
      expect(highlight.style.display).toBe('none');
    });
  });

  describe('CSS Selector Generation', () => {
    it('generates ID selector for element with unique ID', () => {
      render(<ElementSelector isActive={true} onElementSelected={mockCallback} />);

      const element = document.getElementById('test-element') as HTMLElement;
      fireEvent.click(element);

      const [, selector] = mockCallback.mock.calls[0];
      expect(selector).toBe('#test-element');
    });

    it('generates class selector for element with classes', () => {
      render(<ElementSelector isActive={true} onElementSelected={mockCallback} />);

      const button = document.querySelector('.btn.primary') as HTMLElement;
      button.removeAttribute('id'); // Remove ID to test class selector
      fireEvent.click(button);

      const [, selector] = mockCallback.mock.calls[0];
      // optimal-select may choose the most specific class or combination
      expect(selector).toContain('primary');
      // Verify the selector actually matches the element
      const matched = document.querySelector(selector);
      expect(matched).toBe(button);
    });

    it('generates nth-child or nth-of-type selector for elements without ID or unique classes', () => {
      render(<ElementSelector isActive={true} onElementSelected={mockCallback} />);

      const paragraphs = document.querySelectorAll('section.content p');
      const secondParagraph = paragraphs[1] as HTMLElement;
      fireEvent.click(secondParagraph);

      const [, selector] = mockCallback.mock.calls[0];
      // optimal-select may use nth-child or nth-of-type
      const hasNthSelector = selector.includes('nth-child') || selector.includes('nth-of-type');
      expect(hasNthSelector).toBe(true);
      // Verify the selector uniquely identifies the element
      const matched = document.querySelector(selector);
      expect(matched).toBe(secondParagraph);
    });

    it('validates generated selector uniquely identifies element', () => {
      render(<ElementSelector isActive={true} onElementSelected={mockCallback} />);

      const element = document.getElementById('test-element') as HTMLElement;
      fireEvent.click(element);

      const [clickedElement, selector] = mockCallback.mock.calls[0];
      const matchedElements = document.querySelectorAll(selector);

      expect(matchedElements.length).toBe(1);
      expect(matchedElements[0]).toBe(clickedElement);
    });
  });

  describe('Event Listener Cleanup', () => {
    it('removes event listeners when isActive becomes false', () => {
      const { rerender } = render(
        <ElementSelector isActive={true} onElementSelected={mockCallback} />
      );

      const element = document.getElementById('test-element') as HTMLElement;
      fireEvent.click(element);
      expect(mockCallback).toHaveBeenCalledTimes(1);

      // Deactivate
      rerender(<ElementSelector isActive={false} onElementSelected={mockCallback} />);

      fireEvent.click(element);
      // Should still be 1, not 2
      expect(mockCallback).toHaveBeenCalledTimes(1);
    });

    it('removes event listeners on component unmount', () => {
      const { unmount } = render(
        <ElementSelector isActive={true} onElementSelected={mockCallback} />
      );

      unmount();

      const element = document.getElementById('test-element') as HTMLElement;
      fireEvent.click(element);

      expect(mockCallback).not.toHaveBeenCalled();
    });

    it('clears highlight when component is deactivated', () => {
      const { rerender } = render(
        <ElementSelector isActive={true} onElementSelected={mockCallback} />
      );

      const element = document.getElementById('test-element') as HTMLElement;
      fireEvent.mouseOver(element);

      // Highlight is rendered via portal to document.body
      const highlight = document.querySelector(
        '[data-inspector-highlight]'
      ) as HTMLElement;
      expect(highlight.style.display).not.toBe('none');

      rerender(<ElementSelector isActive={false} onElementSelected={mockCallback} />);

      expect(highlight.style.display).toBe('none');
    });
  });

  describe('MutationObserver', () => {
    it('sets up MutationObserver when active', async () => {
      const observeSpy = vi.spyOn(MutationObserver.prototype, 'observe');

      render(<ElementSelector isActive={true} onElementSelected={mockCallback} />);

      await waitFor(() => {
        expect(observeSpy).toHaveBeenCalledWith(
          document.body,
          expect.objectContaining({
            childList: true,
            subtree: true
          })
        );
      });

      observeSpy.mockRestore();
    });

    it('disconnects MutationObserver when inactive', async () => {
      const disconnectSpy = vi.spyOn(MutationObserver.prototype, 'disconnect');

      const { rerender } = render(
        <ElementSelector isActive={true} onElementSelected={mockCallback} />
      );

      rerender(<ElementSelector isActive={false} onElementSelected={mockCallback} />);

      await waitFor(() => {
        expect(disconnectSpy).toHaveBeenCalled();
      });

      disconnectSpy.mockRestore();
    });

    it('disconnects MutationObserver on unmount', async () => {
      const disconnectSpy = vi.spyOn(MutationObserver.prototype, 'disconnect');

      const { unmount } = render(
        <ElementSelector isActive={true} onElementSelected={mockCallback} />
      );

      unmount();

      await waitFor(() => {
        expect(disconnectSpy).toHaveBeenCalled();
      });

      disconnectSpy.mockRestore();
    });
  });

  describe('Edge Cases', () => {
    it('handles elements with multiple classes correctly', () => {
      render(<ElementSelector isActive={true} onElementSelected={mockCallback} />);

      const element = document.getElementById('test-element') as HTMLElement;
      // Element has multiple classes: test-class, highlight-target
      fireEvent.click(element);

      const [, selector] = mockCallback.mock.calls[0];
      // Should use ID since it's unique
      expect(selector).toBe('#test-element');
    });

    it('handles nested element selection', () => {
      render(<ElementSelector isActive={true} onElementSelected={mockCallback} />);

      const container = document.getElementById('test-container') as HTMLElement;
      const nestedElement = document.getElementById('test-element') as HTMLElement;

      // Click nested element, not container
      fireEvent.click(nestedElement);

      const [clickedElement] = mockCallback.mock.calls[0];
      expect(clickedElement).toBe(nestedElement);
      expect(clickedElement).not.toBe(container);
    });
  });
});
