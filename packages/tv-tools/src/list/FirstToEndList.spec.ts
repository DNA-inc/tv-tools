import { FocusContainer, FocusManager, RenderProgress } from '../focus';
import { Performance } from '../utils/Performance';
import { FirstToEndList } from './FirstToEndList';
import { assertRenderData } from './mocks';

const SCROLL = 200;
const VISIBLE = 6;
const NAVIGATABLE = 4;

/**
 * Visual position of a data index, using `scroll` as the item stride.
 */
function visual(
	elements: { dataIndex: number; offset: number }[],
	baseOffset: number,
	dataIndex: number,
) {
	const slot = elements.findIndex(
		(element) => element.dataIndex === dataIndex,
	);
	return slot * SCROLL + elements[slot].offset + baseOffset;
}

describe('FirstToEndList', () => {
	const focus = new FocusManager();
	const container = new FocusContainer(focus);
	const focusSpy = jest
		.spyOn(container, 'focusChild')
		.mockImplementation(() => {});

	const data = Array.from({ length: 15 }, (_, i) => i.toString());

	describe('Performance.BASIC', () => {
		const list = new FirstToEndList(
			container,
			{
				id: 'list',
				performance: Performance.BASIC,
				visibleElements: VISIBLE,
				config: {
					navigatableElements: NAVIGATABLE,
					scroll: SCROLL,
				},
			},
			data,
		);

		it('renders one empty look-behind slot and focuses the first item', () => {
			assertRenderData(list.getRenderData(), focusSpy, {
				baseOffset: 0,
				nextArrow: true,
				previousArrow: false,
				dataIndices: [-1, 0, 1, 2, 3, 4],
				offsets: [0, 0, 0, 0, 0, 0],
			});
			expect(
				list.getRenderData().elements.map(({ item }) => item),
			).toEqual([undefined, '0', '1', '2', '3', '4']);
		});

		it('sends focus from the empty look-behind to the first item', () => {
			focusSpy.mockClear();
			list.getRenderData().elements[0].onFocus('list-0');
			expect(focusSpy).toHaveBeenCalledWith('list-1', {
				preventScroll: true,
			});
			assertRenderData(list.getRenderData(), focusSpy, {
				dataIndices: [-1, 0, 1, 2, 3, 4],
				baseOffset: 0,
			});
		});

		it('scrolls forward with focus held on the first navigatable slot', () => {
			for (let index = 1; index <= 11; index++) {
				expect(list.moveBy(1)).toBe(true);
				assertRenderData(list.getRenderData(), focusSpy, {
					focus: 'list-1',
					baseOffset: 0,
					nextArrow: true,
					previousArrow: true,
					dataIndices: Array.from(
						{ length: VISIBLE },
						(_, slot) => index - 1 + slot,
					),
					offsets: [0, 0, 0, 0, 0, 0],
				});
			}
			expect(
				list.getRenderData().elements.map(({ item }) => item),
			).toEqual(['10', '11', '12', '13', '14', undefined]);
		});

		it('walks focus to the last item after that item has entered the window', () => {
			expect(list.moveBy(1)).toBe(true);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-2',
				baseOffset: 0,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [10, 11, 12, 13, 14, 15],
				offsets: [0, 0, 0, 0, 0, 0],
			});
			expect(list.moveBy(1)).toBe(true);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-3',
				baseOffset: 0,
				dataIndices: [10, 11, 12, 13, 14, 15],
			});
			expect(list.moveBy(1)).toBe(true);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-4',
				baseOffset: 0,
				nextArrow: false,
				previousArrow: true,
				dataIndices: [10, 11, 12, 13, 14, 15],
			});
			expect(list.moveBy(1)).toBe(false);
		});

		it('moves focus back to the first navigatable slot before it scrolls', () => {
			expect(list.moveBy(-1)).toBe(true);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-3',
				baseOffset: 0,
				dataIndices: [10, 11, 12, 13, 14, 15],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-2',
				dataIndices: [10, 11, 12, 13, 14, 15],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				dataIndices: [10, 11, 12, 13, 14, 15],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				baseOffset: 0,
				dataIndices: [9, 10, 11, 12, 13, 14],
			});
			for (let index = 9; index >= 1; index--) {
				list.moveBy(-1);
				assertRenderData(list.getRenderData(), focusSpy, {
					focus: 'list-1',
					baseOffset: 0,
					dataIndices: Array.from(
						{ length: VISIBLE },
						(_, slot) => index - 1 + slot,
					),
				});
			}
			expect(list.moveBy(-1)).toBe(true);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				baseOffset: 0,
				nextArrow: true,
				previousArrow: false,
				dataIndices: [-1, 0, 1, 2, 3, 4],
			});
			expect(list.moveBy(-1)).toBe(false);
		});

		it('jumps to the same windows as walking', () => {
			list.moveTo(2);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				baseOffset: 0,
				dataIndices: [1, 2, 3, 4, 5, 6],
			});
			list.moveTo(14);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-4',
				baseOffset: 0,
				nextArrow: false,
				dataIndices: [10, 11, 12, 13, 14, 15],
			});
			list.moveTo(11);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				dataIndices: [10, 11, 12, 13, 14, 15],
			});
			list.moveTo(0);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				baseOffset: 0,
				previousArrow: false,
				dataIndices: [-1, 0, 1, 2, 3, 4],
			});
		});

		it('treats a key from the empty slot as a key from the first item', () => {
			expect(list.moveBy(1, 'list-0')).toBe(true);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				dataIndices: [0, 1, 2, 3, 4, 5],
			});
			list.moveTo(0);
		});

		it('only moves focus when the last item starts inside the navigatable window', () => {
			const short = new FirstToEndList(
				container,
				{
					id: 'short',
					performance: Performance.BASIC,
					visibleElements: VISIBLE,
					config: {
						navigatableElements: NAVIGATABLE,
						scroll: SCROLL,
					},
				},
				['0', '1', '2'],
			);
			assertRenderData(short.getRenderData(), focusSpy, {
				baseOffset: 0,
				previousArrow: false,
				nextArrow: true,
				dataIndices: [-1, 0, 1, 2, 3, 4],
				offsets: [0, 0, 0, 0, 0, 0],
			});
			expect(short.moveBy(1)).toBe(true);
			assertRenderData(short.getRenderData(), focusSpy, {
				focus: 'short-2',
				baseOffset: 0,
				dataIndices: [-1, 0, 1, 2, 3, 4],
			});
			expect(short.moveBy(1)).toBe(true);
			assertRenderData(short.getRenderData(), focusSpy, {
				focus: 'short-3',
				baseOffset: 0,
				nextArrow: false,
				dataIndices: [-1, 0, 1, 2, 3, 4],
			});
			expect(short.moveBy(1)).toBe(false);
		});
	});

	describe('Performance.ANIMATED', () => {
		const list = new FirstToEndList(
			container,
			{
				id: 'list',
				performance: Performance.ANIMATED,
				visibleElements: VISIBLE,
				config: {
					navigatableElements: NAVIGATABLE,
					scroll: SCROLL,
				},
			},
			data,
		);

		it('starts on the same window as basic mode', () => {
			assertRenderData(list.getRenderData(), focusSpy, {
				baseOffset: 0,
				dataIndices: [-1, 0, 1, 2, 3, 4],
				offsets: [0, 0, 0, 0, 0, 0],
			});
			expect(visual(list.getRenderData().elements, 0, 0)).toBe(SCROLL);
		});

		it('keeps the focused item in place while the strip scrolls', () => {
			const frames: Record<
				number,
				{ dataIndices: number[]; offsets: number[] }
			> = {
				1: {
					dataIndices: [5, 0, 1, 2, 3, 4],
					offsets: [1200, 0, 0, 0, 0, 0],
				},
				2: {
					dataIndices: [5, 6, 1, 2, 3, 4],
					offsets: [1200, 1200, 0, 0, 0, 0],
				},
				5: {
					dataIndices: [5, 6, 7, 8, 9, 4],
					offsets: [1200, 1200, 1200, 1200, 1200, 0],
				},
				6: {
					dataIndices: [5, 6, 7, 8, 9, 10],
					offsets: [1200, 1200, 1200, 1200, 1200, 1200],
				},
				11: {
					dataIndices: [11, 12, 13, 14, 15, 10],
					offsets: [2400, 2400, 2400, 2400, 2400, 1200],
				},
			};
			for (let index = 1; index <= 11; index++) {
				expect(list.moveBy(1)).toBe(true);
				const renderData = list.getRenderData();
				expect(renderData.baseOffset).toBe(-index * SCROLL);
				expect(
					visual(renderData.elements, renderData.baseOffset, index),
				).toBe(SCROLL);
				expect(
					renderData.elements
						.map(({ dataIndex }) => dataIndex)
						.sort((a, b) => a - b),
				).toEqual(
					Array.from(
						{ length: VISIBLE },
						(_, slot) => index - 1 + slot,
					),
				);
				const frame = frames[index];
				if (frame) {
					assertRenderData(renderData, focusSpy, frame);
				}
				focusSpy.mockClear();
			}
		});

		it('stops scrolling and moves focus toward the last item', () => {
			expect(list.moveBy(1)).toBe(true);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				baseOffset: -2200,
				dataIndices: [11, 12, 13, 14, 15, 10],
				offsets: [2400, 2400, 2400, 2400, 2400, 1200],
			});
			expect(visual(list.getRenderData().elements, -2200, 12)).toBe(
				2 * SCROLL,
			);
			expect(list.moveBy(1)).toBe(true);
			expect(list.moveBy(1)).toBe(true);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-3',
				baseOffset: -2200,
				nextArrow: false,
				dataIndices: [11, 12, 13, 14, 15, 10],
				offsets: [2400, 2400, 2400, 2400, 2400, 1200],
			});
			expect(visual(list.getRenderData().elements, -2200, 14)).toBe(
				4 * SCROLL,
			);
			expect(list.moveBy(1)).toBe(false);
		});

		it('restores the scrolled window when focus returns to its first slot', () => {
			list.moveBy(-1);
			list.moveBy(-1);
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-0',
				baseOffset: -2200,
				dataIndices: [11, 12, 13, 14, 15, 10],
			});
			expect(list.moveBy(-1)).toBe(true);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-5',
				baseOffset: -2000,
				dataIndices: [11, 12, 13, 14, 9, 10],
				offsets: [2400, 2400, 2400, 2400, 1200, 1200],
			});
			expect(visual(list.getRenderData().elements, -2000, 10)).toBe(
				SCROLL,
			);
			list.moveTo(0);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				baseOffset: 0,
				previousArrow: false,
				dataIndices: [-1, 0, 1, 2, 3, 4],
				offsets: [0, 0, 0, 0, 0, 0],
			});
		});
	});

	it('opens at an initial index in the focus-walking region', () => {
		const list = new FirstToEndList(
			container,
			{
				id: 'end',
				performance: Performance.BASIC,
				visibleElements: VISIBLE,
				initialIndex: 14,
				config: {
					navigatableElements: NAVIGATABLE,
					scroll: SCROLL,
				},
			},
			data,
		);
		assertRenderData(list.getRenderData(), focusSpy, {
			focus: 'end-4',
			baseOffset: 0,
			nextArrow: false,
			previousArrow: true,
			dataIndices: [10, 11, 12, 13, 14, 15],
		});
	});

	it('focuses index 0 when the container receives focus', () => {
		const manager = new FocusManager();
		const ownContainer = new FocusContainer(manager, 'keyboard-row');
		const spy = jest.spyOn(ownContainer, 'focusChild');
		const list = new FirstToEndList(
			ownContainer,
			{
				id: 'keyboard',
				performance: Performance.BASIC,
				visibleElements: VISIBLE,
				config: {
					navigatableElements: NAVIGATABLE,
					scroll: SCROLL,
				},
			},
			data,
		);
		expect(spy).not.toHaveBeenCalled();
		expect(manager.focusTrappedInContainer).toBeUndefined();

		ownContainer.setRenderProgress(RenderProgress.STARTED);
		for (const element of list.getRenderData().elements) {
			manager.addFocusId(element.id, jest.fn());
			ownContainer.addChild(element.id);
		}
		ownContainer.setRenderProgress(RenderProgress.FINISHED);
		expect(spy).not.toHaveBeenCalled();

		ownContainer.focus({ preventScroll: true });
		expect(spy).toHaveBeenCalledTimes(1);
		expect(spy).toHaveBeenCalledWith('keyboard-1', {
			preventScroll: true,
		});
	});

	it('restores an initial index when the container receives focus', () => {
		const manager = new FocusManager();
		const ownContainer = new FocusContainer(manager, 'keyboard-end-row');
		const spy = jest.spyOn(ownContainer, 'focusChild');
		const list = new FirstToEndList(
			ownContainer,
			{
				id: 'keyboard-end',
				performance: Performance.BASIC,
				visibleElements: VISIBLE,
				initialIndex: 14,
				config: {
					navigatableElements: NAVIGATABLE,
					scroll: SCROLL,
				},
			},
			data,
		);
		expect(spy).toHaveBeenCalledWith('keyboard-end-4', {
			preventScroll: true,
		});
		spy.mockClear();

		ownContainer.setRenderProgress(RenderProgress.STARTED);
		for (const element of list.getRenderData().elements) {
			manager.addFocusId(element.id, jest.fn());
			ownContainer.addChild(element.id);
		}
		ownContainer.setRenderProgress(RenderProgress.FINISHED);
		expect(spy).toHaveBeenCalledWith('keyboard-end-4', undefined);
	});

	describe('looping', () => {
		it('renders the wrapped look-behind at index 0', () => {
			focusSpy.mockClear();
			const list = new FirstToEndList(
				container,
				{
					id: 'loop',
					performance: Performance.BASIC,
					visibleElements: VISIBLE,
					looping: true,
					config: {
						navigatableElements: NAVIGATABLE,
						scroll: SCROLL,
					},
				},
				data,
			);
			expect(focusSpy).not.toHaveBeenCalled();
			assertRenderData(list.getRenderData(), focusSpy, {
				baseOffset: 0,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [-1, 0, 1, 2, 3, 4],
				offsets: [0, 0, 0, 0, 0, 0],
			});
			expect(
				list.getRenderData().elements.map(({ item }) => item),
			).toEqual(['14', '0', '1', '2', '3', '4']);
		});

		it('scrolls backward onto the previous wrapped item', () => {
			const list = new FirstToEndList(
				container,
				{
					id: 'loop-back',
					performance: Performance.BASIC,
					visibleElements: VISIBLE,
					looping: true,
					config: {
						navigatableElements: NAVIGATABLE,
						scroll: SCROLL,
					},
				},
				data,
			);
			expect(list.moveBy(-1)).toBe(true);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'loop-back-1',
				baseOffset: 0,
				dataIndices: [-2, -1, 0, 1, 2, 3],
			});
			expect(
				list.getRenderData().elements.map(({ item }) => item),
			).toEqual(['13', '14', '0', '1', '2', '3']);
		});

		it('treats a key from the wrapped look-behind as that item', () => {
			const list = new FirstToEndList(
				container,
				{
					id: 'loop-key',
					performance: Performance.BASIC,
					visibleElements: VISIBLE,
					looping: true,
					config: {
						navigatableElements: NAVIGATABLE,
						scroll: SCROLL,
					},
				},
				data,
			);
			expect(list.moveBy(-1, 'loop-key-0')).toBe(true);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'loop-key-1',
				dataIndices: [-3, -2, -1, 0, 1, 2],
			});
		});

		it('moves to the wrapped look-behind when it is focused', () => {
			const list = new FirstToEndList(
				container,
				{
					id: 'loop-focus',
					performance: Performance.BASIC,
					visibleElements: VISIBLE,
					looping: true,
					config: {
						navigatableElements: NAVIGATABLE,
						scroll: SCROLL,
					},
				},
				data,
			);
			list.getRenderData().elements[0].onFocus('loop-focus-0');
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'loop-focus-1',
				dataIndices: [-2, -1, 0, 1, 2, 3],
			});
		});

		it('recycles a negative window in animated mode', () => {
			const list = new FirstToEndList(
				container,
				{
					id: 'loop-animated',
					performance: Performance.ANIMATED,
					visibleElements: VISIBLE,
					looping: true,
					config: {
						navigatableElements: NAVIGATABLE,
						scroll: SCROLL,
					},
				},
				data,
			);
			expect(list.moveBy(-1)).toBe(true);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'loop-animated-0',
				baseOffset: SCROLL,
				dataIndices: [-1, 0, 1, 2, 3, -2],
				offsets: [0, 0, 0, 0, 0, -VISIBLE * SCROLL],
			});
			expect(
				list.getRenderData().elements.map(({ item }) => item),
			).toEqual(['14', '0', '1', '2', '3', '13']);
		});

		it('does not loop an empty list', () => {
			const list = new FirstToEndList(
				container,
				{
					id: 'loop-empty',
					performance: Performance.BASIC,
					visibleElements: VISIBLE,
					looping: true,
					config: {
						navigatableElements: NAVIGATABLE,
						scroll: SCROLL,
					},
				},
				[],
			);
			assertRenderData(list.getRenderData(), focusSpy, {
				baseOffset: 0,
				previousArrow: false,
				nextArrow: false,
				dataIndices: [-1, 0, 1, 2, 3, 4],
			});
			expect(
				list.getRenderData().elements.map(({ item }) => item),
			).toEqual([
				undefined,
				undefined,
				undefined,
				undefined,
				undefined,
				undefined,
			]);
			expect(list.moveBy(-1)).toBe(false);
		});
	});
});
