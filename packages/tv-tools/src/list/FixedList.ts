import { WindowList } from './WindowList';

/**
 * Slots rendered on each side of the single focused slot.
 * The mounted element count is `before + after + 1`.
 */
export type FixedListVisibleElements = {
	before: number;
	after: number;
};

/**
 * Keeps the focused item in one slot and scrolls on every move.
 *
 * `visibleElements.before` items are rendered before the focus and
 * `visibleElements.after` items after it. At either end the missing
 * neighbors stay mounted as empty elements, so the focus slot does not move.
 */
export class FixedList<T> extends WindowList<
	T,
	{
		/**
		 * Pixels per item. Animated mode translates the strip by this amount
		 * on every move. Basic mode keeps the strip at offset 0 and rotates
		 * data through the elements.
		 */
		scroll: number;
	},
	FixedListVisibleElements
> {
	protected leadingSlots(): number {
		return this.c.visibleElements.before;
	}

	protected itemScroll(): number {
		return this.c.config.scroll;
	}

	/**
	 * Each index scrolls by one item. The window starts `before` slots behind
	 * the focused item.
	 */
	protected virtualOffset(index: number): number {
		return index;
	}
}
