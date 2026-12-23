import * as React from 'react';
import { render } from '@testing-library/react';

import { UIThemeProvider } from '../../../src/theme/UIThemeProvider.js';
import { UISeparator } from '../../../src/components/UISeparator/index.js';

describe('<UISeparator />', () => {
    it('Should render a UISeparator component', () => {
        const { getAllByRole } = render(
            <UIThemeProvider>
                <UISeparator />
            </UIThemeProvider>
        );
        expect(getAllByRole('separator')).toHaveLength(1);
    });

    it('Should render a vertical UISeparator component', () => {
        const { getAllByRole } = render(
            <UIThemeProvider>
                <UISeparator vertical />
            </UIThemeProvider>
        );
        expect(getAllByRole('separator')).toHaveLength(1);
    });
});
