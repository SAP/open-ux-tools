import React from 'react';

import { TabList, Tab, makeStyles, mergeClasses } from '@fluentui/react-components';
import type { SelectTabData, SelectTabEvent, TabListProps, TabProps } from '@fluentui/react-components';

export { Tab as UITabsItem };
export type { TabProps as UITabsItemProps };

export { TabList as UIPivot };
export type { TabListProps as UIPivotProps };
export type { TabListProps as UIPivotStyle };

export interface UITabsProps {
    items: string[];
    onLinkClick?: (ev?: SelectTabEvent, data?: SelectTabData) => void;
    selectedKey?: string;
    defaultSelectedKey?: string;
    className?: string;
}

const useStyles = makeStyles({
    root: {
        color: 'var(--vscode-tab-activeForeground)',
        borderBottom: '1px solid var(--vscode-dropdown-border)'
    },
    tab: {
        color: 'var(--vscode-tab-inactiveForeground)',
        fontSize: '13px',
        ':active': {
            backgroundColor: 'transparent',
            color: 'var(--vscode-tab-activeForeground)'
        },
        ':hover': {
            backgroundColor: 'transparent',
            color: 'var(--vscode-tab-activeForeground)'
        },
        '[aria-selected="true"]': {
            color: 'var(--vscode-tab-activeForeground)'
        }
    }
});

export const UITabs = ({
    items,
    onLinkClick,
    selectedKey,
    defaultSelectedKey,
    className
}: UITabsProps): JSX.Element => {
    const classes = useStyles();
    return (
        <TabList
            className={mergeClasses(classes.root, className)}
            selectedValue={selectedKey}
            defaultSelectedValue={defaultSelectedKey}
            onTabSelect={onLinkClick}>
            {items.map((itemValue: string) => (
                <Tab key={itemValue} value={itemValue} className={classes.tab}>
                    {itemValue}
                </Tab>
            ))}
        </TabList>
    );
};
