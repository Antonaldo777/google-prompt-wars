import { axe } from 'jest-axe';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AuthGate } from './AuthGate';

vi.mock('../lib/firebase', () => ({
  auth: null,
  isFirebaseConfigured: false,
  missingFirebaseKeys: ['VITE_FIREBASE_API_KEY'],
}));

describe('AuthGate', () => {
  it('renders accessible demo controls and has no automated accessibility violations', async () => {
    const onDemoLogin = vi.fn();
    const { container } = render(
      <AuthGate onDemoLogin={onDemoLogin} onAuthSuccess={vi.fn()} />
    );

    expect(screen.getByRole('radio', { name: 'Student' })).toBeChecked();
    await userEvent.click(screen.getByRole('radio', { name: 'Placement Cell' }));
    await userEvent.click(
      screen.getByRole('button', { name: /Enter Local Demo Mode/i })
    );

    expect(onDemoLogin).toHaveBeenCalledWith('admin');
    expect((await axe(container)).violations).toHaveLength(0);
  });
});
