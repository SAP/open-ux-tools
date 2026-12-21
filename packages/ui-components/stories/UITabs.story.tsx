import React from 'react';
import type { IStackTokens } from '@fluentui/react';
import { Text, Stack } from '@fluentui/react';

import { UITabs, UIPivot, UITabsItem, getUITabsStyles } from '../src/components/UITabs';

export default { title: 'Basic Inputs/Tabs' };

const stackTokens: IStackTokens = { childrenGap: 40 };

export const defaultUsage = (): JSX.Element => {
    return (
        <Stack tokens={stackTokens} style={{ width: 400 }}>
            <Stack tokens={{ childrenGap: 16 }}>
                <Text variant="large" className="textColor">
                    UITabs
                </Text>
                <UITabs items={['General Settings', 'Filters', 'Results']} />
            </Stack>
        </Stack>
    );
};

export const withDisabledTab = (): JSX.Element => {
    return (
        <Stack tokens={stackTokens} style={{ width: 400 }}>
            <Stack tokens={{ childrenGap: 16 }}>
                <Text variant="large" className="textColor">
                    UIPivot with disabled tab
                </Text>
                <UIPivot styles={getUITabsStyles()}>
                    <UITabsItem headerText="General Settings" itemKey="general" />
                    <UITabsItem headerText="Filters" itemKey="filters" headerButtonProps={{ disabled: true }} />
                    <UITabsItem headerText="Results" itemKey="results" />
                </UIPivot>
            </Stack>
        </Stack>
    );
};
