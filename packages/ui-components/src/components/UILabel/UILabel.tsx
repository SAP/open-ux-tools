import React from 'react';

import { Label, makeStyles, mergeClasses } from '@fluentui/react-components';
import { REQUIRED_LABEL_INDICATOR } from '../types.js';

export interface UILabelProps extends Omit<React.LabelHTMLAttributes<HTMLLabelElement>, 'required'> {
    required?: boolean;
    disabled?: boolean;
    children?: React.ReactNode;
    htmlFor?: string;
    className?: string;
}

export const labelGlobalStyle = {
    fontWeight: 'bold',
    fontSize: '13px',
    color: 'var(--vscode-input-foreground)',
    padding: '4px 0'
};

const useStyles = makeStyles({
    root: {
        marginTop: '25px',
        fontWeight: 'bold',
        fontSize: '13px',
        color: 'var(--vscode-input-foreground)',
        padding: '4px 0'
    },
    disabled: {
        opacity: '0.4'
    },
    required: {
        '::after': {
            content: REQUIRED_LABEL_INDICATOR,
            color: 'var(--vscode-inputValidation-errorBorder)',
            paddingRight: '12px'
        }
    }
});

export const UILabel = ({
    required,
    disabled,
    children,
    htmlFor,
    className,
    ...restProps
}: UILabelProps): JSX.Element => {
    const classes = useStyles();
    return (
        <Label
            {...restProps}
            htmlFor={htmlFor}
            required={required}
            disabled={disabled}
            className={mergeClasses(
                classes.root,
                disabled && classes.disabled,
                required && classes.required,
                className
            )}>
            {children}
        </Label>
    );
};
