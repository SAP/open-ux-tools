import * as React from 'react';
import { render } from '@testing-library/react';
import { UIMessageBar, UIMessageBarType } from '../../../src/components/UIMessageBar';
import { UIThemeProvider } from '../../../src/theme/UIThemeProvider.js';
import { mockResizeObserver } from '../../utils/utils.js';

mockResizeObserver();

const wrap = (ui: React.ReactElement) => render(<UIThemeProvider>{ui}</UIThemeProvider>);

describe('<UIMessageBar />', () => {
    it('Should render a UIMessageBar component', () => {
        const { container } = wrap(<UIMessageBar />);
        expect(container.firstChild).not.toBeNull();
    });

    it('renders children', () => {
        const { getByText } = wrap(<UIMessageBar>Test message</UIMessageBar>);
        expect(getByText('Test message')).not.toBeNull();
    });

    it('renders with error type without errors', () => {
        const { container } = wrap(<UIMessageBar messageBarType={UIMessageBarType.error} />);
        expect(container.firstChild).not.toBeNull();
    });

    it('renders with info type without errors', () => {
        const { container } = wrap(<UIMessageBar messageBarType={UIMessageBarType.info} />);
        expect(container.firstChild).not.toBeNull();
    });

    it('renders with warning type without errors', () => {
        const { container } = wrap(<UIMessageBar messageBarType={UIMessageBarType.warning} />);
        expect(container.firstChild).not.toBeNull();
    });

    it('renders with success type without errors', () => {
        const { container } = wrap(<UIMessageBar messageBarType={UIMessageBarType.success} />);
        expect(container.firstChild).not.toBeNull();
    });

    it('applies custom className', () => {
        const { container } = wrap(<UIMessageBar className="custom-bar" />);
        // The className should propagate to the MessageBar root or one of its wrappers
        expect(container.querySelector('.custom-bar')).not.toBeNull();
    });
});
