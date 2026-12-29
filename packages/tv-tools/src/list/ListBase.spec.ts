import { FocusContainer, FocusManager, RenderProgress } from '../focus';
import { configureRuntime, fallbackRuntime } from '../platform';
import { Performance } from '../utils/Performance';
import { ListBase } from './ListBase';

jest.useFakeTimers(); // Because events run async

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
class List extends ListBase<string, {}> {
	protected move = jest.fn(() => this.renderData);

	public currentIndex() {
		return this.dataIndex;
	}
}

const element = (id: string, dataIndex: number, offset: number) => ({
	dataIndex,
	id,
	item: dataIndex.toString(),
	offset,
	onFocus: expect.any(Function),
});

describe('ListBase', () => {
	const focus = new FocusManager();
	const container = new FocusContainer(focus);
	const list = new List(
		container,
		{
			id: 'list',
			performance: Performance.BASIC,
			visibleElements: 5,
			config: {},
		},
		Array.from({ length: 5 }, (_, i) => i.toString()),
	);

	const focusSpy = jest
		.spyOn(container, 'focusChild')
		.mockImplementation(() => {});

	const listData = {
		elements: [
			element('list-0', 0, 0),
			element('list-1', 1, 0),
			element('list-2', 2, 0),
			element('list-3', 3, 0),
			element('list-4', 4, 0),
		],
		baseOffset: 0,
		nextArrow: true,
		previousArrow: false,
	};

	beforeEach(() => {
		focusSpy.mockClear();
	});

	it('should provide initial render data', () => {
		expect(list.getRenderData()).toEqual(listData);
	});

	it('should keep moving forward while it can', () => {
		expect(list.moveBy(1)).toBe(true);
		expect(focusSpy).toHaveBeenNthCalledWith(1, 'list-1', {
			preventScroll: true,
		});
		list.moveBy(1);
		expect(focusSpy).toHaveBeenNthCalledWith(2, 'list-2', {
			preventScroll: true,
		});
		list.moveBy(1);
		expect(focusSpy).toHaveBeenNthCalledWith(3, 'list-3', {
			preventScroll: true,
		});
		list.moveBy(1);
		expect(focusSpy).toHaveBeenNthCalledWith(4, 'list-4', {
			preventScroll: true,
		});
		expect(list.moveBy(1)).toBe(false);
		expect(focusSpy).not.toHaveBeenCalledTimes(5);
	});

	it('should keep moving backwards while it can', () => {
		expect(list.moveBy(-1)).toBe(true);
		expect(focusSpy).toHaveBeenNthCalledWith(1, 'list-3', {
			preventScroll: true,
		});
		list.moveBy(-1);
		expect(focusSpy).toHaveBeenNthCalledWith(2, 'list-2', {
			preventScroll: true,
		});
		list.moveBy(-1);
		expect(focusSpy).toHaveBeenNthCalledWith(3, 'list-1', {
			preventScroll: true,
		});
		list.moveBy(-1);
		expect(focusSpy).toHaveBeenNthCalledWith(4, 'list-0', {
			preventScroll: true,
		});
		expect(list.moveBy(-1)).toBe(false);
		expect(focusSpy).not.toHaveBeenCalledTimes(5);
	});

	it('should move to direct index', () => {
		expect(list.moveTo(3)).toBe(true);
		expect(focusSpy).toHaveBeenNthCalledWith(1, 'list-3', {
			preventScroll: true,
		});
	});

	it('should clamp the index', () => {
		expect(list.moveTo(-1)).toBe(true);
		expect(focusSpy).toHaveBeenNthCalledWith(1, 'list-0', {
			preventScroll: true,
		});
		expect(list.moveTo(5)).toBe(true);
		expect(focusSpy).toHaveBeenNthCalledWith(2, 'list-4', {
			preventScroll: true,
		});
	});

	it('should trigger dataindex event', () => {
		const spy = jest.fn();
		list.addEventListener('dataIndex', spy);
		list.moveTo(3);
		jest.runAllTimers();
		expect(spy).toHaveBeenCalledWith(3);
		list.moveBy(-1);
		jest.runAllTimers();
		expect(spy).toHaveBeenCalledWith(2);
		list.removeEventListener('dataIndex', spy);
	});

	it('should trigger renderData event', () => {
		const spy = jest.fn();
		list.addEventListener('renderData', spy);
		list.moveTo(3);
		jest.runAllTimers();
		expect(spy).toHaveBeenCalledWith(listData);
		list.moveBy(-1);
		jest.runAllTimers();
		expect(spy).toHaveBeenCalledWith(listData);
		list.removeEventListener('renderData', spy);
	});
});

describe('autoAdvanceEveryMs', () => {
	const INTERVAL = 1000;
	const lists: List[] = [];

	afterEach(() => {
		for (const list of lists) {
			list.destroy();
		}
		lists.length = 0;
		configureRuntime(fallbackRuntime);
	});

	const create = (
		autoAdvanceEveryMs?: number,
		items = ['0', '1', '2', '3', '4'],
		looping = false,
	) => {
		const focus = new FocusManager();
		const container = new FocusContainer(focus, 'list');
		const list = new List(
			container,
			{
				id: 'list',
				performance: Performance.BASIC,
				visibleElements: 5,
				autoAdvanceEveryMs,
				looping,
				config: {},
			},
			items,
		);
		lists.push(list);
		return { focus, container, list };
	};

	const linkChildren = (container: FocusContainer, ids: string[]) => {
		container.setRenderProgress(RenderProgress.STARTED);
		for (const id of ids) {
			container.addChild(id);
		}
		container.setRenderProgress(RenderProgress.FINISHED);
	};

	it('should stay still when the option is unset, 0, or negative', () => {
		for (const autoAdvanceEveryMs of [undefined, 0, -5]) {
			const { list } = create(autoAdvanceEveryMs);
			jest.advanceTimersByTime(5000);
			expect(list.currentIndex()).toBe(0);
		}
	});

	it('should advance while blurred without taking focus', () => {
		const { focus, container, list } = create(INTERVAL);
		const focusSpy = jest.spyOn(container, 'focusChild');
		const preferSpy = jest.spyOn(container, 'preferChild');
		const childFocus = [jest.fn(), jest.fn()];
		jest.advanceTimersByTime(INTERVAL);
		expect(list.currentIndex()).toBe(1);
		expect(focusSpy).not.toHaveBeenCalled();
		expect(preferSpy).toHaveBeenCalledWith('list-1');
		expect(focus.focusTrappedInContainer).toBeUndefined();
		focus.addFocusId('list-0', childFocus[0]);
		focus.addFocusId('list-1', childFocus[1]);
		linkChildren(container, ['list-0', 'list-1']);
		container.focus();
		expect(childFocus[1]).toHaveBeenCalled();
		expect(childFocus[0]).not.toHaveBeenCalled();
		jest.advanceTimersByTime(INTERVAL - 1);
		expect(list.currentIndex()).toBe(1);
		jest.advanceTimersByTime(1);
		expect(list.currentIndex()).toBe(2);
	});

	it('should move focus when the list is focused', () => {
		const { container, list } = create(INTERVAL);
		const focusSpy = jest.spyOn(container, 'focusChild');
		configureRuntime({
			...fallbackRuntime,
			activeFocusId: () => 'list-0',
		});
		jest.advanceTimersByTime(INTERVAL);
		expect(list.currentIndex()).toBe(1);
		expect(focusSpy).toHaveBeenCalledWith('list-1', {
			preventScroll: true,
		});

		const nested = create(INTERVAL);
		nested.focus.addFocusId('nested', jest.fn());
		linkChildren(nested.container, ['nested']);
		configureRuntime({
			...fallbackRuntime,
			activeFocusId: () => 'nested',
		});
		const nestedFocus = jest.spyOn(nested.container, 'focusChild');
		jest.advanceTimersByTime(INTERVAL);
		expect(nested.list.currentIndex()).toBe(1);
		expect(nestedFocus).toHaveBeenCalledWith('list-1', {
			preventScroll: true,
		});

		configureRuntime({
			...fallbackRuntime,
			activeFocusId: () => 'list',
		});
		const { container: ownContainer, list: ownList } = create(INTERVAL);
		const ownFocus = jest.spyOn(ownContainer, 'focusChild');
		jest.advanceTimersByTime(INTERVAL);
		expect(ownList.currentIndex()).toBe(1);
		expect(ownFocus).toHaveBeenCalled();
	});

	it('should pause on a backward move until a forward move', () => {
		const { list } = create(INTERVAL);
		list.moveBy(1);
		list.moveBy(-1);
		expect(list.currentIndex()).toBe(0);
		jest.advanceTimersByTime(5000);
		expect(list.currentIndex()).toBe(0);
		list.moveBy(1);
		jest.advanceTimersByTime(INTERVAL - 1);
		expect(list.currentIndex()).toBe(1);
		jest.advanceTimersByTime(1);
		expect(list.currentIndex()).toBe(2);
	});

	it('should restart the wait on a forward move', () => {
		const { list } = create(INTERVAL);
		jest.advanceTimersByTime(600);
		list.moveBy(1);
		expect(list.currentIndex()).toBe(1);
		jest.advanceTimersByTime(INTERVAL - 1);
		expect(list.currentIndex()).toBe(1);
		jest.advanceTimersByTime(1);
		expect(list.currentIndex()).toBe(2);
	});

	it('should keep moving when a backward move does not land', () => {
		const { list } = create(INTERVAL);
		expect(list.moveBy(-1)).toBe(false);
		jest.advanceTimersByTime(INTERVAL);
		expect(list.currentIndex()).toBe(1);
	});

	it('should treat focusing another element as a user move', () => {
		const { list } = create(INTERVAL);
		list.getRenderData().elements[3].onFocus('list-3');
		expect(list.currentIndex()).toBe(3);
		list.getRenderData().elements[1].onFocus('list-1');
		expect(list.currentIndex()).toBe(1);
		jest.advanceTimersByTime(5000);
		expect(list.currentIndex()).toBe(1);
		list.getRenderData().elements[2].onFocus('list-2');
		jest.advanceTimersByTime(INTERVAL);
		expect(list.currentIndex()).toBe(3);
	});

	it('should wait at the last item until updateData adds more', () => {
		const { list } = create(INTERVAL, ['0', '1', '2']);
		list.moveTo(2);
		jest.advanceTimersByTime(2500);
		expect(list.currentIndex()).toBe(2);
		list.updateData(['0', '1', '2', '3']);
		jest.advanceTimersByTime(INTERVAL);
		expect(list.currentIndex()).toBe(3);
	});

	it('should ignore updateData when pausing and resuming', () => {
		const paused = create(INTERVAL);
		paused.list.moveBy(1);
		paused.list.moveBy(-1);
		paused.list.updateData(['x', '0', '1', '2', '3']);
		expect(paused.list.currentIndex()).toBe(1);
		jest.advanceTimersByTime(5000);
		expect(paused.list.currentIndex()).toBe(1);

		const moving = create(INTERVAL);
		moving.list.moveBy(1);
		moving.list.moveBy(1);
		moving.list.updateData(['2', 'a', 'b', 'c', 'd']);
		expect(moving.list.currentIndex()).toBe(0);
		jest.advanceTimersByTime(INTERVAL);
		expect(moving.list.currentIndex()).toBe(1);
	});

	it('should resume one full interval after focus leaves', () => {
		const { focus, container, list } = create(INTERVAL);
		linkChildren(container, ['list-0', 'list-1']);
		list.moveBy(1);
		list.moveBy(-1);
		focus.handleFocus('list-0');
		jest.advanceTimersByTime(INTERVAL);
		expect(list.currentIndex()).toBe(0);
		focus.handleFocus('list-1');
		jest.advanceTimersByTime(INTERVAL);
		expect(list.currentIndex()).toBe(0);
		focus.handleFocus('outside');
		jest.advanceTimersByTime(INTERVAL - 1);
		expect(list.currentIndex()).toBe(0);
		jest.advanceTimersByTime(1);
		expect(list.currentIndex()).toBe(1);
	});

	it('should restart the wait when focus leaves while it is running', () => {
		const { focus, container, list } = create(INTERVAL);
		linkChildren(container, ['list-0']);
		jest.advanceTimersByTime(800);
		focus.handleFocus('list-0');
		focus.handleFocus('outside');
		jest.advanceTimersByTime(INTERVAL - 1);
		expect(list.currentIndex()).toBe(0);
		jest.advanceTimersByTime(1);
		expect(list.currentIndex()).toBe(1);
	});

	it('should keep looping forward', () => {
		const { list } = create(INTERVAL, ['0', '1', '2', '3', '4'], true);
		list.moveTo(4);
		jest.advanceTimersByTime(INTERVAL);
		expect(list.currentIndex()).toBe(5);
	});

	it('should stop advancing after destroy', () => {
		const { list } = create(INTERVAL);
		list.destroy();
		list.destroy();
		jest.advanceTimersByTime(5000);
		expect(list.currentIndex()).toBe(0);
	});
});
