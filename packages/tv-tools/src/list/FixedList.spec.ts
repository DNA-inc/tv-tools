import { FocusContainer, FocusManager, RenderProgress } from '../focus';
import { Performance } from '../utils/Performance';
import { FixedList } from './FixedList';
import { assertRenderData } from './mocks';

const SCROLL = 200;
const BEFORE = 2;
const AFTER = 2;
const COUNT = BEFORE + AFTER + 1;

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

describe('FixedList', () => {
	const focus = new FocusManager();
	const container = new FocusContainer(focus);
	const focusSpy = jest
		.spyOn(container, 'focusChild')
		.mockImplementation(() => {});

	const data = Array.from({ length: 15 }, (_, i) => i.toString());

	describe('Performance.BASIC', () => {
		const list = new FixedList(
			container,
			{
				id: 'list',
				performance: Performance.BASIC,
				visibleElements: { before: BEFORE, after: AFTER },
				config: { scroll: SCROLL },
			},
			data,
		);

		it('focuses the first item with empty slots before it', () => {
			assertRenderData(list.getRenderData(), focusSpy, {
				baseOffset: 0,
				nextArrow: true,
				previousArrow: false,
				dataIndices: [-2, -1, 0, 1, 2],
				offsets: [0, 0, 0, 0, 0],
			});
			expect(
				list.getRenderData().elements.map(({ item }) => item),
			).toEqual([undefined, undefined, '0', '1', '2']);
		});

		it('sends focus from a leading empty slot to the focused item', () => {
			focusSpy.mockClear();
			list.getRenderData().elements[0].onFocus('list-0');
			expect(focusSpy).toHaveBeenCalledWith('list-2', {
				preventScroll: true,
			});
			assertRenderData(list.getRenderData(), focusSpy, {
				dataIndices: [-2, -1, 0, 1, 2],
			});
		});

		it('scrolls on every move and keeps focus on the center slot', () => {
			for (let index = 1; index <= 14; index++) {
				expect(list.moveBy(1)).toBe(true);
				assertRenderData(list.getRenderData(), focusSpy, {
					focus: 'list-2',
					baseOffset: 0,
					previousArrow: true,
					nextArrow: index < 14,
					dataIndices: Array.from(
						{ length: COUNT },
						(_, slot) => index - BEFORE + slot,
					),
					offsets: [0, 0, 0, 0, 0],
				});
			}
			expect(
				list.getRenderData().elements.map(({ item }) => item),
			).toEqual(['12', '13', '14', undefined, undefined]);
			expect(list.moveBy(1)).toBe(false);
		});

		it('scrolls backward with focus still on the center slot', () => {
			for (let index = 13; index >= 0; index--) {
				expect(list.moveBy(-1)).toBe(true);
				assertRenderData(list.getRenderData(), focusSpy, {
					focus: 'list-2',
					baseOffset: 0,
					previousArrow: index > 0,
					nextArrow: true,
					dataIndices: Array.from(
						{ length: COUNT },
						(_, slot) => index - BEFORE + slot,
					),
				});
			}
			expect(list.moveBy(-1)).toBe(false);
		});

		it('jumps without moving the focus slot', () => {
			list.moveTo(14);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-2',
				baseOffset: 0,
				nextArrow: false,
				dataIndices: [12, 13, 14, 15, 16],
			});
			list.moveTo(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-2',
				dataIndices: [-1, 0, 1, 2, 3],
			});
			list.moveTo(0);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-2',
				previousArrow: false,
				dataIndices: [-2, -1, 0, 1, 2],
			});
		});
	});

	describe('Performance.ANIMATED', () => {
		const list = new FixedList(
			container,
			{
				id: 'list',
				performance: Performance.ANIMATED,
				visibleElements: { before: BEFORE, after: AFTER },
				config: { scroll: SCROLL },
			},
			data,
		);

		it('starts on the same window as basic mode', () => {
			assertRenderData(list.getRenderData(), focusSpy, {
				baseOffset: 0,
				dataIndices: [-2, -1, 0, 1, 2],
				offsets: [0, 0, 0, 0, 0],
			});
			expect(visual(list.getRenderData().elements, 0, 0)).toBe(
				BEFORE * SCROLL,
			);
		});

		it('scrolls the strip on every move and keeps the focus spot fixed', () => {
			const frames: Record<
				number,
				{ dataIndices: number[]; offsets: number[] }
			> = {
				1: {
					dataIndices: [3, -1, 0, 1, 2],
					offsets: [1000, 0, 0, 0, 0],
				},
				2: {
					dataIndices: [3, 4, 0, 1, 2],
					offsets: [1000, 1000, 0, 0, 0],
				},
				5: {
					dataIndices: [3, 4, 5, 6, 7],
					offsets: [1000, 1000, 1000, 1000, 1000],
				},
				14: {
					dataIndices: [13, 14, 15, 16, 12],
					offsets: [3000, 3000, 3000, 3000, 2000],
				},
			};
			for (let index = 1; index <= 14; index++) {
				expect(list.moveBy(1)).toBe(true);
				const renderData = list.getRenderData();
				expect(renderData.baseOffset).toBe(-index * SCROLL);
				expect(
					visual(renderData.elements, renderData.baseOffset, index),
				).toBe(BEFORE * SCROLL);
				expect(
					renderData.elements
						.map(({ dataIndex }) => dataIndex)
						.sort((a, b) => a - b),
				).toEqual(
					Array.from(
						{ length: COUNT },
						(_, slot) => index - BEFORE + slot,
					),
				);
				const frame = frames[index];
				if (frame) {
					assertRenderData(renderData, focusSpy, frame);
				}
				focusSpy.mockClear();
			}
			expect(list.moveBy(1)).toBe(false);
		});

		it('returns to the initial window', () => {
			list.moveTo(0);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-2',
				baseOffset: 0,
				previousArrow: false,
				dataIndices: [-2, -1, 0, 1, 2],
				offsets: [0, 0, 0, 0, 0],
			});
		});
	});

	it('opens at an initial index with the focus still centered', () => {
		const list = new FixedList(
			container,
			{
				id: 'end',
				performance: Performance.BASIC,
				visibleElements: { before: BEFORE, after: AFTER },
				initialIndex: 14,
				config: { scroll: SCROLL },
			},
			data,
		);
		assertRenderData(list.getRenderData(), focusSpy, {
			focus: 'end-2',
			baseOffset: 0,
			nextArrow: false,
			previousArrow: true,
			dataIndices: [12, 13, 14, 15, 16],
		});
	});

	it('keeps focus on the first slot when nothing is rendered before it', () => {
		const list = new FixedList(
			container,
			{
				id: 'edge',
				performance: Performance.BASIC,
				visibleElements: { before: 0, after: 2 },
				config: { scroll: SCROLL },
			},
			data,
		);
		assertRenderData(list.getRenderData(), focusSpy, {
			baseOffset: 0,
			dataIndices: [0, 1, 2],
			offsets: [0, 0, 0],
		});
		expect(list.moveBy(1)).toBe(true);
		assertRenderData(list.getRenderData(), focusSpy, {
			focus: 'edge-0',
			baseOffset: 0,
			dataIndices: [1, 2, 3],
		});
	});

	it('focuses index 0 when the container receives focus', () => {
		const manager = new FocusManager();
		const ownContainer = new FocusContainer(manager, 'keyboard-row');
		const spy = jest.spyOn(ownContainer, 'focusChild');
		const list = new FixedList(
			ownContainer,
			{
				id: 'keyboard',
				performance: Performance.BASIC,
				visibleElements: { before: BEFORE, after: AFTER },
				config: { scroll: SCROLL },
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
		expect(spy).toHaveBeenCalledWith('keyboard-2', {
			preventScroll: true,
		});
	});

	describe('looping', () => {
		it('renders wrapped items on both sides of index 0', () => {
			focusSpy.mockClear();
			const list = new FixedList(
				container,
				{
					id: 'loop',
					performance: Performance.BASIC,
					visibleElements: { before: BEFORE, after: AFTER },
					looping: true,
					config: { scroll: SCROLL },
				},
				data,
			);
			expect(focusSpy).not.toHaveBeenCalled();
			assertRenderData(list.getRenderData(), focusSpy, {
				baseOffset: 0,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [-2, -1, 0, 1, 2],
				offsets: [0, 0, 0, 0, 0],
			});
			expect(
				list.getRenderData().elements.map(({ item }) => item),
			).toEqual(['13', '14', '0', '1', '2']);
		});

		it('keeps focus on the center slot while scrolling backward', () => {
			const list = new FixedList(
				container,
				{
					id: 'loop-back',
					performance: Performance.BASIC,
					visibleElements: { before: BEFORE, after: AFTER },
					looping: true,
					config: { scroll: SCROLL },
				},
				data,
			);
			expect(list.moveBy(-1)).toBe(true);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'loop-back-2',
				baseOffset: 0,
				dataIndices: [-3, -2, -1, 0, 1],
			});
			expect(
				list.getRenderData().elements.map(({ item }) => item),
			).toEqual(['12', '13', '14', '0', '1']);
		});

		it('recycles a negative window in animated mode', () => {
			const list = new FixedList(
				container,
				{
					id: 'loop-animated',
					performance: Performance.ANIMATED,
					visibleElements: { before: BEFORE, after: AFTER },
					looping: true,
					config: { scroll: SCROLL },
				},
				data,
			);
			for (let index = 0; index >= -5; index--) {
				const renderData = list.getRenderData();
				expect(
					visual(renderData.elements, renderData.baseOffset, index),
				).toBe(BEFORE * SCROLL);
				if (index === -1) {
					assertRenderData(renderData, focusSpy, {
						focus: 'loop-animated-1',
						baseOffset: SCROLL,
						dataIndices: [-2, -1, 0, 1, -3],
						offsets: [0, 0, 0, 0, -COUNT * SCROLL],
					});
					expect(renderData.elements.map(({ item }) => item)).toEqual(
						['13', '14', '0', '1', '12'],
					);
				}
				if (index > -5) {
					expect(list.moveBy(-1)).toBe(true);
				}
			}
		});
	});
});
