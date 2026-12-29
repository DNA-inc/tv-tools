import { ListBase } from './ListBase';
import { placeListWindow } from './listWindow';
import type { ListVisibleElements, RenderData } from './types';

/**
 * Shared basic and animated placement for lists whose window position is a
 * pure function of the focused data index.
 *
 * Subclasses choose the anchor (`leadingSlots`) and how far the window has
 * scrolled (`virtualOffset`). Padding slots, whose data index is outside the
 * array, send focus and key movement to the nearest real item.
 */
export abstract class WindowList<
	T,
	ListConfiguration extends Record<string, unknown>,
	VisibleElements extends ListVisibleElements = number,
> extends ListBase<T, ListConfiguration, VisibleElements> {
	/**
	 * Slots rendered before the anchor item in the initial window.
	 */
	protected abstract leadingSlots(): number;

	/**
	 * How many item-sized steps the window has scrolled at this data index.
	 */
	protected abstract virtualOffset(index: number): number;

	/**
	 * Pixels per scrolled item in animated mode.
	 */
	protected abstract itemScroll(): number;

	public override moveBy(diff: number, fromId?: string) {
		if (fromId) {
			const from = this.getAllElements().find(({ id }) => id === fromId);
			if (from) {
				// An index outside the reachable range stands in for the
				// nearest reachable item. While looping, a negative index
				// is a real wrapped item and is kept.
				this.dataIndex = this.clampDataIndex(from.dataIndex);
			}
		}
		return this.moveTo(this.dataIndex + diff);
	}

	protected override initializeRenderData(): RenderData<T> {
		const renderData = this.renderAt(0);
		// Index 0 can sit behind empty padding. Remember that child so the
		// container focuses it instead of the first, hidden slot.
		const initial = renderData.elements.find(
			(element) => element.dataIndex === this.dataIndex,
		);
		if (initial) {
			this.focus.preferChild(initial.id);
		}
		return renderData;
	}

	protected override move(newIndex: number): RenderData<T> {
		return this.renderAt(newIndex);
	}

	protected override getOnFocusForElement(id: string) {
		const existing = this.focusListeners.get(id);
		if (existing) {
			return existing;
		}
		const listener = (targetId: string) => {
			if (targetId !== id) {
				return;
			}
			const element = this.getAllElements().find(
				(entry) => entry.id === id,
			);
			if (!element) {
				return;
			}
			const index = this.clampDataIndex(element.dataIndex);
			if (index !== this.dataIndex) {
				this.moveTo(index);
				return;
			}
			// Focus landed on the padding for the item that is already current.
			if (element.dataIndex !== index) {
				this.focusChildOfDataIndex(index);
			}
		};
		this.focusListeners.set(id, listener);
		return listener;
	}

	private renderAt(index: number): RenderData<T> {
		const placed = placeListWindow({
			count: this.visibleElementCount(),
			virtualOffset: this.virtualOffset(index),
			leadingSlots: this.leadingSlots(),
			scroll: this.itemScroll(),
			animated: this.isAnimated(),
		});
		return {
			baseOffset: placed.baseOffset,
			previousArrow: index > this.dataStart(),
			nextArrow: index < this.dataLength() - 1,
			elements: placed.slots.map((slot, i) => {
				const id = `${this.c.id}-${i}`;
				return {
					id,
					item: this.dataAt(slot.dataIndex),
					dataIndex: slot.dataIndex,
					offset: slot.offset,
					onFocus: this.getOnFocusForElement(id),
				};
			}),
		};
	}
}
