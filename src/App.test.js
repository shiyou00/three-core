import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the new three.js lab headline', () => {
  render(<App />);
  const heading = screen.getByText(/three\.js 学习实验室/i);
  expect(heading).toBeInTheDocument();
});
