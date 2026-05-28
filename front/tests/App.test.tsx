import { render, screen, waitFor } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import App from '../src/App';
import {
  isDailyApiAvailable,
  isDailyOutputReady,
} from './helpers/dailyApiIntegration';

describe('App shell (integration)', () => {
  let apiUp = false;
  let outputReady = false;

  beforeAll(async () => {
    apiUp = await isDailyApiAvailable();
    if (apiUp) outputReady = await isDailyOutputReady();
  });

  it('renders Spec Coding paradigm badge', async ({ skip }) => {
    if (!apiUp || !outputReady) skip();
    render(<App />);
    expect(screen.getByText('Spec Coding')).toBeInTheDocument();
    expect(screen.getByText(/Daily AI Insight Engine/)).toBeInTheDocument();
  });

  it('mounts daily insight scenario with real backend data', async ({ skip }) => {
    if (!apiUp || !outputReady) skip();

    render(<App />);
    await waitFor(
      () => {
        expect(screen.getByText(/AI 舆情日报/)).toBeInTheDocument();
        expect(screen.getByRole('tab', { name: '结构化结果' })).toBeInTheDocument();
      },
      { timeout: 15_000 },
    );
  });
});
