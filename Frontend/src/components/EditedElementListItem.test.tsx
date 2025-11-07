import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import EditedElementListItem from './EditedElementListItem';
import { EditedElement } from '../contexts/EditedElementsContext';

describe('EditedElementListItem', () => {
  const mockElement: EditedElement = {
    id: 'test-id-1',
    selector: 'div.test-class',
    identifier: 'DIV: Test Content',
    cssChanges: {},
    aiGeneratedCSS: '',
    aiGeneratedJavascript: '',
    element: document.createElement('div'),
    tagName: 'DIV',
    classList: ['test-class'],
    innerHTML: 'Test Content',
    classes: ['test-class'],
  };

  it('should render element information', () => {
    const onClick = vi.fn();
    render(
      <EditedElementListItem
        element={mockElement}
        isActive={false}
        onClick={onClick}
      />
    );

    expect(screen.getByText('DIV: Test Content')).toBeInTheDocument();
    expect(screen.getByText('div.test-class')).toBeInTheDocument();
  });

  it('should call onClick when clicked', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <EditedElementListItem
        element={mockElement}
        isActive={false}
        onClick={onClick}
      />
    );

    const listItem = screen.getByRole('button', { name: /Select DIV: Test Content for editing/i });
    await user.click(listItem);

    expect(onClick).toHaveBeenCalledWith('test-id-1');
  });

  it('should show active state', () => {
    const onClick = vi.fn();
    const { container } = render(
      <EditedElementListItem
        element={mockElement}
        isActive={true}
        onClick={onClick}
      />
    );

    const listItem = container.querySelector('.edited-element-list-item');
    expect(listItem).toHaveClass('active');
  });

  it('should call onRemove when remove button clicked', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onRemove = vi.fn();

    render(
      <EditedElementListItem
        element={mockElement}
        isActive={false}
        onClick={onClick}
        onRemove={onRemove}
      />
    );

    const removeButton = screen.getByRole('button', { name: /Remove DIV: Test Content from list/i });
    await user.click(removeButton);

    expect(onRemove).toHaveBeenCalledWith('test-id-1');
    expect(onClick).not.toHaveBeenCalled();
  });

  it('should support keyboard navigation', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <EditedElementListItem
        element={mockElement}
        isActive={false}
        onClick={onClick}
      />
    );

    const listItem = screen.getByRole('button', { name: /Select DIV: Test Content for editing/i });
    listItem.focus();
    await user.keyboard('{Enter}');

    expect(onClick).toHaveBeenCalledWith('test-id-1');
  });
});
