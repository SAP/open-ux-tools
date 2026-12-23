import * as React from 'react';
import { render, fireEvent } from '@testing-library/react';
import { UILink } from '../../../src/components/UILink';
import type { UILinkProps } from '../../../src/components/UILink';
import { UIThemeProvider } from '../../../src/theme/UIThemeProvider.js';

const wrap = (ui: React.ReactElement) => render(<UIThemeProvider>{ui}</UIThemeProvider>);

describe('<UILink />', () => {
    it('renders a link element', () => {
        const { container } = wrap(<UILink href="#test">Dummy</UILink>);
        expect(container.querySelector('a')).not.toBeNull();
    });

    it('renders children', () => {
        const { getByText } = wrap(<UILink>Click here</UILink>);
        expect(getByText('Click here')).not.toBeNull();
    });

    it('applies href attribute', () => {
        const { container } = wrap(<UILink href="https://example.com">Link</UILink>);
        const a = container.querySelector('a');
        expect(a?.getAttribute('href')).toBe('https://example.com');
    });

    it('applies custom className', () => {
        const { container } = wrap(<UILink className="custom-link">Link</UILink>);
        const el = container.firstElementChild?.firstElementChild;
        expect(el?.classList.contains('custom-link')).toBe(true);
    });

    it('renders secondary variant without errors', () => {
        const { container } = wrap(<UILink secondary>Link</UILink>);
        expect(container.firstChild).not.toBeNull();
    });

    it('fires onClick when clicked', () => {
        const onClick = jest.fn();
        const { getByText } = wrap(<UILink onClick={onClick}>Click</UILink>);
        fireEvent.click(getByText('Click'));
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('renders disabled link without errors', () => {
        const { container } = wrap(<UILink disabled>Disabled</UILink>);
        expect(container.firstChild).not.toBeNull();
    });

    it('renders with underline=false without errors', () => {
        const props: UILinkProps = { underline: false };
        const { container } = wrap(<UILink {...props}>No underline</UILink>);
        expect(container.firstChild).not.toBeNull();
    });
});
