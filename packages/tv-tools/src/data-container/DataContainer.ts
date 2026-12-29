import type { FocusContainer } from '../focus';
import { EventListener } from '../utils/EventListener';
import { Performance } from '../utils/Performance';
import { clamp } from '../utils/clamp';
import type {
	DataContainerBehavior,
	DataContainerSetup,
	RenderDataBase,
	RenderDataElementBase,
} from './types';

export abstract class DataContainer<
	T,
	RenderData extends RenderDataBase,
	DataContainerConfiguration extends Record<string, unknown>,
	Setup extends DataContainerSetup<T, DataContainerConfiguration>,
> implements DataContainerBehavior<T, RenderData> {
	/**
	 * Handles listeners to events and their management.
	 */
	protected events = new EventListener<{
		dataIndex: number;
		renderData: RenderData;
	}>();

	/**
	 * Stores focus listeners for the elements.
	 */
	protected focusListeners = new Map<string, (targetId: string) => void>();

	/**
	 * Render data that contain the information of what should be rendered.
	 */
	protected renderData: RenderData;

	/**
	 * The current index to data.
	 */
	protected dataIndex = 0;

	public constructor(
		/**
		 * FocusContainer that is rendered at the base of the container and provides focus
		 * functionality for the container.
		 */
		protected focus: FocusContainer,
		/**
		 * Configuration of the container.
		 */
		protected c: Setup,
		/**
		 * The data that should be rendered.
		 * Read it through dataAt, dataLength, and dataStart. Lists override
		 * those when the same items repeat in both directions.
		 */
		private data: T[],
	) {
		// Creates the initial render data.
		this.renderData = this.initializeRenderData();
		// Move to the initial index with a moveTo function to reuse
		// the calculations.
		if (typeof c.initialIndex === 'number' && c.initialIndex > 0) {
			this.moveTo(c.initialIndex);
		}
	}

	/**
	 * Initialize the render data based on the specific implementation.
	 */
	protected abstract initializeRenderData(): RenderData;

	/**
	 * @link EventListener.addEventListener
	 */
	public addEventListener = this.events.addEventListener;

	/**
	 * @link EventListener.addEventListener
	 */
	public removeEventListener = this.events.removeEventListener;

	/**
	 * Returns the current render data
	 * @returns RenderData data for rendering
	 */
	public getRenderData(): RenderData {
		return this.renderData;
	}

	/**
	 * Update the data.
	 * @param data - the new data to be rendered
	 */
	public updateData(newData: T[]) {
		const indexInNewData = newData.findIndex(this.compareData);
		this.data = newData;
		if (indexInNewData === -1) {
			this.moveTo(0);
		} else if (indexInNewData !== this.dataIndex) {
			this.moveTo(indexInNewData);
		} else {
			this.renderData = this.move(this.dataIndex);
			this.events.triggerEvent('renderData', this.renderData);
		}
	}

	/**
	 * Move the focus by diff in the index in data. The resulting index is
	 * clamped to the reachable range.
	 * @param diff - the difference by which it should move
	 * @returns true if the move was successful, false otherwise
	 */
	public moveBy(diff: number, fromId?: string) {
		const fromDataIndexElement = this.getAllElements().find(
			({ id }) => id === fromId,
		);
		if (fromDataIndexElement) {
			this.dataIndex = fromDataIndexElement.dataIndex;
		}
		return this.moveTo(this.dataIndex + diff);
	}

	/**
	 * Move the focus to the index in data. The index is clamped to the
	 * reachable range. An empty container stays at the start index.
	 * @param index - the index to move to
	 * @returns true if the move was successful, false otherwise
	 */
	public moveTo(index: number) {
		return this.commitMove(index, { focusChild: true });
	}

	/**
	 * Moves the window to `index` and remembers the child that shows it.
	 * Does not move focus and does not trap it.
	 */
	protected moveWithoutFocus(index: number) {
		return this.commitMove(index, { focusChild: false });
	}

	private commitMove(index: number, { focusChild }: { focusChild: boolean }) {
		const newIndex = this.clampDataIndex(index);
		if (newIndex === this.dataIndex) {
			return false;
		}
		this.renderData = this.move(newIndex);
		this.events.triggerEvent('renderData', this.renderData);
		this.dataIndex = newIndex;
		this.events.triggerEvent('dataIndex', this.dataIndex);
		const element = this.elementForDataIndex(newIndex);
		if (element) {
			if (focusChild) {
				this.focus.focusChild(element.id, { preventScroll: true });
			} else {
				this.focus.preferChild(element.id);
			}
		}
		return true;
	}

	/**
	 * The actual function that calculates the new render data to be used.
	 * @param newIndex - the new data index that should be focused
	 * @returns RenderData - the updated render data
	 */
	protected abstract move(newIndex: number): RenderData;

	/**
	 * Util to return whether the container should animate the scroll.
	 * @returns boolean - true for animate, false for not
	 */
	protected isAnimated() {
		return this.c.performance === Performance.ANIMATED;
	}

	/**
	 * Returns an onFocus listener for element of certain id.
	 * @param id - id of the element
	 * @returns focus listener
	 */
	protected getOnFocusForElement(id: string) {
		const listener =
			this.focusListeners.get(id) ??
			((targetId: string) => {
				if (targetId === id) {
					const element = this.getAllElements().find(
						(e) => e.id === id,
					);
					if (element) {
						this.moveTo(element.dataIndex);
					}
				}
			});
		if (!this.focusListeners.has(id)) {
			this.focusListeners.set(id, listener);
		}
		return listener;
	}

	protected abstract getAllElements(): RenderDataElementBase<T>[];

	/**
	 * First reachable index. Lists that loop start at the bottom of the
	 * safe integer range.
	 */
	protected dataStart(): number {
		return 0;
	}

	/**
	 * How many indexes can be focused. One past the last reachable index.
	 */
	protected dataLength(): number {
		return this.rawDataLength();
	}

	/**
	 * Item at an index, or undefined when the index is outside the array.
	 * Negative indexes are empty padding, not a wrap to the last item.
	 */
	protected dataAt(index: number): T | undefined {
		return this.data[index];
	}

	/**
	 * Length of the underlying array, ignoring any looping range.
	 */
	protected rawDataLength(): number {
		return this.data.length;
	}

	/**
	 * Clamps an index into the reachable range.
	 * An empty container has no reachable index and collapses to the start,
	 * so a move does not step off index 0.
	 */
	protected clampDataIndex(index: number): number {
		const start = this.dataStart();
		const end = this.dataLength() - 1;
		if (end < start) {
			return start;
		}
		return clamp(start, index, end);
	}

	/**
	 * Focuses the child element based by dataIndex that is rendered.
	 * @param dataIndexToFocus - index in data that should be focused
	 */
	protected focusChildOfDataIndex(dataIndexToFocus: number) {
		const element = this.elementForDataIndex(dataIndexToFocus);
		if (element) {
			this.focus.focusChild(element.id, { preventScroll: true });
		}
	}

	private elementForDataIndex(dataIndexToFocus: number) {
		return this.getAllElements().find(
			({ dataIndex }) => dataIndex === dataIndexToFocus,
		);
	}

	/**
	 * Compares the current data item with the new item to determine if they are equal.
	 * @param newItem - The new item to compare with the current item.
	 * @return boolean - Returns true if the items are equal, false otherwise.
	 */
	private compareData = (newItem: T) => {
		const currentItem = this.dataAt(this.dataIndex);
		// An empty slot has nothing to match. A real item, including one
		// reached by wrapping, uses the configured comparison.
		if (currentItem === undefined) {
			return newItem === currentItem;
		}
		const compare = this.c.dataComparisonFunction ?? this.equality;
		return compare(currentItem, newItem);
	};

	/**
	 * Default equality function that checks if two items are strictly equal.
	 * This can be overridden by providing a custom dataComparisonFunction in the configuration.
	 * @param a - first item to compare
	 * @param b - second item to compare
	 * @returns boolean - true if items are equal, false otherwise
	 */
	private equality(a: T, b: T) {
		return a === b;
	}
}
