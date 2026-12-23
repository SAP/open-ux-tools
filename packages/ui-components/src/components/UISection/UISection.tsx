import React from 'react';

import './UISection.scss';

export const UISectionLayout = {
    Standard: 'standard',
    Extended: 'extended'
} as const;
export type UISectionLayout = (typeof UISectionLayout)[keyof typeof UISectionLayout];

export interface UISectionProps {
    title?: string;
    height?: string;
    className?: string;
    hidden?: boolean;
    // Default Standard
    layout?: UISectionLayout;
    collapsible?: boolean;
    // Default true
    scrollable?: boolean;
    // No padding or margin
    cleanPadding?: boolean;
    // DOM ref reference
    rootRef?: React.RefObject<HTMLDivElement>;
    // Scroll event
    onScroll?: () => void;
}

/**
 * Section Component.
 *
 * @exports
 * @class {UISection}
 * @extends {React.Component<UISectionProps>}
 */
export class UISection extends React.Component<UISectionProps & Readonly<{ children?: React.ReactNode }>> {
    private onScroll(): void {
        if (this.props.onScroll) {
            this.props.onScroll();
        }
    }

    /**
     * @returns {React.ReactElement}
     */
    render(): React.ReactElement {
        const {
            title,
            height,
            className,
            hidden,
            layout: layoutProp,
            collapsible: _collapsible,
            scrollable,
            cleanPadding,
            rootRef,
            onScroll: _onScroll,
            children,
            ...restProps
        } = this.props;
        const isScrollable = scrollable === undefined || scrollable;
        const style: React.CSSProperties = {};
        const layout = layoutProp ?? UISectionLayout.Standard;
        if ('height' in this.props) {
            style.height = height;
        }
        return (
            <div
                {...restProps}
                className={`section${className ? ' ' + className : ''} section--${layout}${
                    isScrollable ? ' section--scrollable' : ''
                }${cleanPadding ? ' section--clean' : ''}${hidden ? ' section--hidden' : ''}`}
                style={style}
                ref={rootRef}>
                {title && (
                    <div className="section__header">
                        <div>
                            <span className="section__header__title ui-medium-header">{title}</span>
                        </div>
                    </div>
                )}
                <div className="section__body" onScroll={this.onScroll.bind(this)}>
                    {children}
                </div>
            </div>
        );
    }
}
