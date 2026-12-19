import React from 'react';
import { Divider, makeStyles, mergeClasses } from '@fluentui/react-components';

export type UIVerticalDividerProps = {
    className?: string;
};

const useStyles = makeStyles({
    root: {
        '::before': { backgroundColor: 'var(--vscode-editorWidget-border)' },
        '::after': { backgroundColor: 'var(--vscode-editorWidget-border)' }
    }
});

export const UIVerticalDivider = ({ className }: UIVerticalDividerProps): JSX.Element => {
    const classes = useStyles();
    return <Divider vertical className={mergeClasses(classes.root, className)} />;
};
