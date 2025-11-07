import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import InspectorEntryPoint from './InspectorEntryPoint';

describe('InspectorEntryPoint', () => {
  it('renders the floating action button', () => {
    render(<InspectorEntryPoint onToggle={() => {}} />);
    const button = screen.getByRole('button', { name: /toggle inspection mode/i });
    expect(button).toBeInTheDocument();
  });

  it('renders with inactive state by default', () => {
    render(<InspectorEntryPoint onToggle={() => {}} />);
    const button = screen.getByRole('button', { name: /toggle inspection mode/i });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(button).not.toHaveClass('active');
  });

  it('renders with controlled active state when provided', () => {
    render(<InspectorEntryPoint onToggle={() => {}} isActive={true} />);
    const button = screen.getByRole('button', { name: /toggle inspection mode/i });
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveClass('active');
  });

  it('toggles inspection mode on click', () => {
    const handleToggle = vi.fn();
    render(<InspectorEntryPoint onToggle={handleToggle} />);
    const button = screen.getByRole('button', { name: /toggle inspection mode/i });

    // First click - activate
    fireEvent.click(button);
    expect(handleToggle).toHaveBeenCalledWith(true);
    expect(handleToggle).toHaveBeenCalledTimes(1);

    // Second click - deactivate
    fireEvent.click(button);
    expect(handleToggle).toHaveBeenCalledWith(false);
    expect(handleToggle).toHaveBeenCalledTimes(2);
  });

  it('updates visual state when toggled', () => {
    render(<InspectorEntryPoint onToggle={() => {}} />);
    const button = screen.getByRole('button', { name: /toggle inspection mode/i });

    // Initially inactive
    expect(button).not.toHaveClass('active');
    expect(button).toHaveAttribute('aria-pressed', 'false');

    // Click to activate
    fireEvent.click(button);
    expect(button).toHaveClass('active');
    expect(button).toHaveAttribute('aria-pressed', 'true');

    // Click again to deactivate
    fireEvent.click(button);
    expect(button).not.toHaveClass('active');
    expect(button).toHaveAttribute('aria-pressed', 'false');
  });

  it('has correct ARIA attributes', () => {
    render(<InspectorEntryPoint onToggle={() => {}} />);
    const button = screen.getByRole('button', { name: /toggle inspection mode/i });

    expect(button).toHaveAttribute('aria-label', 'Toggle inspection mode');
    expect(button).toHaveAttribute('aria-pressed');
    expect(button).toHaveAttribute('type', 'button');
  });

  it('responds to Enter key press', () => {
    const handleToggle = vi.fn();
    render(<InspectorEntryPoint onToggle={handleToggle} />);
    const button = screen.getByRole('button', { name: /toggle inspection mode/i });

    fireEvent.keyDown(button, { key: 'Enter' });
    expect(handleToggle).toHaveBeenCalledWith(true);
  });

  it('responds to Space key press', () => {
    const handleToggle = vi.fn();
    render(<InspectorEntryPoint onToggle={handleToggle} />);
    const button = screen.getByRole('button', { name: /toggle inspection mode/i });

    fireEvent.keyDown(button, { key: ' ' });
    expect(handleToggle).toHaveBeenCalledWith(true);
  });

  it('does not respond to other key presses', () => {
    const handleToggle = vi.fn();
    render(<InspectorEntryPoint onToggle={handleToggle} />);
    const button = screen.getByRole('button', { name: /toggle inspection mode/i });

    fireEvent.keyDown(button, { key: 'A' });
    fireEvent.keyDown(button, { key: 'Escape' });
    expect(handleToggle).not.toHaveBeenCalled();
  });

  it('displays an icon', () => {
    render(<InspectorEntryPoint onToggle={() => {}} />);
    const button = screen.getByRole('button', { name: /toggle inspection mode/i });
    const icon = button.querySelector('svg');

    expect(icon).toBeInTheDocument();
    expect(icon).toHaveAttribute('aria-hidden', 'true');
  });

  it('is keyboard accessible', () => {
    render(<InspectorEntryPoint onToggle={() => {}} />);
    const button = screen.getByRole('button', { name: /toggle inspection mode/i });

    // Button should be focusable
    button.focus();
    expect(button).toHaveFocus();
  });
});
