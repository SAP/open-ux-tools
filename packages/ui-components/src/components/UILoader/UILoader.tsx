import React from 'react';
import { Spinner, makeStyles, mergeClasses } from '@fluentui/react-components';
import type { SpinnerProps } from '@fluentui/react-components';

import './UILoader.scss';

export const UISpinnerSize = {
    xSmall: 'tiny',
    small: 'small',
    medium: 'medium',
    large: 'large'
} as const;
export type UISpinnerSize = (typeof UISpinnerSize)[keyof typeof UISpinnerSize];

export interface UILoaderProps {
    blockDOM?: boolean;
    delayed?: boolean;
    size?: SpinnerProps['size'];
    label?: string;
    labelPosition?: SpinnerProps['labelPosition'];
    className?: string;
}

const useStyles = makeStyles({
    spinner: {
        '& circle': {
            stroke: 'var(--vscode-progressBar-background)'
        }
    },
    spinnerLabel: {
        color: 'var(--vscode-foreground)',
        fontSize: '14px',
        fontWeight: 'bold'
    },
    blocker: {
        position: 'absolute',
        inset: '0',
        backgroundColor: 'transparent',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1
    },
    blockerOverlay: {
        position: 'absolute',
        inset: '0',
        backgroundColor: 'var(--vscode-editor-background)',
        opacity: '0.6',
        zIndex: 1
    }
});

export const UILoader = ({ blockDOM, delayed, size, label, labelPosition, className }: UILoaderProps): JSX.Element => {
    const classes = useStyles();
    const spinner = (
        <Spinner
            size={size}
            label={label}
            labelPosition={labelPosition ?? 'below'}
            className={mergeClasses(classes.spinner, className)}
        />
    );
    if (!blockDOM) {
        return spinner;
    }
    return (
        <div className={mergeClasses(classes.blocker, `ui-loader-blocker${delayed ? ' ui-loader--delayed' : ''}`)}>
            <div className={classes.blockerOverlay} />
            <div style={{ position: 'relative', zIndex: 2 }}>{spinner}</div>
        </div>
    );
};
