import { WindowList } from './WindowList';

/**
 * One slot before the navigatable window.
 * The usual window is `navigatableElements + 2 === visibleElements`:
 * this look-behind slot, the navigatable slots, and one look-ahead slot.
 */
const LOOK_BEHIND = 1;

/**
 * Scrolls while focus stays on the first navigatable item, then walks focus
 * toward the last item once that item has entered the navigatable window.
 *
 * Forward keeps the focused item in place and scrolls until the last data
 * item sits on the last navigatable slot. Further forward movement leaves
 * the window where it is and moves focus toward that item.
 * Backward moves focus back to the first navigatable slot, then scrolls.
 */
export class FirstToEndList<T> extends WindowList<
	T,
	{
		/**
		 * How many slots after the look-behind slot can hold focus.
		 * The usual size is navigatableElements + 2 === visibleElements.
		 */
		navigatableElements: number;
		/**
		 * Pixels per item. Animated mode translates the strip by this amount
		 * on every scrolled step. Basic mode keeps the strip at offset 0 and
		 * rotates data through the elements.
		 */
		scroll: number;
	}
> {
	protected leadingSlots(): number {
		return LOOK_BEHIND;
	}

	protected itemScroll(): number {
		return this.c.config.scroll;
	}

	/**
	 * The window scrolls through indexes up to and including the step that
	 * brings the last item into the navigatable window. That index is
	 * `length - navigatableElements`. Later indexes only move focus.
	 * While looping, that length is the safe integer range, so the end zone
	 * sits at the top of that range and every smaller index still scrolls.
	 */
	protected virtualOffset(index: number): number {
		const lastScrollingIndex = Math.max(
			0,
			this.dataLength() - this.c.config.navigatableElements,
		);
		return Math.min(index, lastScrollingIndex);
	}
}
