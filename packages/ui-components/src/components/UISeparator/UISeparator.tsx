import React from 'react';
import { Divider, makeStyles, mergeClasses } from '@fluentui/react-components';

export type UISeparatorProps = {
    vertical?: boolean;
    className?: string;
};

const useStyles = makeStyles({
    root: {
        '::before': { backgroundColor: 'var(--vscode-editorWidget-border)' },
        '::after': { backgroundColor: 'var(--vscode-editorWidget-border)' }
    }
});

export const UISeparator = ({ vertical, className }: UISeparatorProps): JSX.Element => {
    const classes = useStyles();
    return <Divider vertical={vertical} className={mergeClasses(classes.root, className)} />;
};
