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
      name: /yes, i have submitted/i,
    });
    const initialCount = submitButtons.length;
    expect(initialCount).toBeGreaterThan(0);

    // Step 1: Click "Yes, I have submitted" -> dialog opens, count unchanged
    fireEvent.click(submitButtons[0]);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/confirm submission/i, { selector: 'h2' })).toBeInTheDocument();

    // Cancel dialog -> status must remain unsubmitted
    fireEvent.click(screen.getByRole('button', { name: /^cancel$/i }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(
      screen.getAllByRole('button', { name: /yes, i have submitted/i })
    ).toHaveLength(initialCount);

    // Repeat and confirm submission -> status updates
    fireEvent.click(screen.getAllByRole('button', { name: /yes, i have submitted/i })[0]);
    fireEvent.click(screen.getByRole('button', { name: /confirm submission/i }));

    await waitFor(() => {
      expect(
        screen.queryAllByRole('button', { name: /yes, i have submitted/i })
      ).toHaveLength(initialCount - 1);
    });
  });
});
