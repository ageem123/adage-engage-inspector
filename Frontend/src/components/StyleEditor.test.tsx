import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StyleEditor from './StyleEditor';
import { SelectedElementData } from './InspectorPanel';

describe('StyleEditor', () => {
  let mockElement: HTMLElement;
  let mockSelectedElement: SelectedElementData;
  let mockOnChange: ReturnType<typeof vi.fn>;
  let mockOnDirty: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    // Create a mock element with styles
    mockElement = document.createElement('div');
    mockElement.style.fontSize = '16px';
    mockElement.style.fontWeight = '400';
    mockElement.style.textAlign = 'left';
    mockElement.style.color = 'rgb(0, 0, 0)';
    mockElement.style.backgroundColor = 'rgb(255, 255, 255)';
    mockElement.style.padding = '10px 20px 10px 20px';
    mockElement.style.margin = '5px 10px 5px 10px';
    mockElement.innerHTML = '<p>Test content</p>';
    document.body.appendChild(mockElement);

    mockSelectedElement = {
      element: mockElement,
      selector: '.test-element',
      tagName: 'div',
      classList: ['test-class'],
    };

    mockOnChange = vi.fn();
    mockOnDirty = vi.fn();
  });

  afterEach(() => {
    document.body.removeChild(mockElement);
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render all sections', () => {
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      expect(screen.getByText('InnerHTML')).toBeInTheDocument();
      expect(screen.getByText('Typography')).toBeInTheDocument();
      expect(screen.getByText('Colors')).toBeInTheDocument();
      expect(screen.getByText('Spacing')).toBeInTheDocument();
    });

    it('should render innerHTML and classes sections expanded by default', () => {
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      // Check that innerHTML and classes sections are visible
      expect(screen.getByLabelText('Element inner HTML content')).toBeInTheDocument();
      expect(screen.getByLabelText('CSS classes (space separated)')).toBeInTheDocument();

      // Check that other sections are collapsed (controls not visible)
      expect(screen.queryByLabelText('Font Size')).not.toBeInTheDocument();
      expect(screen.queryByLabelText('Text color picker')).not.toBeInTheDocument();
      expect(screen.queryByLabelText('Top', { selector: '#padding-top' })).not.toBeInTheDocument();
    });

    it('should initialize state from selected element', () => {
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      // Expand Typography section to check font properties
      const typographyHeader = screen.getByText('Typography');
      fireEvent.click(typographyHeader);

      const fontSizeInput = screen.getByLabelText('Font Size') as HTMLInputElement;
      expect(fontSizeInput.value).toBe('16');

      const fontWeightSelect = screen.getByLabelText('Font Weight') as HTMLSelectElement;
      expect(fontWeightSelect.value).toBe('400');

      // innerHTML section is expanded by default
      const innerHTMLTextarea = screen.getByLabelText('Element inner HTML content') as HTMLTextAreaElement;
      expect(innerHTMLTextarea.value).toBe('<p>Test content</p>');
    });
  });

  describe('Collapsible Sections', () => {
    it('should toggle section visibility when header is clicked', async () => {
      const user = userEvent.setup();
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const typographyHeader = screen.getByRole('button', { name: /Typography/i });

      // Initially collapsed
      expect(screen.queryByLabelText('Font Size')).not.toBeInTheDocument();

      // Click to expand
      await user.click(typographyHeader);
      expect(screen.getByLabelText('Font Size')).toBeInTheDocument();

      // Click to collapse
      await user.click(typographyHeader);
      expect(screen.queryByLabelText('Font Size')).not.toBeInTheDocument();
    });

    it('should have correct aria-expanded attribute', async () => {
      const user = userEvent.setup();
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const typographyHeader = screen.getByRole('button', { name: /Typography/i });

      // Initially collapsed
      expect(typographyHeader).toHaveAttribute('aria-expanded', 'false');

      await user.click(typographyHeader);
      expect(typographyHeader).toHaveAttribute('aria-expanded', 'true');
    });
  });

  describe('InnerHTML Section', () => {
    it('should update innerHTML when textarea changes', async () => {
      const user = userEvent.setup();
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const textarea = screen.getByLabelText('Element inner HTML content') as HTMLTextAreaElement;

      await user.clear(textarea);
      await user.type(textarea, '<h1>New content</h1>');

      expect(mockElement.innerHTML).toBe('<h1>New content</h1>');
      expect(mockOnDirty).toHaveBeenCalledWith(true);
    });
  });

  describe('Typography Section', () => {
    // Helper to expand Typography section before tests
    const expandTypographySection = () => {
      const typographyHeader = screen.getByRole('button', { name: /Typography/i });
      fireEvent.click(typographyHeader);
    };

    it('should update font size and trigger callbacks', async () => {
      const user = userEvent.setup();
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      expandTypographySection();

      const fontSizeInput = screen.getByLabelText('Font Size') as HTMLInputElement;

      await user.clear(fontSizeInput);
      await user.type(fontSizeInput, '24');

      await waitFor(() => {
        expect(mockElement.style.fontSize).toBe('24px');
      });
      expect(mockOnChange).toHaveBeenCalled();
      expect(mockOnDirty).toHaveBeenCalledWith(true);
    });

    it('should update font size unit', async () => {
      const user = userEvent.setup();
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      expandTypographySection();

      const unitSelect = screen.getByLabelText('Font size unit') as HTMLSelectElement;

      await user.selectOptions(unitSelect, 'rem');

      await waitFor(() => {
        expect(mockElement.style.fontSize).toBe('16rem');
      });
      expect(mockOnChange).toHaveBeenCalled();
    });

    it('should update font weight', async () => {
      const user = userEvent.setup();
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      expandTypographySection();

      const fontWeightSelect = screen.getByLabelText('Font Weight') as HTMLSelectElement;

      await user.selectOptions(fontWeightSelect, 'bold');

      expect(mockElement.style.fontWeight).toBe('bold');
      expect(mockOnChange).toHaveBeenCalled();
      expect(mockOnDirty).toHaveBeenCalledWith(true);
    });

    it('should update text alignment using button group', async () => {
      const user = userEvent.setup();
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      expandTypographySection();

      const centerButton = screen.getByRole('button', { name: 'Align center' });

      await user.click(centerButton);

      expect(mockElement.style.textAlign).toBe('center');
      expect(mockOnChange).toHaveBeenCalled();
      expect(mockOnDirty).toHaveBeenCalledWith(true);
    });

    it('should highlight active text align button', async () => {
      const user = userEvent.setup();
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      expandTypographySection();

      const centerButton = screen.getByRole('button', { name: 'Align center' });

      await user.click(centerButton);

      expect(centerButton).toHaveClass('active');
      expect(centerButton).toHaveAttribute('aria-pressed', 'true');
    });
  });

  describe('Colors Section', () => {
    // Helper to expand Colors section before tests
    const expandColorsSection = () => {
      const colorsHeader = screen.getByRole('button', { name: /Colors/i });
      fireEvent.click(colorsHeader);
    };

    it('should update text color from color picker', async () => {
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      expandColorsSection();

      const colorPicker = screen.getByLabelText('Text color picker') as HTMLInputElement;

      fireEvent.input(colorPicker, { target: { value: '#ff0000' } });

      expect(mockElement.style.color).toBe('rgb(255, 0, 0)');
      expect(mockOnChange).toHaveBeenCalled();
      expect(mockOnDirty).toHaveBeenCalledWith(true);
    });

    it('should update text color from hex input', async () => {
      const user = userEvent.setup();
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      expandColorsSection();

      const hexInput = screen.getByLabelText('Text color hex value') as HTMLInputElement;

      await user.clear(hexInput);
      await user.type(hexInput, '#00ff00');

      expect(mockElement.style.color).toBe('rgb(0, 255, 0)');
      expect(mockOnChange).toHaveBeenCalled();
      expect(mockOnDirty).toHaveBeenCalledWith(true);
    });

    it('should update background color', async () => {
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      expandColorsSection();

      const bgColorPicker = screen.getByLabelText('Background color picker') as HTMLInputElement;

      fireEvent.input(bgColorPicker, { target: { value: '#0000ff' } });

      expect(mockElement.style.backgroundColor).toBe('rgb(0, 0, 255)');
      expect(mockOnChange).toHaveBeenCalled();
      expect(mockOnDirty).toHaveBeenCalledWith(true);
    });
  });

  describe('Spacing Section', () => {
    // Helper to expand Spacing section before tests
    const expandSpacingSection = () => {
      const spacingHeader = screen.getByRole('button', { name: /Spacing/i });
      fireEvent.click(spacingHeader);
    };

    it('should update padding values', async () => {
      const user = userEvent.setup();
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      expandSpacingSection();

      const paddingTopInput = screen.getByLabelText('Top', { selector: '#padding-top' }) as HTMLInputElement;

      await user.clear(paddingTopInput);
      await user.type(paddingTopInput, '25');

      await waitFor(() => {
        expect(mockElement.style.padding).toContain('25px');
      });
      expect(mockOnChange).toHaveBeenCalled();
      expect(mockOnDirty).toHaveBeenCalledWith(true);
    });

    it('should update margin values', async () => {
      const user = userEvent.setup();
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      expandSpacingSection();

      const marginRightInput = screen.getByLabelText('Right', { selector: '#margin-right' }) as HTMLInputElement;

      await user.clear(marginRightInput);
      await user.type(marginRightInput, '15');

      await waitFor(() => {
        expect(mockElement.style.margin).toContain('15px');
      });
      expect(mockOnChange).toHaveBeenCalled();
      expect(mockOnDirty).toHaveBeenCalledWith(true);
    });

    it('should handle all four padding sides independently', async () => {
      const user = userEvent.setup();
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      expandSpacingSection();

      const topInput = screen.getByLabelText('Top', { selector: '#padding-top' }) as HTMLInputElement;
      const rightInput = screen.getByLabelText('Right', { selector: '#padding-right' }) as HTMLInputElement;
      const bottomInput = screen.getByLabelText('Bottom', { selector: '#padding-bottom' }) as HTMLInputElement;
      const leftInput = screen.getByLabelText('Left', { selector: '#padding-left' }) as HTMLInputElement;

      await user.clear(topInput);
      await user.type(topInput, '5');
      await user.clear(rightInput);
      await user.type(rightInput, '10');
      await user.clear(bottomInput);
      await user.type(bottomInput, '15');
      await user.clear(leftInput);
      await user.type(leftInput, '20');

      await waitFor(() => {
        expect(mockElement.style.padding).toBe('5px 10px 15px 20px');
      });
    });
  });

  describe('CSS Generation', () => {
    it('should generate valid CSS object with all properties', async () => {
      const user = userEvent.setup();
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      // Expand Typography section
      const typographyHeader = screen.getByRole('button', { name: /Typography/i });
      fireEvent.click(typographyHeader);

      // Make multiple changes
      const fontSizeInput = screen.getByLabelText('Font Size') as HTMLInputElement;
      await user.clear(fontSizeInput);
      await user.type(fontSizeInput, '20');

      // Expand Colors section
      const colorsHeader = screen.getByRole('button', { name: /Colors/i });
      fireEvent.click(colorsHeader);

      const colorPicker = screen.getByLabelText('Text color picker') as HTMLInputElement;
      fireEvent.input(colorPicker, { target: { value: '#ff0000' } });

      await waitFor(() => {
        const lastCall = mockOnChange.mock.calls[mockOnChange.mock.calls.length - 1];
        const cssObject = lastCall[0];

        expect(cssObject).toHaveProperty('fontSize');
        expect(cssObject).toHaveProperty('color');
      });
    });

    it('should only include properties that have been set', async () => {
      const user = userEvent.setup();
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      // Change just the font size
      const fontSizeInput = screen.getByLabelText('Font Size') as HTMLInputElement;
      await user.clear(fontSizeInput);
      await user.type(fontSizeInput, '24');

      // Verify onChange was called
      await waitFor(() => {
        expect(mockOnChange).toHaveBeenCalled();
      });

      // The generated CSS object should have fontSize
      const lastCall = mockOnChange.mock.calls[mockOnChange.mock.calls.length - 1];
      const cssObject = lastCall[0];
      expect(cssObject).toHaveProperty('fontSize');
    });
  });

  describe('Accessibility', () => {
    it('should have proper labels for all inputs', () => {
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      expect(screen.getByLabelText('Element inner HTML content')).toBeInTheDocument();
      expect(screen.getByLabelText('Font Size')).toBeInTheDocument();
      expect(screen.getByLabelText('Font Weight')).toBeInTheDocument();
      expect(screen.getByLabelText('Text color picker')).toBeInTheDocument();
      expect(screen.getByLabelText('Background color picker')).toBeInTheDocument();
      expect(screen.getByLabelText('Top', { selector: '#padding-top' })).toBeInTheDocument();
      expect(screen.getByLabelText('Top', { selector: '#margin-top' })).toBeInTheDocument();
    });

    it('should have aria-expanded on collapsible sections', () => {
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const typographyHeader = screen.getByRole('button', { name: /Typography/i });
      expect(typographyHeader).toHaveAttribute('aria-expanded');
    });

    it('should have aria-label for icon-only buttons', () => {
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      expect(screen.getByLabelText('Align left')).toBeInTheDocument();
      expect(screen.getByLabelText('Align center')).toBeInTheDocument();
      expect(screen.getByLabelText('Align right')).toBeInTheDocument();
      expect(screen.getByLabelText('Justify')).toBeInTheDocument();
    });

    it('should have aria-pressed for toggle buttons', () => {
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const leftButton = screen.getByLabelText('Align left');
      expect(leftButton).toHaveAttribute('aria-pressed');
    });

    it('should support keyboard navigation', async () => {
      const user = userEvent.setup();
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      // Tab through controls
      await user.tab();
      expect(document.activeElement).toBeTruthy();

      // Should be able to navigate through all interactive elements
      const initialElement = document.activeElement;
      await user.tab();
      expect(document.activeElement).not.toBe(initialElement);
    });

    it('should handle keyboard activation of buttons', async () => {
      const user = userEvent.setup();
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const centerButton = screen.getByLabelText('Align center');
      centerButton.focus();

      await user.keyboard('{Enter}');

      expect(mockElement.style.textAlign).toBe('center');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty font size input', async () => {
      const user = userEvent.setup();
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const fontSizeInput = screen.getByLabelText('Font Size') as HTMLInputElement;

      await user.clear(fontSizeInput);

      // Should not throw error
      expect(fontSizeInput.value).toBe('');
    });

    it('should handle empty color values', async () => {
      const user = userEvent.setup();
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const hexInput = screen.getByLabelText('Text color hex value') as HTMLInputElement;

      await user.clear(hexInput);

      // Should not throw error
      expect(hexInput.value).toBe('');
    });

    it('should handle negative spacing values gracefully', async () => {
      const user = userEvent.setup();
      render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const paddingInput = screen.getByLabelText('Top', { selector: '#padding-top' }) as HTMLInputElement;

      // Input has min="0" but user might try to type negative
      await user.clear(paddingInput);
      await user.type(paddingInput, '-10');

      // Component should handle this without crashing
      expect(paddingInput).toBeInTheDocument();
    });

    it('should update when selectedElement changes', () => {
      const { rerender } = render(
        <StyleEditor
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      // Create new element with different styles
      const newElement = document.createElement('div');
      newElement.style.fontSize = '24px';
      newElement.innerHTML = '<span>Different content</span>';
      document.body.appendChild(newElement);

      const newSelectedElement = {
        element: newElement,
        selector: '.new-element',
        tagName: 'div',
        classList: [],
      };

      rerender(
        <StyleEditor
          selectedElement={newSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const fontSizeInput = screen.getByLabelText('Font Size') as HTMLInputElement;
      expect(fontSizeInput.value).toBe('24');

      const innerHTMLTextarea = screen.getByLabelText('Element inner HTML content') as HTMLTextAreaElement;
      expect(innerHTMLTextarea.value).toBe('<span>Different content</span>');

      document.body.removeChild(newElement);
    });
  });
});
