import * as React from 'react';
import { render } from '@testing-library/react';

import { UIThemeProvider } from '../../../src/theme/UIThemeProvider.js';
import { UIVerticalDivider } from '../../../src/components/UIVerticalDivider/index.js';

describe('<UIVerticalDivider />', () => {
    it('Should render a UIVerticalDivider component', () => {
        const { getAllByRole } = render(
            <UIThemeProvider>
                <UIVerticalDivider />
            </UIThemeProvider>
        );
        expect(getAllByRole('separator')).toHaveLength(1);
    });

    it('Should apply custom className', () => {
        const { container } = render(
            <UIThemeProvider>
                <UIVerticalDivider className="custom-class" />
            </UIThemeProvider>
        );
        expect(container.querySelector('.custom-class')).not.toBeNull();
    });
});
