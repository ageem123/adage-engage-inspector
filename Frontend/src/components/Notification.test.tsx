import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Notification from './Notification';

describe('Notification', () => {
  let mockOnDismiss: ReturnType<typeof vi.fn>;
  let mockOnRetry: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockOnDismiss = vi.fn();
    mockOnRetry = vi.fn();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders with success type', () => {
    render(
      <Notification
        type="success"
        message="Operation successful"
        onDismiss={mockOnDismiss}
      />
    );

    expect(screen.getByText('Operation successful')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveAttribute('aria-live', 'polite');
  });

  it('renders with error type', () => {
    render(
      <Notification
        type="error"
        message="Operation failed"
        onDismiss={mockOnDismiss}
      />
    );

    expect(screen.getByText('Operation failed')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveAttribute('aria-live', 'assertive');
  });

  it('auto-dismisses success notifications after 5 seconds', () => {
    render(
      <Notification
        type="success"
        message="Success"
        onDismiss={mockOnDismiss}
      />
    );

    expect(mockOnDismiss).not.toHaveBeenCalled();

    // Fast-forward 5 seconds
    vi.advanceTimersByTime(5000);

    expect(mockOnDismiss).toHaveBeenCalledTimes(1);
  });

  it('does not auto-dismiss error notifications', () => {
    render(
      <Notification
        type="error"
        message="Error"
        onDismiss={mockOnDismiss}
      />
    );

    vi.advanceTimersByTime(10000);

    expect(mockOnDismiss).not.toHaveBeenCalled();
  });

  it('can manually dismiss by clicking close button', () => {
    render(
      <Notification
        type="error"
        message="Error"
        onDismiss={mockOnDismiss}
      />
    );

    const closeButton = screen.getByLabelText('Close notification');
    fireEvent.click(closeButton);

    expect(mockOnDismiss).toHaveBeenCalledTimes(1);
  });

  it('renders retry button for error notifications when onRetry provided', () => {
    render(
      <Notification
        type="error"
        message="Error"
        onDismiss={mockOnDismiss}
        onRetry={mockOnRetry}
      />
    );

    const retryButton = screen.getByLabelText('Retry');
    expect(retryButton).toBeInTheDocument();
  });

  it('does not render retry button for success notifications', () => {
    render(
      <Notification
        type="success"
        message="Success"
        onDismiss={mockOnDismiss}
        onRetry={mockOnRetry}
      />
    );

    expect(screen.queryByLabelText('Retry')).not.toBeInTheDocument();
  });

  it('calls onRetry when retry button clicked', () => {
    render(
      <Notification
        type="error"
        message="Error"
        onDismiss={mockOnDismiss}
        onRetry={mockOnRetry}
      />
    );

    const retryButton = screen.getByLabelText('Retry');
    fireEvent.click(retryButton);

    expect(mockOnRetry).toHaveBeenCalledTimes(1);
  });

  it('respects autoClose=false for success notifications', () => {
    render(
      <Notification
        type="success"
        message="Success"
        onDismiss={mockOnDismiss}
        autoClose={false}
      />
    );

    vi.advanceTimersByTime(10000);

    expect(mockOnDismiss).not.toHaveBeenCalled();
  });
});
