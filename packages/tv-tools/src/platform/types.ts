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
