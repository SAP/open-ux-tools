import * as React from 'react';

import './UIToolbar.scss';

export interface UIColumnProps {
    children: React.ReactNode;
    className?: string;
}

export const UIToolbarColumn: React.FC<UIColumnProps> = (props: UIColumnProps) => {
    const { className, children, ...restProps } = props;
    return (
        <div {...restProps} className={'ui-toolbar__column ' + className}>
            <div className="ui-toolbar__column__content">{children}</div>
        </div>
    );
};
