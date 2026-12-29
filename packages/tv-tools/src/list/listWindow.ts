import { nonNegativeMod } from '../utils/nonNegativeMod';

/**
 * Where one rendered slot reads its item from, and how far it is shifted
 * so a recycled element stays in the scrolling strip.
 */
export type ListWindowSlot = {
	dataIndex: number;
	offset: number;
};

/**
 * Places items into a fixed set of element slots.
 *
 * `virtualOffset` is how many steps the window has scrolled from its initial
 * layout. `leadingSlots` is how many slots sit before the anchor item in that
 * layout, so the initial data index of a slot is `slot - leadingSlots`.
 *
 * Basic mode writes those data indices straight through and leaves the strip
 * at offset 0. Animated mode recycles elements the same way as BasicList:
 * the first non-negative `virtualOffset` remainder slots jump forward by one
 * page. A page is `count` items, and the strip translates by
 * `-virtualOffset * scroll`. The remainder stays non-negative so a negative
 * offset still shows the same items as basic mode.
 */
export function placeListWindow({
	count,
	virtualOffset,
	leadingSlots,
	scroll,
	animated,
}: {
	count: number;
	virtualOffset: number;
	leadingSlots: number;
	scroll: number;
	animated: boolean;
}): { baseOffset: number; slots: ListWindowSlot[] } {
	if (!animated) {
		const dataOffset = virtualOffset - leadingSlots;
		return {
			baseOffset: 0,
			slots: Array.from({ length: count }, (_, slot) => ({
				dataIndex: slot + dataOffset,
				offset: 0,
			})),
		};
	}

	// Base page is the smallest page of data. A page rotates every element.
	const basePage = Math.floor(virtualOffset / count);
	// How many elements at the start belong to the next page.
	const newPageUpTo = nonNegativeMod(virtualOffset, count) - 1;
	return {
		baseOffset: -virtualOffset * scroll,
		slots: Array.from({ length: count }, (_, slot) => {
			const page = newPageUpTo >= slot ? basePage + 1 : basePage;
			return {
				dataIndex: page * count + slot - leadingSlots,
				offset: page * count * scroll,
			};
		}),
	};
}
