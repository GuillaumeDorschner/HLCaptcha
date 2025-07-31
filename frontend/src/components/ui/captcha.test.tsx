import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import Captcha from '@/components/ui/captcha';

describe('<Captcha />', () => {
  it('affiche la question et appelle onSolve au clic sur une réponse', () => {
    const title = 'Captcha';

    render(<Captcha />);

    // Captcha is render
    // expect(screen.getByText(title)).toBeInTheDocument();

    // TODO: adding tests
  });
});
