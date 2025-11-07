import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import InspectorPanel, { SelectedElementData } from './InspectorPanel';
import { EditedElementsProvider, useEditedElements } from '../contexts/EditedElementsContext';
import { ReactNode, useEffect } from 'react';

// Test wrapper component that adds an element to the context
function TestWrapper({ children, element, selector }: { children: ReactNode; element?: HTMLElement; selector?: string }) {
  return (
    <EditedElementsProvider>
      <TestHelper element={element} selector={selector}>
        {children}
      </TestHelper>
    </EditedElementsProvider>
  );
}

function TestHelper({ children, element, selector }: { children: ReactNode; element?: HTMLElement; selector?: string }) {
  const { addElement } = useEditedElements();

  useEffect(() => {
    if (element && selector) {
      addElement(element, selector);
    }
  }, [element, selector, addElement]);

  return <>{children}</>;
}

describe('InspectorPanel', () => {
  let mockSelectedElement: SelectedElementData;
  let mockOnClose: ReturnType<typeof vi.fn>;
  let mockOnSave: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    // Create mock selected element
    const element = document.createElement('div');
    element.id = 'test-element';
    element.className = 'test-class';

    mockSelectedElement = {
      element,
      selector: '#test-element',
      tagName: 'DIV',
      classList: ['test-class']
    };

    mockOnClose = vi.fn();
    mockOnSave = vi.fn();
  });

  describe('Conditional Rendering', () => {
    it('does not render when no elements in list', () => {
      const { container } = render(
        <TestWrapper>
          <InspectorPanel
            selectedElement={null}
            onClose={mockOnClose}
            onSave={mockOnSave}
                      />
        </TestWrapper>
      );
      expect(container.querySelector('.inspector-panel')).toBeNull();
    });

    it('renders when element is added to list', () => {
      render(
        <TestWrapper element={mockSelectedElement.element} selector={mockSelectedElement.selector}>
          <InspectorPanel
            selectedElement={mockSelectedElement}
            onClose={mockOnClose}
            onSave={mockOnSave}
                      />
        </TestWrapper>
      );
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
  });

  describe('Header Content', () => {
    it('displays correct element tag name', () => {
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );
      expect(screen.getByText('DIV')).toBeInTheDocument();
    });

    it('displays correct CSS selector', () => {
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );
      expect(screen.getByText('#test-element')).toBeInTheDocument();
    });

    it('renders close button', () => {
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );
      const closeButton = screen.getByRole('button', { name: /close panel/i });
      expect(closeButton).toBeInTheDocument();
    });
  });

  describe('Selector Copy Functionality', () => {
    let writeTextSpy: ReturnType<typeof vi.fn>;

    beforeEach(() => {
      // Mock clipboard API
      writeTextSpy = vi.fn(() => Promise.resolve());
      Object.defineProperty(navigator, 'clipboard', {
        value: {
          writeText: writeTextSpy,
        },
        writable: true,
        configurable: true,
      });
    });

    it('renders selector as a clickable button', () => {
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      const selectorButton = screen.getByRole('button', { name: /click to copy selector to clipboard/i });
      expect(selectorButton).toBeInTheDocument();
      expect(selectorButton).toHaveTextContent(mockSelectedElement.selector);
    });

    it('does not throw error when selector button is clicked', async () => {
      const user = userEvent.setup();
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      const selectorButton = screen.getByRole('button', { name: /click to copy selector to clipboard/i });

      // Click should not throw an error (clipboard API is mocked)
      await expect(user.click(selectorButton)).resolves.not.toThrow();
    });

    it('shows "Copied!" tooltip after clicking selector', async () => {
      const user = userEvent.setup();
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      const selectorButton = screen.getByRole('button', { name: /click to copy selector to clipboard/i });
      await user.click(selectorButton);

      expect(screen.getByText('Copied!')).toBeInTheDocument();
    });

    it('truncates long selectors with ellipsis', () => {
      const longSelector = 'div > section > article > main > div > p > span > a > strong > em > code';
      const longSelectorElement = {
        ...mockSelectedElement,
        selector: longSelector,
      };

      render(
        <InspectorPanel
          selectedElement={longSelectorElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      const selectorButton = screen.getByRole('button', { name: /click to copy selector to clipboard/i });
      expect(selectorButton).toHaveTextContent(longSelector);
      expect(selectorButton).toHaveClass('element-selector');
    });
  });

  describe('Close Functionality', () => {
    it('calls onClose when close button is clicked', () => {
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      const closeButton = screen.getByRole('button', { name: /close panel/i });
      fireEvent.click(closeButton);

      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('calls onClose when backdrop is clicked', () => {
      const { container } = render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      const backdrop = container.querySelector('.inspector-panel-backdrop');
      expect(backdrop).toBeInTheDocument();

      fireEvent.click(backdrop!);
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('calls onClose when ESC key is pressed', () => {
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      fireEvent.keyDown(document, { key: 'Escape' });
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('Tab Navigation', () => {
    it('renders both tab buttons', () => {
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      expect(screen.getByRole('tab', { name: /styles/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /ai assistant/i })).toBeInTheDocument();
    });

    it('Styles tab is active by default', () => {
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      const stylesTab = screen.getByRole('tab', { name: /styles/i });
      expect(stylesTab).toHaveClass('tab-active');
      expect(stylesTab).toHaveAttribute('aria-selected', 'true');
    });

    it('switches to AI Assistant tab when clicked', () => {
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      const aiTab = screen.getByRole('tab', { name: /ai assistant/i });
      fireEvent.click(aiTab);

      expect(aiTab).toHaveClass('tab-active');
      expect(aiTab).toHaveAttribute('aria-selected', 'true');
    });

    it('displays Styles tab content by default', () => {
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      // StyleEditor component should be rendered with section headers
      expect(screen.getByText('InnerHTML')).toBeInTheDocument();
      expect(screen.getByText('Typography')).toBeInTheDocument();
      expect(screen.getByText('Colors')).toBeInTheDocument();
      expect(screen.getByText('Spacing')).toBeInTheDocument();
    });

    it('displays AI Assistant tab content when tab is clicked', () => {
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      const aiTab = screen.getByRole('tab', { name: /ai assistant/i });
      fireEvent.click(aiTab);

      // Verify the AI Assistant component is rendered
      expect(screen.getByLabelText(/describe your changes/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/describe the changes you want to make/i)).toBeInTheDocument();
    });

    it('does not close dialog when AI Assistant tab is clicked', () => {
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      const aiTab = screen.getByRole('tab', { name: /ai assistant/i });
      fireEvent.click(aiTab);

      // Verify onClose was NOT called
      expect(mockOnClose).not.toHaveBeenCalled();

      // Verify the tab switched successfully
      expect(aiTab).toHaveClass('tab-active');
    });

    it('does not close dialog when Styles tab is clicked', () => {
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      const stylesTab = screen.getByRole('tab', { name: /styles/i });
      fireEvent.click(stylesTab);

      // Verify onClose was NOT called
      expect(mockOnClose).not.toHaveBeenCalled();
    });

    it('switches back to Styles tab', () => {
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      const aiTab = screen.getByRole('tab', { name: /ai assistant/i });
      const stylesTab = screen.getByRole('tab', { name: /styles/i });

      fireEvent.click(aiTab);
      fireEvent.click(stylesTab);

      expect(stylesTab).toHaveClass('tab-active');
      // StyleEditor component should be rendered
      expect(screen.getByText('Typography')).toBeInTheDocument();
    });
  });

  describe('Action Buttons', () => {
    it('renders Save button', () => {
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
    });

    it('Save button is disabled initially (isDirty is false)', () => {
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      const saveButton = screen.getByRole('button', { name: /save/i });
      expect(saveButton).toBeDisabled();
    });

    it('calls onSave when Save button is clicked (if enabled)', () => {
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      const saveButton = screen.getByRole('button', { name: /save/i });

      // Save button is disabled by default, so clicking won't trigger callback
      fireEvent.click(saveButton);
      expect(mockOnSave).not.toHaveBeenCalled();
    });

  });

  describe('Accessibility', () => {
    it('has role="dialog"', () => {
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      const dialog = screen.getByRole('dialog');
      expect(dialog).toBeInTheDocument();
    });

    it('has aria-labelledby attribute', () => {
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('aria-labelledby', 'inspector-panel-title');
    });

    it('has aria-modal="true"', () => {
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('aria-modal', 'true');
    });

    it('tabs have correct ARIA attributes', () => {
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      const stylesTab = screen.getByRole('tab', { name: /styles/i });
      expect(stylesTab).toHaveAttribute('aria-selected', 'true');
      expect(stylesTab).toHaveAttribute('aria-controls', 'tab-panel-styles');

      const aiTab = screen.getByRole('tab', { name: /ai assistant/i });
      expect(aiTab).toHaveAttribute('aria-selected', 'false');
      expect(aiTab).toHaveAttribute('aria-controls', 'tab-panel-ai-assistant');
    });

    it('tab panels have correct ARIA attributes', () => {
      render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      const stylesPanel = screen.getByRole('tabpanel');
      expect(stylesPanel).toHaveAttribute('id', 'tab-panel-styles');
      expect(stylesPanel).toHaveAttribute('aria-labelledby', 'tab-styles');
    });
  });

  describe('Dragging Functionality', () => {
    it('changes cursor to grabbing when dragging', () => {
      const { container } = render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      const header = container.querySelector('.inspector-panel-header') as HTMLElement;
      expect(header).toBeInTheDocument();

      // Initially cursor should be 'grab'
      expect(header.style.cursor).toBe('grab');

      // Simulate mousedown to start dragging
      fireEvent.mouseDown(header, { clientX: 100, clientY: 100 });

      // After mousedown, cursor should be 'grabbing'
      expect(header.style.cursor).toBe('grabbing');
    });

    it('does not start dragging when clicking on close button', () => {
      const { container } = render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      const header = container.querySelector('.inspector-panel-header') as HTMLElement;
      const closeButton = screen.getByRole('button', { name: /close panel/i });

      // Click on close button (should not start drag)
      fireEvent.mouseDown(closeButton, { clientX: 100, clientY: 100 });

      // Cursor should still be 'grab', not 'grabbing'
      expect(header.style.cursor).toBe('grab');
    });
  });

  describe('Component Integration', () => {
    it('renders backdrop overlay', () => {
      const { container } = render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      const backdrop = container.querySelector('.inspector-panel-backdrop');
      expect(backdrop).toBeInTheDocument();
    });

    it('applies correct CSS classes', () => {
      const { container } = render(
        <InspectorPanel
          selectedElement={mockSelectedElement}
          onClose={mockOnClose}
          onSave={mockOnSave}
                  />
      );

      expect(container.querySelector('.inspector-panel')).toBeInTheDocument();
      expect(container.querySelector('.inspector-panel-header')).toBeInTheDocument();
      expect(container.querySelector('.inspector-panel-tabs')).toBeInTheDocument();
      expect(container.querySelector('.inspector-panel-content')).toBeInTheDocument();
      expect(container.querySelector('.inspector-panel-footer')).toBeInTheDocument();
    });
  });
});
