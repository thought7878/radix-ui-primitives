import * as React from 'react';
import { cleanup, fireEvent, render, screen, act } from '@testing-library/react';
import { afterEach, describe, it, expect, vi } from 'vitest';
import { Dialog, Select } from './index';

async function waitForDocumentPointerDownListener() {
  await act(async () => {
    await new Promise((resolve) => window.setTimeout(resolve, 0));
  });
}

function firePointerMouseClick(target: Element, coords: { clientX: number; clientY: number }) {
  fireEvent.pointerDown(target, { pointerType: 'mouse', button: 0, ...coords });
  fireEvent.mouseDown(target, coords);
  fireEvent.pointerUp(target, { pointerType: 'mouse', button: 0, ...coords });
  fireEvent.mouseUp(target, coords);
  fireEvent.click(target, coords);
}

// Give the content a layout rect in jsdom (which has no layout engine) so the
// dialog's geometry-based "pass-through" check can be exercised.
function mockContentRect(content: HTMLElement, rect: DOMRect) {
  vi.spyOn(content, 'getBoundingClientRect').mockReturnValue(rect);
}

const SelectInDialog = () => (
  <Dialog.Root defaultOpen>
    <Dialog.Portal>
      <Dialog.Overlay data-testid="overlay" />
      <Dialog.Content data-testid="content" aria-describedby={undefined}>
        <Dialog.Title>Title</Dialog.Title>
        <Select.Root defaultOpen>
          <Select.Trigger data-testid="select-trigger">
            <Select.Value placeholder="Pick" />
          </Select.Trigger>
          <Select.Portal>
            <Select.Content position="popper" data-testid="select-content">
              <Select.Viewport>
                <Select.Item value="a">
                  <Select.ItemText>A</Select.ItemText>
                </Select.Item>
                <Select.Item value="b">
                  <Select.ItemText>B</Select.ItemText>
                </Select.Item>
              </Select.Viewport>
            </Select.Content>
          </Select.Portal>
        </Select.Root>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
);

describe('Select nested in Dialog', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('does not close the dialog when clicking the content area while select is open', async () => {
    render(<SelectInDialog />);
    await waitForDocumentPointerDownListener();

    expect(screen.getByTestId('content')).toBeInTheDocument();
    expect(screen.getByTestId('select-content')).toBeInTheDocument();

    // Simulate the browser's pass-through behavior: when Select is open,
    // Dialog.Content has `pointer-events: none`, so a click on the content
    // area actually lands on the overlay below.
    const content = screen.getByTestId('content');
    mockContentRect(content, {
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 200,
      bottom: 200,
      width: 200,
      height: 200,
      toJSON: () => ({}),
    });

    const overlay = screen.getByTestId('overlay');
    firePointerMouseClick(overlay, { clientX: 50, clientY: 50 });

    await waitForDocumentPointerDownListener();

    // The dialog should remain open; only the select should close.
    expect(screen.getByTestId('content')).toBeInTheDocument();
    expect(screen.queryByTestId('select-content')).not.toBeInTheDocument();
  });

  it('closes the dialog when clicking the overlay outside the content area', async () => {
    render(<SelectInDialog />);
    await waitForDocumentPointerDownListener();

    expect(screen.getByTestId('content')).toBeInTheDocument();
    expect(screen.getByTestId('select-content')).toBeInTheDocument();

    const content = screen.getByTestId('content');
    mockContentRect(content, {
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 200,
      bottom: 200,
      width: 200,
      height: 200,
      toJSON: () => ({}),
    });

    const overlay = screen.getByTestId('overlay');
    // Click outside the content's bounds (genuine overlay click).
    firePointerMouseClick(overlay, { clientX: 500, clientY: 500 });

    await waitForDocumentPointerDownListener();

    // The dialog should close.
    expect(screen.queryByTestId('content')).not.toBeInTheDocument();
  });
});
