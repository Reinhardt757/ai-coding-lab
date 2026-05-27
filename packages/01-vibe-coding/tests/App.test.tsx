import { render, screen } from '@testing-library/react';
import App from '../src/App';

describe('App shell', () => {
  it('renders Vibe Coding paradigm badge', () => {
    render(<App />);
    expect(screen.getByText('Vibe Coding')).toBeInTheDocument();
  });

  it('renders empty scenario outlet without mounted scenario', () => {
    render(<App />);
    expect(screen.getByText(/场景题 UI 挂载区/i)).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: /场景题挂载区/i }),
    ).toBeInTheDocument();
  });
});
