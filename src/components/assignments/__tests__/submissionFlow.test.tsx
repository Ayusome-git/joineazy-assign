import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../../../App';

describe('Two-step student submission confirmation flow', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState({}, '', '/');
  });

  it('requires confirming the dialog before marking an assignment submitted', async () => {
    render(<App />);

    // Login as Aarav Sharma (default selected student)
    fireEvent.click(screen.getByRole('button', { name: /continue as aarav sharma/i }));

    // Wait for mock async load to finish and show assigned work
    const submitButtons = await screen.findAllByRole('button', {
      name: /^submit assignment$/i,
    });
    const initialCount = submitButtons.length;
    expect(initialCount).toBeGreaterThan(0);

    // Step 1: Open submission modal, enter a note, click Submit Assignment
    fireEvent.click(submitButtons[0]);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/submission note/i), {
      target: { value: 'Completed the responsive grid layout.' },
    });
    fireEvent.click(screen.getAllByRole('button', { name: /^submit assignment$/i }).at(-1)!);

    // Step 2: Confirmation view appears without mutating status yet
    expect(screen.getByText(/confirm submission/i, { selector: 'h2' })).toBeInTheDocument();

    // Going back preserves the note and keeps the assignment unsubmitted
    fireEvent.click(screen.getByRole('button', { name: /back to edit/i }));
    expect(screen.getByLabelText(/submission note/i)).toHaveValue(
      'Completed the responsive grid layout.'
    );

    // Cancel closes the modal with status unchanged
    fireEvent.click(screen.getByRole('button', { name: /^cancel$/i }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(
      screen.getAllByRole('button', { name: /^submit assignment$/i })
    ).toHaveLength(initialCount);

    // Submit again and confirm
    fireEvent.click(screen.getAllByRole('button', { name: /^submit assignment$/i })[0]);
    fireEvent.change(screen.getByLabelText(/submission note/i), {
      target: { value: 'Final submission note.' },
    });
    fireEvent.click(screen.getAllByRole('button', { name: /^submit assignment$/i }).at(-1)!);
    fireEvent.click(screen.getByRole('button', { name: /confirm submission/i }));

    await waitFor(() => {
      expect(
        screen.queryAllByRole('button', { name: /^submit assignment$/i })
      ).toHaveLength(initialCount - 1);
    });
  });
});
