import { render, screen } from '@testing-library/react';
import App from './App';

test('renders bilingual calendar heading', () => {
  render(<App />);
  const heading = screen.getByText(/English \+ Burmese Calendar/i);
  expect(heading).toBeInTheDocument();
});
