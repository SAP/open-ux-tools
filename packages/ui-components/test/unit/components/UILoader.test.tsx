import * as React from 'react';
import { render } from '@testing-library/react';
import type { UILoaderProps } from '../../../src/components/UILoader/UILoader';
import { UILoader } from '../../../src/components/UILoader/UILoader';
import { UIThemeProvider } from '../../../src/theme/UIThemeProvider.js';

const wrap = (props: UILoaderProps = {}) =>
    render(
        <UIThemeProvider>
            <UILoader {...props} />
        </UIThemeProvider>
    );

describe('<UILoader />', () => {
    it('Should render a UILoader component', () => {
        const { container } = wrap();
        // v9 Spinner renders a role="progressbar" element
        expect(container.querySelector('[role="progressbar"]')).not.toBeNull();
        expect(container.querySelectorAll('div.ui-loader-blocker')).toHaveLength(0);
    });

    it('Block DOM', () => {
        const { container } = wrap({ blockDOM: true });
        expect(container.querySelectorAll('div.ui-loader-blocker')).toHaveLength(1);
    });

    it('Property "delayed" with block', () => {
        const { container } = wrap({ blockDOM: true, delayed: true });
        expect(container.querySelectorAll('div.ui-loader--delayed')).toHaveLength(1);
    });

    it('Property "delayed" without block', () => {
        const { container } = wrap({ blockDOM: false, delayed: true });
        expect(container.querySelectorAll('div.ui-loader--delayed')).toHaveLength(0);
    });
});
