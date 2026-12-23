import React from 'react';
import type {
    IComboBoxProps,
    IComboBoxState,
    IAutofillProps,
    IButtonProps,
    ISelectableDroppableTextProps,
    IComboBox,
    IComboBoxOption
} from '@fluentui/react';
import { ComboBox, initializeComponentRef, KeyCodes, SelectableOptionMenuItemType } from '@fluentui/react';
import { UIHighlightMenuOption } from '../UIContextualMenu/UIHighlightMenuOption.js';
import './UIComboBox.scss';
import './Callout.scss';
import { UILoader } from '../UILoader/index.js';
import { UiIcons } from '../Icons.js';
import type { UIMessagesExtendedProps, InputValidationMessageInfo } from '../../helper/ValidationMessage/index.js';
import { getMessageInfo, MESSAGE_TYPES_CLASSNAME_MAP } from '../../helper/ValidationMessage/index.js';
import { labelGlobalStyle } from '../UILabel/index.js';
import { isDropdownEmpty, getCalloutCollisionTransformationPropsForDropdown } from '../UIDropdown/index.js';
import { CalloutCollisionTransform } from '../UICallout/index.js';
import { isHTMLInputElement, debounce } from '../../utilities/index.js';
import { REQUIRED_LABEL_INDICATOR } from '../types.js';

export {
    type IComboBoxOption as UIComboBoxOption,
    type ISelectableOption as UISelectableOption,
    type IComboBox as UIComboBoxRef,
    type IOnRenderComboBoxLabelProps as UIOnRenderComboBoxLabelProps,
    SelectableOptionMenuItemType as UISelectableOptionMenuItemType
} from '@fluentui/react';

export enum UIComboBoxLoaderType {
    /**
     * Loader within dropdown list
     */
    List = 'List',
    /**
     * Loader within input
     */
    Input = 'Input'
}

export interface UIComboBoxExternalSearchProps {
    /**
     * Label displayed in the dropdown when there are no available options.
     */
    noDataLabel?: string;

    /**
     * Callback triggered immediately when the user types in the input field.
     * Useful to clear data and show loader indicator.
     */
    onInputChange?: (query: string) => void;

    /**
     * Callback triggered after the user stops typing for the specified debounce duration.
     * This is where the external search should be performed.
     */
    onExternalSearch: (query: string) => void;

    /**
     * Delay in milliseconds between the last user input and triggering the external search.
     *
     * @default 500
     */
    debounceTime?: number;
}

export interface UIComboBoxProps extends IComboBoxProps, UIMessagesExtendedProps {
    wrapperRef?: React.RefObject<HTMLDivElement>;
    highlight?: boolean;
    useComboBoxAsMenuMinWidth?: boolean;
    // Default value for "openMenuOnClick" is "true"
    openMenuOnClick?: boolean;
    /**
     *
     */
    onRefresh?(): void;
    /**
     *
     */
    onHandleChange?(value: string | number): void;
    tooltipRefreshButton?: string;
    /**
     * Show loading indicator(s).
     * Supported places:
     * 1. List - loader within dropdown list
     * 2. Input - loader within input
     */
    isLoading?: boolean | UIComboBoxLoaderType[];
    isForceEnabled?: boolean;
    readOnly?: boolean;
    calloutCollisionTransformation?: boolean;
    /**
     * Determines whether the `key` property should be considered during search.
     * By default, only the `text` property of an option is considered.
     *
     * @default false
     */
    searchByKeyEnabled?: boolean;
    /**
     * Custom filter function to apply custom filtering logic on top of the default search.
     * Receives the current search term and an option, returning `true` if the option should be shown,
     * `false` to hide it, or `undefined` to apply the default search filtering behavior.
     */
    customSearchFilter?: (searchTerm: string, option: IComboBoxOption) => boolean | undefined;
    /**
     * Properties to support external (backend) search behavior in the ComboBox.
     */
    externalSearchProps?: UIComboBoxExternalSearchProps;
}
export interface UIComboBoxState {
    minWidth?: number;
    isListHidden?: boolean;
}

interface ComboboxItemInfo {
    index: number;
    option: IComboBoxOption;
}

// Interface of reference to base/'fluentui' component - we need read some properties directly from base component's state.
interface ComboBoxHoistedProps {
    hoisted: {
        selectedIndices: number[];
        currentOptions: IComboBoxOption[];
    };
}

interface ComboBoxRef extends IComboBox {
    state: IComboBoxState;
    props: UIComboBoxProps & ComboBoxHoistedProps;
    _comboBoxWrapper: React.RefObject<HTMLDivElement>;
}

/**
 * UIComboBox component.
 *
 * @exports
 * @class {UIComboBox}
 * @extends {React.Component<UIComboBoxProps, UIComboBoxState>}
 */
export class UIComboBox extends React.Component<UIComboBoxProps, UIComboBoxState> {
    // Default values for public component properties
    static defaultProps = { openMenuOnClick: true };
    // Reference to fluent ui combobox
    private readonly comboBox = React.createRef<ComboBoxRef>();
    private readonly comboboxDomRef = React.createRef<HTMLDivElement>();
    private readonly menuDomRef = React.createRef<HTMLDivElement>();
    private readonly selectedElement: React.RefObject<HTMLDivElement> = React.createRef();
    private query = '';
    private readonly ignoreOpenKeys: Array<string> = ['Meta', 'Control', 'Shift', 'Tab', 'Alt', 'CapsLock'];
    private isListHidden = false;
    private readonly calloutCollisionTransform = new CalloutCollisionTransform(this.comboboxDomRef, this.menuDomRef);
    private readonly onExternalSearchDebounce: (query: string) => void;
    private hiddenOptions: Array<string | number> = [];

    /**
     * Initializes component properties.
     *
     * @param {UIComboBoxProps} props
     */
    public constructor(props: UIComboBoxProps) {
        super(props);

        this.onInput = this.onInput.bind(this);
        this.reserQuery = this.reserQuery.bind(this);
        this.onResolveOptions = this.onResolveOptions.bind(this);
        this.onRenderItem = this.onRenderItem.bind(this);
        this.onRenderOption = this.onRenderOption.bind(this);
        this.onKeyDown = this.onKeyDown.bind(this);
        this.onClick = this.onClick.bind(this);
        this.handleRefreshButton = this.handleRefreshButton.bind(this);
        this.onPendingValueChanged = this.onPendingValueChanged.bind(this);
        this.onMultiSelectChange = this.onMultiSelectChange.bind(this);
        this.onScrollToItem = this.onScrollToItem.bind(this);
        this.setFocus = this.setFocus.bind(this);
        this.onRenderIcon = this.onRenderIcon.bind(this);
        this.onRenderList = this.onRenderList.bind(this);
        this.onInputValueChange = this.onInputValueChange.bind(this);
        this.onExternalSearchDebounce = debounce(
            (query: string) => this.props.externalSearchProps?.onExternalSearch?.(query),
            props.externalSearchProps?.debounceTime ?? 500
        );

        initializeComponentRef(this);

        this.state = {};
        this.collectHiddenOptionKeys(props.options);
    }

    /**
     * Method checks if the options or loading state have changed and a query exists, it updates the hidden options.
     *
     * @param nextProps - The incoming props to compare with current props.
     * @returns Always returns true to allow the component to re-render.
     */
    shouldComponentUpdate(nextProps: UIComboBoxProps): boolean {
        const propsDiffers = nextProps.options !== this.props.options;
        if (propsDiffers) {
            this.collectHiddenOptionKeys(nextProps.options);
        }
        if ((propsDiffers || this.isLoaderChanged(this.props.isLoading, nextProps.isLoading)) && this.query) {
            // Filter options
            this.updateHiddenOptions(nextProps.options, nextProps.isLoading);
        }
        return true;
    }

    /**
     * Called when component is rerendered.
     *
     * @param prevProps - Previous props to compare with current props.
     */
    componentDidUpdate(prevProps: UIComboBoxProps): void {
        const baseCombobox = this.comboBox.current;
        const isOpen = baseCombobox?.state.isOpen;
        if (
            isOpen &&
            this.props.multiSelect &&
            this.props.calloutCollisionTransformation &&
            prevProps.options.length !== this.props.options.length
        ) {
            window.requestAnimationFrame(() => {
                this.calloutCollisionTransform.applyTransformation();
            });
        }
    }

    /**
     * Checks if the loading state has changed between the previous and new loader values.
     *
     * @param prevLoader The previous loading state.
     * @param newLoader The new loading state.
     * @returns True if the loading state has changed.
     */
    private isLoaderChanged(
        prevLoader?: boolean | UIComboBoxLoaderType[],
        newLoader?: boolean | UIComboBoxLoaderType[]
    ): boolean {
        return !!prevLoader !== !!newLoader;
    }

    /**
     * Updates hidden options.
     *
     * @param opts Current combobox options
     * @param isLoading Current combobox loading state
     */
    private updateHiddenOptions(opts: IComboBoxOption[], isLoading?: boolean | UIComboBoxLoaderType[]): void {
        this.isListHidden = true;
        let currentGroup: IComboBoxOption | undefined;
        let isGroupVisible = false;
        const updateGroupVisibility = () => {
            if (currentGroup) {
                currentGroup.hidden = !isGroupVisible;
            }
        };
        for (const option of opts) {
            if (option.itemType === SelectableOptionMenuItemType.Header) {
                // Update visibility of previously processed group
                updateGroupVisibility();
                // Reset current group and visibility flag
                currentGroup = option;
                isGroupVisible = false;
            } else {
                // Handle selectable item
                let isVisible =
                    this.isLoaderApplied(UIComboBoxLoaderType.List, isLoading) ||
                    this.isOptionVisibleByQuery(option, this.query);
                if (this.hiddenOptions.includes(option.key)) {
                    isVisible = false;
                }
                option.hidden = !isVisible;
                if (this.isListHidden && !option.hidden) {
                    this.isListHidden = false;
                }
                // Groups should be visible if at least one item is visible within group
                isGroupVisible = isVisible || isGroupVisible;
            }
        }
        updateGroupVisibility();
    }

    /**
     * Determines whether an option should be hidden based on the current search query.
     * Applies a custom filter if `customSearchFilter` is provided, otherwise uses the default
     * search logic to match the `text` property (and `key` if `searchByKeyEnabled` is enabled).
     *
     * @param option - The option to evaluate for visibility.
     * @param query - The current search query string.
     * @returns `true` if the option should be hidden, `false` if it should be visible.
     */
    private isOptionVisibleByQuery(option: IComboBoxOption, query: string): boolean {
        let isVisible: boolean | undefined;
        if (this.props.customSearchFilter) {
            // Apply external custom search
            isVisible = this.props.customSearchFilter(query, option);
        }
        if (isVisible === undefined) {
            // Apply internal search
            isVisible = option.text.toLowerCase().includes(query);
            // Consider 'key' of option if property 'searchByKeyEnabled' is enabled
            if (this.props.searchByKeyEnabled && !isVisible) {
                isVisible = option.key.toString().toLowerCase().includes(query);
            }
        }
        return isVisible;
    }

    /**
     * Method prevents cursor from jumping to the end of input.
     *
     * @param {React.FormEvent<IComboBox>} event Combobox event object
     */
    private setCaretPosition(event: React.FormEvent<IComboBox>) {
        if (isHTMLInputElement(event.target)) {
            const input = event.target;
            const selectionEnd = input.selectionEnd;
            if (selectionEnd !== input.value.length) {
                window.requestAnimationFrame(() => {
                    input.selectionStart = selectionEnd;
                    input.selectionEnd = selectionEnd;
                });
            }
        }
    }

    /**
     * Method filters options and hides unmatched options.
     *
     * @param {React.FormEvent<IComboBox>} event Combobox event object
     */
    private onInput(event: React.FormEvent<IComboBox>): void {
        this.isListHidden = false;
        if (isHTMLInputElement(event.target)) {
            this.setCaretPosition(event);
            const input = event.target;
            this.query = input.value.trimStart().toLowerCase();
            // Filter options
            const baseCombobox = this.comboBox.current;
            if (baseCombobox) {
                this.updateHiddenOptions(baseCombobox.props.hoisted.currentOptions);
            }
        }
    }

    /**
     * Method opens menu when user clicks on Combobox (input or button).
     *
     * @param event
     */
    private onClick(event: React.FormEvent<IComboBox>): void {
        this.setCaretPosition(event);
        const baseCombobox = this.comboBox.current;
        const isOpen = baseCombobox?.state.isOpen;
        const isDisabled = this.props.disabled;
        if (this.props.openMenuOnClick && baseCombobox && !isOpen && !isDisabled) {
            baseCombobox.focus(true);
        }
    }

    /**
     * Method handles keydown event and does following.
     * 1. Fix for bug(in fluentui sources) regarding keyboard navigation when last item is not visible.
     * 2. Opens list when user enters any key.
     *
     * @param {React.FormEvent<HTMLInputElement>} event Keydown event
     */
    private onKeyDown(event: React.KeyboardEvent<HTMLInputElement>): void {
        let handled = false;
        const baseCombobox = this.comboBox.current;
        const isOpen = baseCombobox?.state.isOpen;
        if (event.which === KeyCodes.down || event.which === KeyCodes.up) {
            handled = this._setCyclingNavigation(event.which === KeyCodes.down);
        }
        if (handled) {
            // Do not handle keydown of combobox
            event.preventDefault();
            event.stopPropagation();
        } else if (!this.ignoreOpenKeys.includes(event.key) && baseCombobox && !isOpen) {
            // Open dropdown list on first key press instead of showing it right after focus
            baseCombobox.focus(true);
        }
    }

    /**
     * Method resets search query.
     */
    private reserQuery(): void {
        this.query = '';
        for (const option of this.props.options) {
            if (!this.hiddenOptions.includes(option.key)) {
                delete option.hidden;
            }
        }
        this.isListHidden = false;
        this.setState({
            isListHidden: this.isListHidden
        });
    }

    /**
     * Method called on combobox option resolvation.
     * We should not allow to add any custom option.
     *
     * @returns {IComboBoxOption[]} Array of combobox items.
     */
    private readonly onResolveOptions = (): IComboBoxOption[] => {
        return this.props.options;
    };

    /**
     * Default renderer for combobox item when highlight mode is enabled.
     * We should pass highlight query within props and avoid rendering if it is hidden.
     *
     * @param {IComboBoxOption} props Combobox item props.
     * @param {Function} defaultRender Combobox item default renderer.
     * @returns {JSX.Element | null} Element to render.
     */
    private readonly _onRenderItem = (
        props?: IComboBoxOption,
        defaultRender?: (props?: IComboBoxOption) => JSX.Element | null
    ): JSX.Element | null => {
        if (defaultRender && props) {
            // Use data for custom onRender functions
            props.data = this.query;
            if (props.title === undefined) {
                // Apply title by default if property not provided
                // In older fluent-ui versions it was applied by default, but behavior changed in version '8.66.2'
                props.title = props.text;
            }
            const selected = props.index !== undefined && this.getCurrentSelectedIndex() === props.index;
            return !props.hidden ? (
                <div
                    key={props.key}
                    ref={selected ? this.selectedElement : undefined}
                    className={`${selected ? 'ts-ComboBox--selected' : ''}`}>
                    {defaultRender(props)}
                </div>
            ) : null;
        }
        return null;
    };

    /**
     * Method called on combobox item render.
     * We should pass query to it and avoid rendering if it is hidden.
     *
     * @param {IComboBoxOption} props Combobox item props.
     * @param {Function} defaultRender Combobox item default renderer.
     * @returns {JSX.Element | null} Element to render.
     */
    private readonly onRenderItem = (
        props?: IComboBoxOption,
        defaultRender?: (props?: IComboBoxOption) => JSX.Element | null
    ): JSX.Element | null => {
        if (this.props.onRenderItem) {
            return this.props.onRenderItem(props, (modifiedProps = props) =>
                this._onRenderItem(modifiedProps, defaultRender)
            );
        }
        return this._onRenderItem(props, defaultRender);
    };

    /**
     * Method to get current selected index.
     *
     * @returns {number | undefined} Selected item index.
     */
    private readonly getCurrentSelectedIndex = (): number | undefined => {
        const baseCombobox = this.comboBox.current;
        if (!baseCombobox) {
            return undefined;
        }
        if (baseCombobox.state.currentPendingValueValidIndex !== -1) {
            return baseCombobox.state.currentPendingValueValidIndex;
        }
        return baseCombobox.props.hoisted.selectedIndices ? baseCombobox.props.hoisted.selectedIndices[0] : undefined;
    };

    /**
     * Return a value for the placeholder.
     *
     * @returns {string}
     */
    private readonly getPlaceholder = (): string => {
        if (this.props.placeholder) {
            return this.props.placeholder;
        } else {
            // That string should be translated
            return 'Search or select from dropdown';
        }
    };

    /**
     * Default renderer for combobox item's option/label when highlight mode is enabled.
     * We should use different componenet which support highlighting - 'ComboboxSearchOption'.
     *
     * @param {IComboBoxOption} props Combobox item props.
     * @param {Function} defaultRender Combobox item default renderer.
     * @returns {JSX.Element | null} Element to render.
     */
    private readonly _onRenderOption = (
        props?: IComboBoxOption,
        defaultRender?: (props?: IComboBoxOption) => JSX.Element | null
    ): JSX.Element | null => {
        if (props && props.itemType !== SelectableOptionMenuItemType.Header) {
            return <UIHighlightMenuOption text={props.text} query={this.query} />;
        }
        return defaultRender ? defaultRender(props) : null;
    };

    /**
     * Method called on combobox item's option/label render.
     * We should use different componenet which support highlighting - 'ComboboxSearchOption'.
     *
     * @param {IComboBoxOption} props Combobox item props.
     * @param {Function} defaultRender Combobox item default renderer.
     * @returns {JSX.Element | null} Element to render.
     */
    private readonly onRenderOption = (
        props?: IComboBoxOption,
        defaultRender?: (props?: IComboBoxOption) => JSX.Element | null
    ): JSX.Element | null => {
        if (this.props.onRenderOption) {
            return this.props.onRenderOption(props, this._onRenderOption.bind(this, props, defaultRender));
        }
        return this._onRenderOption(props, defaultRender);
    };

    /**
     * Method which determines what is next visible item - it is used to fix bug in fluentui sources..
     *
     * @param {number} index Current index.
     * @param {boolean} forward Dirrection to look up.
     * @returns {ComboboxItemInfo | null} Combobox item object.
     */
    private getNextVisibleItem(index: number, forward: boolean): ComboboxItemInfo | null {
        const limit = this.props.options.length;
        while (index >= 0 && index < limit) {
            if (this.props.options[index] && !this.props.options[index].hidden) {
                return {
                    option: this.props.options[index],
                    index
                };
            }
            index = index + (forward ? 1 : -1);
        }
        return null;
    }

    /**
     * Method is used as fix for bug(in fluentui sources) regarding keyboard navigation when last item is not visible.
     *
     * @param {boolean} forward Dirrection to look up.
     * @returns {boolean} Returs true if method changed navigation.
     */
    private _setCyclingNavigation(forward: boolean): boolean {
        const baseCombobox = this.comboBox.current as unknown as React.Component<IComboBoxProps, IComboBoxState> | null;
        if (baseCombobox && baseCombobox.state.currentPendingValueValidIndex >= 0) {
            // Check if there exists any visible item in that direction
            let index = baseCombobox.state.currentPendingValueValidIndex;
            const limit = this.props.options.length - 1;
            index = index + (forward ? 1 : -1);
            let option = this.getNextVisibleItem(index, forward);
            if (option) {
                // Item exists - no need for custom logic as we are fixing issue in base control
                return false;
            }
            // Item was not found - make circular navigation
            option = this.getNextVisibleItem(forward ? 0 : limit, forward);
            if (option) {
                // We fixed issue in base combobox control -
                //   when last item is not visible and we navigate it
                baseCombobox.setState({
                    currentPendingValueValidIndex: option.index,
                    currentPendingValue: option.option.text
                });
                return true;
            }
        }
        return false;
    }

    /**
     * Method for property 'useComboBoxAsMenuMinWidth' - method resolves current dropdown width and updates state with latest value.
     * 'minWidth' from state is used to set callout size in render.
     */
    private calculateMenuMinWidth(): void {
        const comboBoxWrapper = this.comboBox.current?._comboBoxWrapper.current;
        if (
            comboBoxWrapper &&
            this.props.useComboBoxAsMenuMinWidth &&
            comboBoxWrapper.clientWidth !== this.state.minWidth
        ) {
            this.setState({
                minWidth: comboBoxWrapper.clientWidth
            });
        }
    }

    /**
     * Method called only when property 'highlight' is true.
     * Method called after each value live change - we need recheck if there is any visible item after search is done.
     * 1. If there no any visible item - we hide menu callout.
     * 2. If there is any visible item - we show menu callout.
     *
     * @param option Selected option.
     * @param index Selected option's index.
     * @param value Text value entered in input.
     */
    private onPendingValueChanged(
        option?: IComboBoxOption | undefined,
        index?: number | undefined,
        value?: string | undefined
    ): void {
        if (this.state.isListHidden !== this.isListHidden) {
            this.setState({
                isListHidden: this.isListHidden
            });
        }
        if (this.props?.onPendingValueChanged) {
            this.props?.onPendingValueChanged(option, index, value);
        }
    }

    /**
     * Public method to close menu callout if it is open.
     */
    public dismissMenu(): void {
        if (this.comboBox.current) {
            this.comboBox.current.dismissMenu();
        }
    }

    /**
     * Public method to set the focus on the combo box.
     */
    public setFocus(): void {
        if (this.comboBox.current) {
            this.comboBox.current.focus();
        }
    }

    /**
     * Method called only when property 'onRefresh' has been defined.
     * It is called when click on the refresh buttonIcon.
     */
    private handleRefreshButton() {
        const baseCombobox = this.comboBox.current;

        if (this.props.useComboBoxAsMenuMinWidth) {
            this.calculateMenuMinWidth();
        }

        if (this.props.onRefresh) {
            this.props.onRefresh();
            baseCombobox?.focus(true);
        }
    }

    public handleChange: IComboBoxProps['onChange'] = (event, option): void => {
        if (option && this.props.onHandleChange) {
            this.props.onHandleChange(option.key);
        }
    };

    /**
     * Custom render function for the combo box dropdown list.
     *
     * This method handles following cases:
     * 1. If a loading state is active (as determined by `isLoaderApplied`), it renders a loading indicator.
     * 2. If no options are available and a `noDataLabel` is provided via `externalSearchProps`, it shows a "no data" message.
     *
     * @param props The rendering props for the selectable, droppable list.
     * @param defaultRender The default rendering function provided by the ComboBox component.
     * @returns A JSX element representing the rendered list.
     */
    private readonly onRenderList = (
        props?: ISelectableDroppableTextProps<IComboBox, IComboBox>,
        defaultRender?: (props?: ISelectableDroppableTextProps<IComboBox, IComboBox>) => JSX.Element | null
    ): JSX.Element | null => {
        const { onRenderList, externalSearchProps, options } = this.props;
        if (onRenderList) {
            return onRenderList(props, defaultRender);
        }
        const isLoading = this.isLoaderApplied(UIComboBoxLoaderType.List);
        if (isLoading) {
            const styles = {
                label: {
                    fontSize: '11px',
                    fontWeight: 'normal'
                }
            };

            return (
                <div className="option-loading">
                    <UILoader label="Loading" className="uiLoaderXSmall" labelPosition="right" styles={styles} />
                </div>
            );
        } else if (externalSearchProps?.noDataLabel && (!options.length || this.isListHidden)) {
            return <div className="option-no-data">{externalSearchProps.noDataLabel}</div>;
        }
        return defaultRender?.(props);
    };

    /**
     * Handle multiselect change by avoiding 'blur' event.
     * Problem is that blur event uses suggested value and toggles selection for it.
     *
     * @param {React.FormEvent<IComboBox>} event on change
     * @param {IComboBoxOption} option changed option
     * @param {number} index option index
     * @param {string} value changed value
     */
    private onMultiSelectChange(
        event: React.FormEvent<IComboBox>,
        option?: IComboBoxOption,
        index?: number,
        value?: string
    ): void {
        // Ignore toggle if change triggered by blur
        if (this.props.onChange && event.type !== 'blur') {
            this.props.onChange(event, option, index, value);
        }
    }

    /**
     * Method is used to fix bug in fluent ui.
     * Bug is for multiselect combobox - when keyboard navigation is used, then scrollbar position is not updated to make selected option visible in viewport.
     */
    private onScrollToItem(): void {
        // Multi select only
        const selectedElement = this.selectedElement.current;
        if (!this.props.multiSelect || !selectedElement) {
            return;
        }
        const offsetParent = selectedElement.offsetParent as HTMLElement;
        if (offsetParent) {
            const size = offsetParent.clientHeight;
            const scrollSize = offsetParent.scrollHeight;
            if (scrollSize > size) {
                const elementTop = selectedElement.offsetTop;
                const elementBottom = elementTop + selectedElement.clientHeight;
                const scrollTop = offsetParent.scrollTop;
                const scrollBottom = scrollTop + size;

                if (!(elementTop >= scrollTop && elementBottom <= scrollBottom)) {
                    // Outline node is not visible in viewport
                    const diff = elementBottom > scrollBottom ? elementBottom - scrollBottom : elementTop - scrollTop;
                    offsetParent.scrollTop = scrollTop + diff;
                }
            }
        }
    }

    /**
     * Method returns class names string depending on props and component state.
     *
     * @param {InputValidationMessageInfo} messageInfo Error/warning message if applied
     * @returns {string} Class names of root combobox element.
     */
    private getClassNames(messageInfo: InputValidationMessageInfo): string {
        const { readOnly, disabled } = this.props;
        const errorSuffix = messageInfo.message ? MESSAGE_TYPES_CLASSNAME_MAP.get(messageInfo.type) : undefined;
        let classNames = `ts-ComboBox${messageInfo.message ? ' ts-ComboBox--' + errorSuffix : ''}`;
        if (readOnly && !disabled) {
            classNames += ' ts-ComboBox--readonly';
        }
        if (disabled) {
            classNames += ' ts-ComboBox--disabled';
        }
        if (isDropdownEmpty(this.props)) {
            classNames += ' ts-ComboBox--empty';
        }
        return classNames;
    }

    /**
     * Method returns properties for Autofill component(combobox's inner compnent for text input).
     * Method handles 'highlight' and 'readOnly' properties.
     *
     * @returns {IAutofillProps} Properties for Autofill component.
     */
    private getAutofillProps(): IAutofillProps {
        const { highlight, readOnly, disabled } = this.props;
        const autofill: IAutofillProps = {};
        // Handle search highligh
        if (highlight) {
            autofill.onKeyDownCapture = this.onKeyDown;
        }
        const tabIndex = 'tabIndex' in this.props ? this.props.tabIndex : undefined;
        // Handle readOnly property
        if (readOnly && !disabled) {
            autofill.readOnly = readOnly;
            autofill.tabIndex = tabIndex;
            // Adjust aria attributes for readonly
            autofill['aria-disabled'] = undefined;
            autofill['aria-readonly'] = true;
        } else if (disabled) {
            autofill.disabled = undefined;
            autofill.readOnly = true;
            autofill.tabIndex = tabIndex;
        }
        // This is a workaround for FluentUI not handling aria-invalid correctly for a ComboBox.
        // For the time being we add logic here to set aria-invalid based on the presence of
        // an errorMessage.
        autofill['aria-invalid'] = this.props.errorMessage !== undefined && this.props.errorMessage !== '';
        return autofill;
    }

    /**
     * Method returns if loader should be displayed for passed type.
     *
     * @param type Loader's place
     * @param isLoading Current combobox loading state
     * @returns True if loader should be displayed for passed type.
     */
    private isLoaderApplied(type: UIComboBoxLoaderType, isLoading = this.props.isLoading): boolean {
        if (Array.isArray(isLoading)) {
            return isLoading.includes(type);
        }
        // Boolean value matches List option
        return !!isLoading && type === UIComboBoxLoaderType.List;
    }

    /**
     * Method renders dropdown expand icon.
     * Overwritten renderer to replace expand icon with loader when combobox has laoding property set.
     *
     * @param props Button properties
     * @param defaultRender Default icon renderer
     * @returns React element to render.
     */
    private onRenderIcon(
        props?: IButtonProps,
        defaultRender?: (props?: IButtonProps) => JSX.Element | null
    ): JSX.Element | null {
        if (this.isLoaderApplied(UIComboBoxLoaderType.Input)) {
            const styles = {
                label: {
                    fontSize: '11px',
                    fontWeight: 'normal'
                }
            };

            return <UILoader className="uiLoaderXSmall" labelPosition="right" styles={styles} />;
        }
        return defaultRender?.(props) ?? null;
    }

    /**
     * Called when the user types in to the input of the combo box.
     *
     * @param text The current input value typed by the user.
     */
    private onInputValueChange(text: string): void {
        const { onInputValueChange, externalSearchProps } = this.props;
        // Call external cb from props
        onInputValueChange?.(text);
        if (externalSearchProps) {
            const { onExternalSearch, onInputChange } = externalSearchProps;
            onInputChange?.(text);
            if (onExternalSearch) {
                this.onExternalSearchDebounce(text);
            }
        }
    }

    /**
     * Collects and stores the keys of all hidden combo box options.
     *
     * @param options The list of combo box options to scan for hidden entries.
     */
    private collectHiddenOptionKeys(options: IComboBoxOption[]): void {
        this.hiddenOptions = [];
        for (const option of options) {
            if (option.hidden) {
                this.hiddenOptions.push(option.key);
            }
        }
    }

    /**
     * @returns {JSX.Element}
     */
    render(): JSX.Element {
        const messageInfo = getMessageInfo(this.props);
        let disabled = this.props.isForceEnabled ? false : !this.props.options.length;
        if (this.props.readOnly) {
            disabled = true;
        }
        return (
            <div ref={this.props.wrapperRef} className={this.getClassNames(messageInfo)}>
                <ComboBox
                    componentRef={this.comboBox}
                    ref={this.comboboxDomRef}
                    disabled={disabled}
                    iconButtonProps={{
                        iconProps: {
                            iconName: UiIcons.ArrowDown
                        },
                        onRenderIcon: this.onRenderIcon
                    }}
                    styles={{
                        callout: {
                            boxShadow: 'var(--ui-box-shadow-small)'
                        },
                        label: {
                            ...labelGlobalStyle,
                            ...(this.props.disabled && {
                                opacity: '0.4'
                            }),
                            ...(this.props.required && {
                                selectors: {
                                    '::after': {
                                        content: REQUIRED_LABEL_INDICATOR,
                                        color: 'var(--vscode-inputValidation-errorBorder)',
                                        paddingRight: 12
                                    }
                                }
                            })
                        },

                        errorMessage: [messageInfo.style]
                    }}
                    {...this.props}
                    calloutProps={{
                        calloutMaxHeight: 200,
                        popupProps: {
                            ref: this.menuDomRef
                        },
                        className: 'ts-Callout ts-Callout-Dropdown',
                        styles: {
                            ...(this.props.useComboBoxAsMenuMinWidth && {
                                calloutMain: {
                                    minWidth: this.state.minWidth,
                                    display:
                                        this.state.isListHidden && !this.props.externalSearchProps?.noDataLabel
                                            ? 'none'
                                            : undefined
                                }
                            })
                        },

                        ...this.props.calloutProps,
                        ...getCalloutCollisionTransformationPropsForDropdown(this, this.calloutCollisionTransform)
                    }}
                    {...(this.props.highlight && {
                        onInput: this.onInput,
                        onMenuDismissed: this.reserQuery,
                        onResolveOptions: this.onResolveOptions,
                        onRenderItem: this.onRenderItem,
                        onRenderOption: this.onRenderOption,
                        placeholder: this.getPlaceholder(),
                        onPendingValueChanged: this.onPendingValueChanged
                    })}
                    autofill={this.getAutofillProps()}
                    {...(this.props.useComboBoxAsMenuMinWidth && {
                        // Use 'onMenuOpen', because there can be dynamic size of combobox
                        onMenuOpen: this.calculateMenuMinWidth.bind(this)
                    })}
                    {...(this.props.openMenuOnClick && {
                        onClick: this.onClick.bind(this)
                    })}
                    {...(this.props.onRefresh && {
                        onMenuOpen: this.handleRefreshButton,
                        onChange: this.handleChange
                    })}
                    onRenderList={this.onRenderList}
                    {...(this.props.multiSelect && {
                        onScrollToItem: this.onScrollToItem,
                        ...(this.props.onChange && {
                            onChange: this.onMultiSelectChange
                        })
                    })}
                    errorMessage={messageInfo.message}
                    onInputValueChange={this.onInputValueChange}
                />
            </div>
        );
    }
}
