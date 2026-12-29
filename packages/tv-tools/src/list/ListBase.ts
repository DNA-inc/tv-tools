import { DataContainer } from '../data-container';
import type { FocusContainer } from '../focus';
import { activeFocusId, schedule } from '../platform';
import { nonNegativeMod } from '../utils/nonNegativeMod';
import type {
	ListBehavior,
	ListSetup,
	ListVisibleElements,
	RenderData,
} from './types';

type AutoAdvance = {
	delayMs: number;
	paused: boolean;
	/**
	 * Depth of programmatic moves. User moves are noticed only at 0.
	 */
	suppressUserMoves: number;
	cancel: (() => void) | null;
};

/**
 * The base for all ListBehavior implementations.
 */
export abstract class ListBase<
	T,
	ListConfiguration extends Record<string, unknown>,
	VisibleElements extends ListVisibleElements = number,
>
	extends DataContainer<
		T,
		RenderData<T>,
		ListConfiguration,
		ListSetup<T, ListConfiguration, VisibleElements>
	>
	implements ListBehavior<T>
{
	/**
	 * Present while `autoAdvanceEveryMs` is a positive number.
	 * Stays null for the life of a list that does not advance itself.
	 */
	private autoAdvance: AutoAdvance | null = null;

	private readonly onContainerBlur = () => {
		const { autoAdvance } = this;
		if (!autoAdvance) {
			return;
		}
		autoAdvance.paused = false;
		this.armTimer();
	};

	private readonly advance = () => {
		const { autoAdvance } = this;
		if (!autoAdvance || autoAdvance.paused) {
			return;
		}
		autoAdvance.cancel = null;
		autoAdvance.suppressUserMoves += 1;
		try {
			if (this.isFocused()) {
				this.moveBy(1);
			} else {
				this.moveWithoutFocus(this.dataIndex + 1);
			}
		} finally {
			autoAdvance.suppressUserMoves -= 1;
		}
		if (this.autoAdvance !== autoAdvance || autoAdvance.paused) {
			return;
		}
		this.armTimer();
	};

	public constructor(
		focus: FocusContainer,
		c: ListSetup<T, ListConfiguration, VisibleElements>,
		data: T[],
	) {
		super(focus, c, data);
		this.initAutoAdvance();
	}

	public override moveTo(index: number): boolean {
		const { autoAdvance } = this;
		const previous = this.dataIndex;
		const moved = super.moveTo(index);
		if (
			autoAdvance &&
			autoAdvance === this.autoAdvance &&
			autoAdvance.suppressUserMoves === 0 &&
			moved
		) {
			this.noteUserMove(previous, this.dataIndex);
		}
		return moved;
	}

	public override updateData(newData: T[]): void {
		const { autoAdvance } = this;
		if (!autoAdvance) {
			super.updateData(newData);
			return;
		}
		autoAdvance.suppressUserMoves += 1;
		try {
			super.updateData(newData);
		} finally {
			autoAdvance.suppressUserMoves -= 1;
		}
	}

	/**
	 * Stops the automatic movement. Safe to call more than once.
	 */
	public destroy() {
		const { autoAdvance } = this;
		if (!autoAdvance) {
			return;
		}
		autoAdvance.cancel?.();
		this.autoAdvance = null;
		this.focus.removeOnBlur(this.onContainerBlur);
	}

	protected override initializeRenderData(): RenderData<T> {
		const count = this.visibleElementCount();
		return {
			baseOffset: 0,
			previousArrow: false,
			nextArrow: this.dataLength() > 0,
			elements: (() => {
				const array = [];
				for (let i = 0; i < count; i++) {
					const id = `${this.c.id}-${i}`;
					array.push({
						id,
						dataIndex: i,
						item: this.dataAt(i),
						offset: 0,
						onFocus: this.getOnFocusForElement(id),
					});
				}
				return array;
			})(),
		};
	}

	protected override dataStart(): number {
		return this.isLooping() ? Number.MIN_SAFE_INTEGER : super.dataStart();
	}

	protected override dataLength(): number {
		return this.isLooping() ? Number.MAX_SAFE_INTEGER : super.dataLength();
	}

	protected override dataAt(index: number): T | undefined {
		if (!this.isLooping()) {
			return super.dataAt(index);
		}
		return super.dataAt(nonNegativeMod(index, this.rawDataLength()));
	}

	/**
	 * Items repeat in both directions. An empty list stays empty.
	 */
	protected isLooping(): boolean {
		return this.c.looping === true && this.rawDataLength() > 0;
	}

	/**
	 * Number of element slots this list keeps mounted.
	 */
	protected visibleElementCount(): number {
		const { visibleElements } = this.c;
		if (typeof visibleElements === 'number') {
			return visibleElements;
		}
		return visibleElements.before + visibleElements.after + 1;
	}

	protected override getAllElements() {
		return this.renderData.elements;
	}

	/**
	 * Starts automatic forward movement when `autoAdvanceEveryMs` is a
	 * positive number.
	 */
	private initAutoAdvance() {
		const delayMs = this.c.autoAdvanceEveryMs;
		if (typeof delayMs !== 'number' || !(delayMs > 0)) {
			return;
		}
		this.autoAdvance = {
			delayMs,
			paused: false,
			suppressUserMoves: 0,
			cancel: null,
		};
		this.focus.addOnBlur(this.onContainerBlur);
		this.armTimer();
	}

	private armTimer() {
		const { autoAdvance } = this;
		if (!autoAdvance) {
			return;
		}
		autoAdvance.cancel?.();
		autoAdvance.cancel = schedule(this.advance, autoAdvance.delayMs);
	}

	/**
	 * A forward landing restarts the wait. A backward landing pauses until
	 * the next forward landing or until focus leaves the list.
	 */
	private noteUserMove(previous: number, next: number) {
		const { autoAdvance } = this;
		if (!autoAdvance) {
			return;
		}
		if (next < previous) {
			autoAdvance.paused = true;
			autoAdvance.cancel?.();
			autoAdvance.cancel = null;
			return;
		}
		if (next > previous) {
			autoAdvance.paused = false;
			this.armTimer();
		}
	}

	/**
	 * Platform focus is on this list or one of its rendered elements.
	 * An element id counts even before it is linked into the focus tree.
	 */
	private isFocused(): boolean {
		const active = activeFocusId();
		if (active === null) {
			return false;
		}
		if (this.focus.contains(active)) {
			return true;
		}
		return this.getAllElements().some((element) => element.id === active);
	}
}
