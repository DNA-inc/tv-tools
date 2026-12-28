/**
 * Options for moving focus to a component.
 * `preventScroll` asks the platform not to scroll the focused view into view.
 */
export type FocusOptions = {
	preventScroll?: boolean;
};

/**
 * View that can take focus.
 * A platform adapter implements this for a real node.
 * Pointer handling stays on that adapter.
 */
export interface Focusable {
	/** Move focus to this view. */
	focus(options?: FocusOptions): void;
	/** Set the id the focus manager uses for this view. */
	setFocusId(id: string): void;
	/** Set the tab order index for this view. */
	setTabIndex(index: number): void;
}

/**
 * Caret position reported by a text input.
 * `start` and `end` are null when the platform has no selection.
 */
export type TextSelection = {
	start: number | null;
	end: number | null;
	direction: 'forward' | 'backward' | 'none';
};

/**
 * Key event forwarded by a text input.
 * The platform copies `keyCode` and `code` from the host event.
 */
export type TextInputKeyEvent = {
	keyCode?: number;
	code?: string;
	preventDefault: () => void;
	stopPropagation: () => void;
};

/**
 * Notifications a text input sends while the core is subscribed.
 */
export type TextInputHandlers = {
	blur?: () => void;
	select?: () => void;
	keydown?: (event: TextInputKeyEvent) => void;
	keyup?: (event: TextInputKeyEvent) => void;
	change?: () => void;
	input?: () => void;
};

/**
 * Editable text field.
 * A platform adapter implements this for a real input.
 */
export interface TextInput {
	/** Current text value. */
	getValue(): string;
	/** Placeholder shown when the value is empty. */
	getPlaceholder(): string;
	/** Whether the field masks its value. */
	isPassword(): boolean;
	/** Whether this field currently has platform focus. */
	isActive(): boolean;
	/** Caret and selection. */
	getSelection(): TextSelection;
	/** Move platform focus to this field. */
	focus(): void;
	/**
	 * Replace the text value.
	 * @param value - next value
	 */
	setValue(value: string): void;
	/**
	 * Move the caret to an index.
	 * @param index - character index
	 */
	setCaret(index: number): void;
	/**
	 * Tell listeners the value or caret changed.
	 * @param kind - `input` after an edit, `select` after a caret move
	 */
	notify(kind: 'input' | 'select'): void;
	/**
	 * Subscribe to field events.
	 * @param handlers - callbacks for the field
	 * @returns a function that removes the subscription
	 */
	subscribe(handlers: TextInputHandlers): () => void;
}
