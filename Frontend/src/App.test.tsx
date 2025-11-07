import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import App from './App';

describe('App', () => {
  beforeEach(() => {
    // Setup test DOM elements for ElementSelector testing
    document.body.innerHTML = `
      <div id="test-page-element" class="content">Test Page Element</div>
    `;
  });

  it('renders without crashing', () => {
    render(<App />);
    expect(screen.getByText(/hello inspector/i)).toBeInTheDocument();
  });

  it('displays initialization message', () => {
    render(<App />);
    expect(screen.getByText(/umbraco engage inspector is initializing/i)).toBeInTheDocument();
  });

  it('renders InspectorEntryPoint component', () => {
    render(<App />);
    const button = screen.getByRole('button', { name: /toggle inspection mode/i });
    expect(button).toBeInTheDocument();
  });

  it('displays inspection mode status', () => {
    render(<App />);
    expect(screen.getByText(/inspection mode: inactive/i)).toBeInTheDocument();
  });

  it('updates inspection mode status when toggled', () => {
    render(<App />);
    const button = screen.getByRole('button', { name: /toggle inspection mode/i });

    // Initially inactive
    expect(screen.getByText(/inspection mode: inactive/i)).toBeInTheDocument();

    // Click to activate
    fireEvent.click(button);
    expect(screen.getByText(/inspection mode: active/i)).toBeInTheDocument();

    // Click again to deactivate
    fireEvent.click(button);
    expect(screen.getByText(/inspection mode: inactive/i)).toBeInTheDocument();
  });

  it('renders ElementSelector component', () => {
    render(<App />);
    // Highlight is rendered via portal to document.body
    const highlight = document.querySelector('[data-inspector-highlight]');
    expect(highlight).toBeInTheDocument();
  });

  it('passes inspection state to ElementSelector', () => {
    render(<App />);
    const button = screen.getByRole('button', { name: /toggle inspection mode/i });

    // Activate inspection mode
    fireEvent.click(button);

    // Try selecting a page element
    const pageElement = document.getElementById('test-page-element') as HTMLElement;
    fireEvent.click(pageElement);

    // Should display selected element information
    expect(screen.getByText(/selected element:/i)).toBeInTheDocument();
    expect(screen.getByText(/selector:/i)).toBeInTheDocument();
  });

  it('clears selected element when inspection mode is deactivated', () => {
    render(<App />);
    const button = screen.getByRole('button', { name: /toggle inspection mode/i });

    // Activate and select an element
    fireEvent.click(button);
    const pageElement = document.getElementById('test-page-element') as HTMLElement;
    fireEvent.click(pageElement);

    expect(screen.getByText(/selected element:/i)).toBeInTheDocument();

    // Deactivate inspection mode
    fireEvent.click(button);

    // Selected element should be cleared
    expect(screen.queryByText(/selected element:/i)).not.toBeInTheDocument();
  });

  it('displays selected element information', () => {
    render(<App />);
    const button = screen.getByRole('button', { name: /toggle inspection mode/i });

    // Activate inspection mode
    fireEvent.click(button);

    // Select element
    const pageElement = document.getElementById('test-page-element') as HTMLElement;
    fireEvent.click(pageElement);

    // Verify element data is displayed
    expect(screen.getByText(/selected element: div/i)).toBeInTheDocument();
    expect(screen.getByText(/selector: #test-page-element/i)).toBeInTheDocument();
  });

  describe('InspectorPanel Integration', () => {
    it('opens InspectorPanel when element is selected', () => {
      render(<App />);
      const toggleButton = screen.getByRole('button', { name: /toggle inspection mode/i });

      // Activate inspection mode
      fireEvent.click(toggleButton);

      // Select element
      const pageElement = document.getElementById('test-page-element') as HTMLElement;
      fireEvent.click(pageElement);

      // Panel should be visible
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('DIV')).toBeInTheDocument(); // Tag name in panel
    });

    it('InspectorPanel displays correct selected element info', () => {
      render(<App />);
      const toggleButton = screen.getByRole('button', { name: /toggle inspection mode/i });

      // Activate and select element
      fireEvent.click(toggleButton);
      const pageElement = document.getElementById('test-page-element') as HTMLElement;
      fireEvent.click(pageElement);

      // Verify panel shows element info
      const dialog = screen.getByRole('dialog');
      expect(dialog).toBeInTheDocument();
      expect(screen.getByText('#test-page-element')).toBeInTheDocument();
    });

    it('closes InspectorPanel when close button is clicked', () => {
      render(<App />);
      const toggleButton = screen.getByRole('button', { name: /toggle inspection mode/i });

      // Activate and select element
      fireEvent.click(toggleButton);
      const pageElement = document.getElementById('test-page-element') as HTMLElement;
      fireEvent.click(pageElement);

      // Panel should be visible
      expect(screen.getByRole('dialog')).toBeInTheDocument();

      // Click close button
      const closeButton = screen.getByRole('button', { name: /close panel/i });
      fireEvent.click(closeButton);

      // Panel should be closed
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('InspectorPanel has Save button', () => {
      render(<App />);
      const toggleButton = screen.getByRole('button', { name: /toggle inspection mode/i });

      // Activate and select element
      fireEvent.click(toggleButton);
      const pageElement = document.getElementById('test-page-element') as HTMLElement;
      fireEvent.click(pageElement);

      // Verify Save button exists
      expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
    });

    it('complete flow: toggle inspection → select element → panel opens → close panel', () => {
      render(<App />);

      // 1. Toggle inspection mode ON
      const toggleButton = screen.getByRole('button', { name: /toggle inspection mode/i });
      fireEvent.click(toggleButton);
      expect(screen.getByText(/inspection mode: active/i)).toBeInTheDocument();

      // 2. Select element
      const pageElement = document.getElementById('test-page-element') as HTMLElement;
      fireEvent.click(pageElement);

      // 3. Panel should open
      expect(screen.getByRole('dialog')).toBeInTheDocument();

      // 4. Close panel
      const closeButton = screen.getByRole('button', { name: /close panel/i });
      fireEvent.click(closeButton);

      // 5. Panel should be closed
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });
});
