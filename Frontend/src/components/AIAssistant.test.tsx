import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AIAssistant from './AIAssistant';
import { apiClient } from '../services/apiClient';

// Mock the API client
vi.mock('../services/apiClient', () => ({
  apiClient: {
    generateCode: vi.fn(),
  },
}));

describe('AIAssistant Component', () => {
  const mockSelectedElement = {
    element: document.createElement('div'),
    selector: '.test-element',
    tagName: 'DIV',
    classList: ['test-class'],
  };

  const mockOnChange = vi.fn();
  const mockOnDirty = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Component Rendering', () => {
    it('should render with prompt textarea', () => {
      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      expect(screen.getByLabelText(/describe your changes/i)).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/describe the changes you want to make/i)).toBeInTheDocument();
    });

    it('should render Generate Code button', () => {
      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      expect(screen.getByRole('button', { name: /Generate Code from prompt/i })).toBeInTheDocument();
    });

    it('should display placeholder text in textarea', () => {
      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const textarea = screen.getByPlaceholderText(/describe the changes you want to make/i);
      expect(textarea).toHaveAttribute(
        'placeholder',
        'Describe the changes you want to make. Example: Make this button larger and change the text color to blue'
      );
    });

    it('should not initially show code blocks', () => {
      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      expect(screen.queryByText(/generated css/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/generated javascript/i)).not.toBeInTheDocument();
    });
  });

  describe('User Input', () => {
    it('should update prompt state when typing in textarea', async () => {
      const user = userEvent.setup();

      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const textarea = screen.getByLabelText(/describe your changes/i);
      await user.type(textarea, 'Make it blue');

      expect(textarea).toHaveValue('Make it blue');
    });

    it('should disable Generate button when prompt is empty', () => {
      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const generateBtn = screen.getByRole('button', { name: /Generate Code from prompt/i });
      expect(generateBtn).toBeDisabled();
    });

    it('should enable Generate button when prompt has text', async () => {
      const user = userEvent.setup();

      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const textarea = screen.getByLabelText(/describe your changes/i);
      const generateBtn = screen.getByRole('button', { name: /Generate Code from prompt/i });

      await user.type(textarea, 'Make it blue');

      expect(generateBtn).not.toBeDisabled();
    });

    it('should display character count', async () => {
      const user = userEvent.setup();

      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const textarea = screen.getByLabelText(/describe your changes/i);

      expect(screen.getByText('0 characters')).toBeInTheDocument();

      await user.type(textarea, 'Test');

      expect(screen.getByText('4 characters')).toBeInTheDocument();
    });
  });

  describe('API Integration', () => {
    it('should call API with correct payload when Generate is clicked', async () => {
      const user = userEvent.setup();
      const mockGenerateCode = vi.mocked(apiClient.generateCode);
      mockGenerateCode.mockResolvedValue({ css: '.test { color: blue; }', javascript: '' });

      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const textarea = screen.getByLabelText(/describe your changes/i);
      const generateBtn = screen.getByRole('button', { name: /Generate Code from prompt/i });

      await user.type(textarea, 'Make it blue');
      await user.click(generateBtn);

      await waitFor(() => {
        expect(mockGenerateCode).toHaveBeenCalledWith('Make it blue', '.test-element', expect.any(String));
      });
    });

    it('should display loading state during API call', async () => {
      const user = userEvent.setup();
      const mockGenerateCode = vi.mocked(apiClient.generateCode);
      mockGenerateCode.mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve({ css: '', javascript: '' }), 100))
      );

      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const textarea = screen.getByLabelText(/describe your changes/i);
      const generateBtn = screen.getByRole('button', { name: /Generate Code from prompt/i });

      await user.type(textarea, 'Test');
      await user.click(generateBtn);

      expect(screen.getByText(/generating code/i)).toBeInTheDocument();
      expect(screen.getByRole('status')).toBeInTheDocument();
    });

    it('should disable Generate button during loading', async () => {
      const user = userEvent.setup();
      const mockGenerateCode = vi.mocked(apiClient.generateCode);
      mockGenerateCode.mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve({ css: '', javascript: '' }), 100))
      );

      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const textarea = screen.getByLabelText(/describe your changes/i);
      const generateBtn = screen.getByRole('button', { name: /Generate Code from prompt/i });

      await user.type(textarea, 'Test');
      await user.click(generateBtn);

      expect(generateBtn).toBeDisabled();
    });
  });

  describe('Successful Generation', () => {
    it('should display CSS code block after successful generation', async () => {
      const user = userEvent.setup();
      const mockGenerateCode = vi.mocked(apiClient.generateCode);
      mockGenerateCode.mockResolvedValue({
        css: '.test { color: blue; }',
        javascript: '',
      });

      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const textarea = screen.getByLabelText(/describe your changes/i);
      const generateBtn = screen.getByRole('button', { name: /Generate Code from prompt/i });

      await user.type(textarea, 'Make it blue');
      await user.click(generateBtn);

      await waitFor(() => {
        expect(screen.getByText(/generated css/i)).toBeInTheDocument();
        expect(screen.getByText('.test { color: blue; }')).toBeInTheDocument();
      });
    });

    it('should display JavaScript code block when JavaScript is generated', async () => {
      const user = userEvent.setup();
      const mockGenerateCode = vi.mocked(apiClient.generateCode);
      mockGenerateCode.mockResolvedValue({
        css: '',
        javascript: 'element.classList.add("active");',
      });

      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const textarea = screen.getByLabelText(/describe your changes/i);
      const generateBtn = screen.getByRole('button', { name: /Generate Code from prompt/i });

      await user.type(textarea, 'Add active class');
      await user.click(generateBtn);

      await waitFor(() => {
        expect(screen.getByText(/generated javascript/i)).toBeInTheDocument();
        expect(screen.getByText('element.classList.add("active");')).toBeInTheDocument();
      });
    });

    // STORY 6.1: Code is now automatically applied, no Apply Changes button
    it('should automatically call onChange after successful generation', async () => {
      const user = userEvent.setup();
      const mockGenerateCode = vi.mocked(apiClient.generateCode);
      mockGenerateCode.mockResolvedValue({
        css: '.test { color: blue; }',
        javascript: 'console.log("test");',
      });

      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const textarea = screen.getByLabelText(/describe your changes/i);
      const generateBtn = screen.getByRole('button', { name: /Generate Code from prompt/i });

      await user.type(textarea, 'Make it blue');
      await user.click(generateBtn);

      await waitFor(() => {
        expect(mockOnChange).toHaveBeenCalledWith('.test { color: blue; }', 'console.log("test");');
        expect(mockOnDirty).toHaveBeenCalledWith(true);
      });
    });

    it('should re-enable Generate button after successful generation', async () => {
      const user = userEvent.setup();
      const mockGenerateCode = vi.mocked(apiClient.generateCode);
      mockGenerateCode.mockResolvedValue({
        css: '.test { color: blue; }',
        javascript: '',
      });

      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const textarea = screen.getByLabelText(/describe your changes/i);
      const generateBtn = screen.getByRole('button', { name: /Generate Code from prompt/i });

      await user.type(textarea, 'Make it blue');
      await user.click(generateBtn);

      await waitFor(() => {
        expect(generateBtn).not.toBeDisabled();
      });
    });
  });

  describe('Error Handling', () => {
    it('should display error message when API call fails', async () => {
      const user = userEvent.setup();
      const mockGenerateCode = vi.mocked(apiClient.generateCode);
      mockGenerateCode.mockRejectedValue(new Error('Network error'));

      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const textarea = screen.getByLabelText(/describe your changes/i);
      const generateBtn = screen.getByRole('button', { name: /Generate Code from prompt/i });

      await user.type(textarea, 'Test');
      await user.click(generateBtn);

      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument();
        expect(screen.getByText(/network error/i)).toBeInTheDocument();
      });
    });

    // STORY 6.1: Verify error does NOT call onChange or onDirty (AC6)
    it('should NOT call onChange or onDirty when API call fails', async () => {
      const user = userEvent.setup();
      const mockGenerateCode = vi.mocked(apiClient.generateCode);
      mockGenerateCode.mockRejectedValue(new Error('Network error'));

      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const textarea = screen.getByLabelText(/describe your changes/i);
      const generateBtn = screen.getByRole('button', { name: /Generate Code from prompt/i });

      await user.type(textarea, 'Test');
      await user.click(generateBtn);

      await waitFor(() => {
        expect(screen.getByRole('alert')).toBeInTheDocument();
      });

      expect(mockOnChange).not.toHaveBeenCalled();
      expect(mockOnDirty).not.toHaveBeenCalled();
    });

    it('should allow dismissing error messages', async () => {
      const user = userEvent.setup();
      const mockGenerateCode = vi.mocked(apiClient.generateCode);
      mockGenerateCode.mockRejectedValue(new Error('Test error'));

      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const textarea = screen.getByLabelText(/describe your changes/i);
      const generateBtn = screen.getByRole('button', { name: /Generate Code from prompt/i });

      await user.type(textarea, 'Test');
      await user.click(generateBtn);

      await waitFor(() => {
        expect(screen.getByText(/test error/i)).toBeInTheDocument();
      });

      const dismissBtn = screen.getByRole('button', { name: /dismiss error message/i });
      await user.click(dismissBtn);

      expect(screen.queryByText(/test error/i)).not.toBeInTheDocument();
    });

    it('should clear previous errors when starting new generation', async () => {
      const user = userEvent.setup();
      const mockGenerateCode = vi.mocked(apiClient.generateCode);
      mockGenerateCode.mockRejectedValueOnce(new Error('First error'));
      mockGenerateCode.mockResolvedValueOnce({ css: '.test {}', javascript: '' });

      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const textarea = screen.getByLabelText(/describe your changes/i);
      const generateBtn = screen.getByRole('button', { name: /Generate Code from prompt/i });

      await user.type(textarea, 'Test');
      await user.click(generateBtn);

      await waitFor(() => {
        expect(screen.getByText(/first error/i)).toBeInTheDocument();
      });

      await user.click(generateBtn);

      await waitFor(() => {
        expect(screen.queryByText(/first error/i)).not.toBeInTheDocument();
      });
    });
  });

  // STORY 6.1: Removed "Apply Changes" test section - code is now automatically applied

  describe('Accessibility', () => {
    it('should have proper label for textarea', () => {
      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const textarea = screen.getByLabelText(/describe your changes/i);
      expect(textarea).toHaveAttribute('aria-label', 'Natural language prompt for AI code generation');
    });

    it('should have aria-label for Generate button', () => {
      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const generateBtn = screen.getByRole('button', { name: /Generate Code from prompt/i });
      expect(generateBtn).toHaveAttribute('aria-label', 'Generate Code from prompt');
    });

    it('should have aria-live region for loading state', async () => {
      const user = userEvent.setup();
      const mockGenerateCode = vi.mocked(apiClient.generateCode);
      mockGenerateCode.mockImplementation(
        () => new Promise((resolve) => setTimeout(() => resolve({ css: '', javascript: '' }), 100))
      );

      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const textarea = screen.getByLabelText(/describe your changes/i);
      const generateBtn = screen.getByRole('button', { name: /Generate Code from prompt/i });

      await user.type(textarea, 'Test');
      await user.click(generateBtn);

      const loadingState = screen.getByRole('status');
      expect(loadingState).toHaveAttribute('aria-live', 'polite');
      expect(loadingState).toHaveAttribute('aria-busy', 'true');
    });

    it('should have aria-live region for error messages', async () => {
      const user = userEvent.setup();
      const mockGenerateCode = vi.mocked(apiClient.generateCode);
      mockGenerateCode.mockRejectedValue(new Error('Test error'));

      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const textarea = screen.getByLabelText(/describe your changes/i);
      const generateBtn = screen.getByRole('button', { name: /Generate Code from prompt/i });

      await user.type(textarea, 'Test');
      await user.click(generateBtn);

      await waitFor(() => {
        const errorAlert = screen.getByRole('alert');
        expect(errorAlert).toHaveAttribute('aria-live', 'assertive');
      });
    });

    it('should be keyboard accessible', async () => {
      const user = userEvent.setup();
      const mockGenerateCode = vi.mocked(apiClient.generateCode);
      mockGenerateCode.mockResolvedValue({ css: '.test {}', javascript: '' });

      render(
        <AIAssistant
          selectedElement={mockSelectedElement}
          onChange={mockOnChange}
          onDirty={mockOnDirty}
        />
      );

      const textarea = screen.getByLabelText(/describe your changes/i);
      const generateBtn = screen.getByRole('button', { name: /Generate Code from prompt/i });

      // Click to focus textarea and type
      await user.click(textarea);
      expect(textarea).toHaveFocus();

      await user.keyboard('Test prompt');
      expect(textarea).toHaveValue('Test prompt');

      // Tab to Generate button
      await user.tab();
      expect(generateBtn).toHaveFocus();
    });
  });
});
