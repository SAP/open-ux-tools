import * as React from 'react';
import { render } from '@testing-library/react';
import { UILabel } from '../../../src/components/UILabel';
import { UIThemeProvider } from '../../../src/theme/UIThemeProvider.js';

const wrap = (ui: React.ReactElement) => render(<UIThemeProvider>{ui}</UIThemeProvider>);

describe('<UILabel />', () => {
    it('renders a label element', () => {
        const { container } = wrap(<UILabel>Dummy</UILabel>);
        expect(container.querySelector('label')).not.toBeNull();
    });

    it('renders children', () => {
        const { getByText } = wrap(<UILabel>Test Label</UILabel>);
        expect(getByText('Test Label')).not.toBeNull();
    });

    it('applies htmlFor attribute', () => {
        const { container } = wrap(<UILabel htmlFor="my-input">Label</UILabel>);
        const label = container.querySelector('label');
        expect(label?.getAttribute('for')).toBe('my-input');
    });

    it('applies custom className', () => {
        const { container } = wrap(<UILabel className="custom-class">Label</UILabel>);
        const label = container.querySelector('label');
        expect(label?.classList.contains('custom-class')).toBe(true);
    });

    it('renders required indicator when required', () => {
        const { container } = wrap(<UILabel required>Label</UILabel>);
        expect(container.querySelector('label')).not.toBeNull();
        // v9 Label with required shows an asterisk indicator in a sibling span
        expect(container.textContent).toContain('*');
    });

    it('renders without errors when disabled', () => {
        const { container } = wrap(<UILabel disabled>Label</UILabel>);
        expect(container.querySelector('label')).not.toBeNull();
    });
});
