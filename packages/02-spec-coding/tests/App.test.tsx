import { render, screen } from '@testing-library/react';
import App from '../src/App';

describe('App shell', () => {
  it('renders Spec Coding paradigm badge', () => {
    render(<App />);
    expect(screen.getByText('Spec Coding')).toBeInTheDocument();
  });

  it('renders shell placeholder when no scenario is mounted', () => {
    render(<App />);
    expect(screen.getByText(/场景题 UI 挂载区/i)).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: /场景题挂载区/i }),
    ).toBeInTheDocument();
  });
});
