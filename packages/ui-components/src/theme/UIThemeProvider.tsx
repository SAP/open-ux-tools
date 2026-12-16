import React from 'react';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';

export interface UIThemeProviderProps {
    children: React.ReactNode;
}

/**
 * Wraps FluentProvider for FluentUI v9 components.
 * Place once at the app root alongside the existing initTheme() call.
 * Actual visual theming comes from VSCode CSS variables; this provider
 * satisfies v9's Griffel CSS injection context requirement.
 */
export const UIThemeProvider = ({ children }: UIThemeProviderProps): JSX.Element => {
    return <FluentProvider theme={webLightTheme}>{children}</FluentProvider>;
};
