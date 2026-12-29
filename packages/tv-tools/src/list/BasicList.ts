import { nonNegativeMod } from '../utils/nonNegativeMod';
import { ListBase } from './ListBase';
import type { RenderData } from './types';

/**
 * Parameters required to calculate the new data window
 * and the positions of elements.
 */
type MoveParams = {
	newIndex: number;
	dataOffset: number;
	listOffset: number;
	firstScroll: number;
	scroll: number;
	navigatableCount: number;
	looping: boolean;
	startIndex: number;
};

/**
 * The data for rendering and for calculation which element
 * should render which data.
 */
type MoveResult = {
	listOffset: number;
	dataOffset: number;
};

/**
 * Moving in the list forward (right/down).
 */
function baseForward({
	newIndex,
	dataOffset,
	firstScroll,
	navigatableCount,
	looping,
}: MoveParams): MoveResult {
	const newDataOffset =
		// Are we at the edge of movement?
		newIndex - dataOffset >= navigatableCount
			? // Then we need to calculate new data offset
				dataOffset + (newIndex - navigatableCount - dataOffset + 1)
			: // Otherwise we do not move data, only change focused element
				dataOffset;
	return {
		listOffset:
			// A looping list is already scrolled, including at index 0.
			// Forward cannot reach the start index, so the first scroll stays.
			// Otherwise scroll once data has moved, or when the focus reaches
			// the last navigatable slot.
			looping || dataOffset > 0 || newIndex >= navigatableCount - 1
				? // Without animation we only the first scroll and then rotate data
					firstScroll
				: 0,
		dataOffset: newDataOffset,
	};
}

/**
 * Moving in the list backward (left/up).
 */
function baseBackward({
	newIndex,
	dataOffset,
	firstScroll,
	listOffset,
	looping,
	startIndex,
}: MoveParams): MoveResult {
	const newDataOffset =
		// Are we at the edge of movement?
		newIndex <= dataOffset
			? // Then we need to calculate new data offset
				dataOffset - (dataOffset - newIndex + 1)
			: // Otherwise we do not move data, only change focused element
				dataOffset;
	return {
		// Looping clears the scroll only at the bottom of the integer range.
		// Otherwise we remove the scroll when we return to the start, or we
		// keep it at 0 if it is 0 (a partial scroll that returns).
		listOffset: looping
			? newIndex === startIndex
				? 0
				: firstScroll
			: newIndex === 0 || listOffset === 0
				? 0
				: firstScroll,
		dataOffset: looping ? newDataOffset : Math.max(newDataOffset, 0),
	};
}

/**
 * Adjustment of list offset when the list is animated.
 */
function animate(baseMove: (move: MoveParams) => MoveResult) {
	return function (move: MoveParams) {
		const base = baseMove(move);
		return {
			listOffset:
				// We scroll if the base scrolls
				base.listOffset > 0
					? // And the scroll is always first and by amount of data offset
						move.firstScroll + base.dataOffset * move.scroll
					: 0,
			dataOffset: base.dataOffset,
		};
	};
}

const animateForward = animate(baseForward);
const animateBackward = animate(baseBackward);

export class BasicList<T> extends ListBase<
	T,
	{
		/**
		 * The number of elements which are focusable. The rule of thumb is usually
		 * navigatableElements + 2 === visibleElements
		 */
		navigatableElements: number;
		scrolling: {
			/**
			 * The number of pixels by which to scroll from the 0.
			 */
			first: number;
			/**
			 * The number of pixels bu which to scroll in all other scroll movements.
			 */
			other: number;
		};
	}
> {
	protected override initializeRenderData(): RenderData<T> {
		if (!this.isLooping()) {
			return super.initializeRenderData();
		}
		// Index 0 is already scrolled by one look-behind slot. Focus sits on
		// slot 1 and scrolling.first is applied. The forward pin is wider
		// than that slot, so seeding it would park item 0 at the end.
		const dataOffset = -1;
		const { first, other } = this.c.config.scrolling;
		const renderData = this.renderWindow(
			0,
			dataOffset,
			this.isAnimated() ? first + dataOffset * other : first,
		);
		const initial = renderData.elements.find(
			(element) => element.dataIndex === this.dataIndex,
		);
		if (initial) {
			this.focus.preferChild(initial.id);
		}
		return renderData;
	}

	/**
	 * Calculates the new render data for the new data index.
	 */
	protected override move(newIndex: number): RenderData<T> {
		// Get the function that should do the calculation
		const moveFunction = this.getMoveFunction(newIndex);
		// Calculate data offset and list scroll
		const moveResult = moveFunction({
			newIndex: newIndex,
			dataOffset: Math.min(
				...this.renderData.elements.map(({ dataIndex }) => dataIndex),
			),
			listOffset: this.renderData.baseOffset,
			firstScroll: this.c.config.scrolling.first,
			scroll: this.c.config.scrolling.other,
			navigatableCount: this.c.config.navigatableElements,
			looping: this.isLooping(),
			startIndex: this.dataStart(),
		});
		return this.renderWindow(
			newIndex,
			moveResult.dataOffset,
			moveResult.listOffset,
		);
	}

	/**
	 * Places data into the mounted slots for one window.
	 */
	private renderWindow(
		newIndex: number,
		dataOffset: number,
		listOffset: number,
	): RenderData<T> {
		const isAnimated = this.isAnimated();
		const length = this.visibleElementCount();
		// Base page is the smallest page of data, the page means rotating
		// the elements to the next data.
		const basePage = Math.floor(dataOffset / length);
		// How many elements at the start will be one page higher then
		// the rest. The remainder is non-negative so a negative offset
		// recycles onto the same items as basic mode.
		const newPageUpTo = nonNegativeMod(dataOffset, length) - 1;
		const elements = [];
		for (let i = 0; i < length; i++) {
			// Page for the element for animated
			const page = newPageUpTo >= i ? basePage + 1 : basePage;
			// DataIndex for basic behavior
			const dataIndex = isAnimated ? page * length + i : i + dataOffset;
			const id = `${this.c.id}-${i}`;
			elements.push({
				id,
				item: this.dataAt(dataIndex),
				dataIndex,
				offset: isAnimated
					? page *
						(this.c.visibleElements * this.c.config.scrolling.other)
					: 0,
				onFocus: this.getOnFocusForElement(id),
			});
		}
		return {
			elements,
			// The strip moves opposite the content scroll.
			baseOffset: -listOffset,
			previousArrow: newIndex > this.dataStart(),
			nextArrow: newIndex < this.dataLength() - 1,
		};
	}

	/**
	 * Returns a function to use for calculation based on the list configuration
	 * and the direction of movement.
	 */
	protected getMoveFunction(index: number) {
		if (this.isAnimated()) {
			return index > this.dataIndex ? animateForward : animateBackward;
		}
		return index > this.dataIndex ? baseForward : baseBackward;
	}
}
