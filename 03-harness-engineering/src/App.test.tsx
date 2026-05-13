import { render, screen } from '@testing-library/react';
import App from './App';

describe('Interview harness shell', () => {
  it('renders paradigm heading', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { name: /Harness Engineering/i }),
    ).toBeInTheDocument();
  });
});
