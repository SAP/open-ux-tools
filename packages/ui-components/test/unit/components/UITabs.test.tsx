import * as React from 'react';
import { render, fireEvent } from '@testing-library/react';
import { UITabs } from '../../../src/components/UITabs/UITabs';
import { UIThemeProvider } from '../../../src/theme/UIThemeProvider.js';

const wrap = (ui: React.ReactElement) => render(<UIThemeProvider>{ui}</UIThemeProvider>);

describe('<UITabs />', () => {
    it('renders one tab button per item', () => {
        const { container } = wrap(<UITabs items={['Tab A', 'Tab B', 'Tab C']} />);
        expect(container.querySelectorAll('button[role="tab"]')).toHaveLength(3);
    });

    it('renders tab labels from items array', () => {
        const { container } = wrap(<UITabs items={['First', 'Second']} />);
        const tabs = container.querySelectorAll('button[role="tab"]');
        // v9 Tab renders content twice (visible + reserved-space for bold layout), so use toContain not toBe
        expect(tabs[0].textContent?.trim()).toContain('First');
        expect(tabs[1].textContent?.trim()).toContain('Second');
    });

    it('renders no tabs for an empty items array', () => {
        const { container } = wrap(<UITabs items={[]} />);
        expect(container.querySelectorAll('button[role="tab"]')).toHaveLength(0);
    });

    it('forwards onLinkClick to the underlying TabList', () => {
        const onLinkClick = jest.fn();
        const { container } = wrap(<UITabs items={['Alpha', 'Beta']} onLinkClick={onLinkClick} />);
        fireEvent.click(container.querySelectorAll('button[role="tab"]')[1]);
        expect(onLinkClick).toHaveBeenCalledTimes(1);
    });
});
