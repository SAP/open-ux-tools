import React from 'react';

import { Link, makeStyles, mergeClasses } from '@fluentui/react-components';

export interface UILinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'onClick' | 'href'> {
    secondary?: boolean;
    children?: React.ReactNode;
    href?: string;
    disabled?: boolean;
    underline?: boolean;
    className?: string;
    onClick?: React.MouseEventHandler<HTMLAnchorElement | HTMLButtonElement | HTMLElement>;
}

const useStyles = makeStyles({
    primary: {
        color: 'var(--vscode-textLink-foreground)',
        textDecorationLine: 'underline',
        ':hover': {
            color: 'var(--vscode-textLink-activeForeground)',
            textDecorationLine: 'none'
        },
        ':active': {
            color: 'var(--vscode-textLink-activeForeground)',
            outline: 'none'
        },
        ':focus': {
            color: 'var(--vscode-textLink-activeForeground)',
            outline: 'none'
        }
    },
    primaryNoUnderline: {
        textDecorationLine: 'none',
        ':hover': {
            textDecorationLine: 'underline'
        }
    },
    secondary: {
        color: 'var(--vscode-foreground)',
        textDecorationLine: 'underline',
        ':hover': {
            color: 'var(--vscode-foreground)',
            textDecorationLine: 'none'
        },
        ':active': {
            color: 'var(--vscode-foreground)',
            outline: 'none'
        }
    },
    secondaryNoUnderline: {
        textDecorationLine: 'none',
        ':hover': {
            textDecorationLine: 'underline'
        }
    },
    disabled: {
        opacity: '0.4'
    }
});

export const UILink = ({
    secondary,
    children,
    href,
    disabled,
    underline,
    className,
    onClick,
    ...restProps
}: UILinkProps): JSX.Element => {
    const classes = useStyles();
    const isSecondary = secondary === true;
    const hasUnderline = underline !== false;
    return (
        <Link
            {...restProps}
            href={href}
            disabled={disabled}
            className={mergeClasses(
                isSecondary ? classes.secondary : classes.primary,
                !hasUnderline && (isSecondary ? classes.secondaryNoUnderline : classes.primaryNoUnderline),
                disabled && classes.disabled,
                className
            )}
            onClick={onClick}>
            {children}
        </Link>
    );
};
