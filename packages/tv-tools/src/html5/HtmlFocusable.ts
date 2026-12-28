import type { FocusOptions, Focusable } from '../platform/types';

/**
 * Pointer callbacks for an HTML focus target.
 * `onPress` handles a primary click. `onMouseOver` handles the pointer entering.
 */
export type HtmlFocusableHandlers = {
	onPress: () => boolean;
	onMouseOver: () => void;
};

/**
 * HTMLElement adapter for {@link Focusable}.
 * Owns click and mouseover for the element.
 */
export class HtmlFocusable implements Focusable {
	public constructor(
		private readonly element: HTMLElement,
		private readonly handlers: HtmlFocusableHandlers,
	) {
		this.element.addEventListener('click', this.onClick);
		this.element.addEventListener('mouseover', this.onMouseOver);
	}

	/**
	 * Move DOM focus to the element.
	 * @param options - optional focus options
	 */
	public focus(options?: FocusOptions) {
		this.element.focus(options);
	}

	/**
	 * Copy the focus id onto the element.
	 * @param id - focus id
	 */
	public setFocusId(id: string) {
		this.element.id = id;
	}

	/**
	 * Copy the tab index onto the element.
	 * @param index - tab index
	 */
	public setTabIndex(index: number) {
		this.element.tabIndex = index;
	}

	/**
	 * Remove the pointer listeners.
	 */
	public destroy() {
		this.element.removeEventListener('click', this.onClick);
		this.element.removeEventListener('mouseover', this.onMouseOver);
	}

	private onClick = (event: MouseEvent) => {
		if (event.button === 0 && this.handlers.onPress()) {
			event.preventDefault();
			event.stopPropagation();
		}
	};

	private onMouseOver = () => {
		this.handlers.onMouseOver();
	};
}
