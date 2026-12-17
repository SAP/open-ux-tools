import React from 'react';
import { MessageBar, MessageBarBody, makeStyles, mergeClasses } from '@fluentui/react-components';
import type { MessageBarIntent } from '@fluentui/react-components';

export const UIMessageBarType = {
    info: 'info',
    error: 'error',
    warning: 'warning',
    success: 'success'
} as const;
export type UIMessageBarType = (typeof UIMessageBarType)[keyof typeof UIMessageBarType];

export interface UIMessageBarProps {
    messageBarType?: UIMessageBarType;
    children?: React.ReactNode;
    className?: string;
}

const useStyles = makeStyles({
    root: {
        fontSize: '13px',
        lineHeight: '18px',
        color: 'var(--vscode-foreground)',
        backgroundColor: 'transparent'
    }
});

export const UIMessageBar = ({ messageBarType, children, className }: UIMessageBarProps): JSX.Element => {
    const classes = useStyles();
    const intent: MessageBarIntent = (messageBarType as MessageBarIntent) ?? UIMessageBarType.success;
    return (
        <MessageBar intent={intent} className={mergeClasses(classes.root, className)}>
            <MessageBarBody>{children}</MessageBarBody>
        </MessageBar>
    );
};
