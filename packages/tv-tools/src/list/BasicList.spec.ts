import { FocusContainer, FocusManager } from '../focus';
import { Performance } from '../utils/Performance';
import { BasicList } from './BasicList';
import { assertRenderData } from './mocks';

describe('BasicList', () => {
	const focus = new FocusManager();
	const container = new FocusContainer(focus);
	const focusSpy = jest
		.spyOn(container, 'focusChild')
		.mockImplementation(() => {});

	describe('Performance.BASIC', () => {
		const list = new BasicList(
			container,
			{
				id: 'list',
				performance: Performance.BASIC,
				visibleElements: 7,
				config: {
					navigatableElements: 5,
					scrolling: {
						first: 100,
						other: 200,
					},
				},
			},
			Array.from({ length: 15 }, (_, i) => i.toString()),
		);

		it('should render list at index 0', () => {
			assertRenderData(list.getRenderData(), focusSpy, {
				baseOffset: 0,
				nextArrow: true,
				previousArrow: false,
				ids: [
					'list-0',
					'list-1',
					'list-2',
					'list-3',
					'list-4',
					'list-5',
					'list-6',
				],
				dataIndices: [0, 1, 2, 3, 4, 5, 6],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
		});

		it('should move forward', () => {
			expect(list.moveBy(1)).toBe(true);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				baseOffset: 0,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [0, 1, 2, 3, 4, 5, 6],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-2',
				baseOffset: 0,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [0, 1, 2, 3, 4, 5, 6],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-3',
				baseOffset: 0,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [0, 1, 2, 3, 4, 5, 6],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-4',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [0, 1, 2, 3, 4, 5, 6],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-4',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [1, 2, 3, 4, 5, 6, 7],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-4',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [2, 3, 4, 5, 6, 7, 8],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-4',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [3, 4, 5, 6, 7, 8, 9],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-4',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [4, 5, 6, 7, 8, 9, 10],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-4',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [5, 6, 7, 8, 9, 10, 11],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-4',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [6, 7, 8, 9, 10, 11, 12],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-4',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [7, 8, 9, 10, 11, 12, 13],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-4',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [8, 9, 10, 11, 12, 13, 14],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-4',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [9, 10, 11, 12, 13, 14, 15],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			expect(list.moveBy(1)).toBe(true);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-4',
				baseOffset: -100,
				nextArrow: false,
				previousArrow: true,
				dataIndices: [10, 11, 12, 13, 14, 15, 16],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			expect(list.moveBy(1)).toBe(false);
			assertRenderData(list.getRenderData(), focusSpy, {
				baseOffset: -100,
				nextArrow: false,
				previousArrow: true,
				dataIndices: [10, 11, 12, 13, 14, 15, 16],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
		});

		it('should move backward', () => {
			expect(list.moveBy(-1)).toBe(true);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-3',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [10, 11, 12, 13, 14, 15, 16],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-2',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [10, 11, 12, 13, 14, 15, 16],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [10, 11, 12, 13, 14, 15, 16],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [9, 10, 11, 12, 13, 14, 15],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [8, 9, 10, 11, 12, 13, 14],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [7, 8, 9, 10, 11, 12, 13],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [6, 7, 8, 9, 10, 11, 12],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [5, 6, 7, 8, 9, 10, 11],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [4, 5, 6, 7, 8, 9, 10],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [3, 4, 5, 6, 7, 8, 9],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [2, 3, 4, 5, 6, 7, 8],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [1, 2, 3, 4, 5, 6, 7],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [0, 1, 2, 3, 4, 5, 6],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			expect(list.moveBy(-1)).toBe(true);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-0',
				baseOffset: 0,
				nextArrow: true,
				previousArrow: false,
				dataIndices: [0, 1, 2, 3, 4, 5, 6],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			expect(list.moveBy(-1)).toBe(false);
		});

		it('should manage jumps', () => {
			list.moveTo(3);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-3',
				baseOffset: 0,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [0, 1, 2, 3, 4, 5, 6],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveTo(14);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-4',
				baseOffset: -100,
				nextArrow: false,
				previousArrow: true,
				dataIndices: [10, 11, 12, 13, 14, 15, 16],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveTo(11);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [10, 11, 12, 13, 14, 15, 16],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveTo(0);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-0',
				baseOffset: 0,
				nextArrow: true,
				previousArrow: false,
				dataIndices: [0, 1, 2, 3, 4, 5, 6],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
		});
	});

	describe('Performance.ANIMATED', () => {
		const list = new BasicList(
			container,
			{
				id: 'list',
				performance: Performance.ANIMATED,
				visibleElements: 7,
				config: {
					navigatableElements: 5,
					scrolling: {
						first: 100,
						other: 200,
					},
				},
			},
			Array.from({ length: 15 }, (_, i) => i.toString()),
		);

		it('should render list at index 0', () => {
			assertRenderData(list.getRenderData(), focusSpy, {
				baseOffset: 0,
				nextArrow: true,
				previousArrow: false,
				ids: [
					'list-0',
					'list-1',
					'list-2',
					'list-3',
					'list-4',
					'list-5',
					'list-6',
				],
				dataIndices: [0, 1, 2, 3, 4, 5, 6],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
		});

		it('shoudl move forward', () => {
			expect(list.moveBy(1)).toBe(true);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				baseOffset: 0,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [0, 1, 2, 3, 4, 5, 6],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-2',
				baseOffset: 0,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [0, 1, 2, 3, 4, 5, 6],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-3',
				baseOffset: 0,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [0, 1, 2, 3, 4, 5, 6],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-4',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [0, 1, 2, 3, 4, 5, 6],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-5',
				baseOffset: -300,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [7, 1, 2, 3, 4, 5, 6],
				offsets: [1400, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-6',
				baseOffset: -500,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [7, 8, 2, 3, 4, 5, 6],
				offsets: [1400, 1400, 0, 0, 0, 0, 0],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-0',
				baseOffset: -700,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [7, 8, 9, 3, 4, 5, 6],
				offsets: [1400, 1400, 1400, 0, 0, 0, 0],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				baseOffset: -900,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [7, 8, 9, 10, 4, 5, 6],
				offsets: [1400, 1400, 1400, 1400, 0, 0, 0],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-2',
				baseOffset: -1100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [7, 8, 9, 10, 11, 5, 6],
				offsets: [1400, 1400, 1400, 1400, 1400, 0, 0],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-3',
				baseOffset: -1300,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [7, 8, 9, 10, 11, 12, 6],
				offsets: [1400, 1400, 1400, 1400, 1400, 1400, 0],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-4',
				baseOffset: -1500,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [7, 8, 9, 10, 11, 12, 13],
				offsets: [1400, 1400, 1400, 1400, 1400, 1400, 1400],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-5',
				baseOffset: -1700,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [14, 8, 9, 10, 11, 12, 13],
				offsets: [2800, 1400, 1400, 1400, 1400, 1400, 1400],
			});
			list.moveBy(1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-6',
				baseOffset: -1900,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [14, 15, 9, 10, 11, 12, 13],
				offsets: [2800, 2800, 1400, 1400, 1400, 1400, 1400],
			});
			expect(list.moveBy(1)).toBe(true);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-0',
				baseOffset: -2100,
				nextArrow: false,
				previousArrow: true,
				dataIndices: [14, 15, 16, 10, 11, 12, 13],
				offsets: [2800, 2800, 2800, 1400, 1400, 1400, 1400],
			});
			expect(list.moveBy(1)).toBe(false);
			assertRenderData(list.getRenderData(), focusSpy, {
				baseOffset: -2100,
				nextArrow: false,
				previousArrow: true,
				dataIndices: [14, 15, 16, 10, 11, 12, 13],
				offsets: [2800, 2800, 2800, 1400, 1400, 1400, 1400],
			});
		});

		it('should move backward', () => {
			expect(list.moveBy(-1)).toBe(true);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-6',
				baseOffset: -2100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [14, 15, 16, 10, 11, 12, 13],
				offsets: [2800, 2800, 2800, 1400, 1400, 1400, 1400],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-5',
				baseOffset: -2100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [14, 15, 16, 10, 11, 12, 13],
				offsets: [2800, 2800, 2800, 1400, 1400, 1400, 1400],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-4',
				baseOffset: -2100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [14, 15, 16, 10, 11, 12, 13],
				offsets: [2800, 2800, 2800, 1400, 1400, 1400, 1400],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-3',
				baseOffset: -1900,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [14, 15, 9, 10, 11, 12, 13],
				offsets: [2800, 2800, 1400, 1400, 1400, 1400, 1400],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-2',
				baseOffset: -1700,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [14, 8, 9, 10, 11, 12, 13],
				offsets: [2800, 1400, 1400, 1400, 1400, 1400, 1400],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				baseOffset: -1500,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [7, 8, 9, 10, 11, 12, 13],
				offsets: [1400, 1400, 1400, 1400, 1400, 1400, 1400],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-0',
				baseOffset: -1300,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [7, 8, 9, 10, 11, 12, 6],
				offsets: [1400, 1400, 1400, 1400, 1400, 1400, 0],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-6',
				baseOffset: -1100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [7, 8, 9, 10, 11, 5, 6],
				offsets: [1400, 1400, 1400, 1400, 1400, 0, 0],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-5',
				baseOffset: -900,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [7, 8, 9, 10, 4, 5, 6],
				offsets: [1400, 1400, 1400, 1400, 0, 0, 0],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-4',
				baseOffset: -700,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [7, 8, 9, 3, 4, 5, 6],
				offsets: [1400, 1400, 1400, 0, 0, 0, 0],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-3',
				baseOffset: -500,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [7, 8, 2, 3, 4, 5, 6],
				offsets: [1400, 1400, 0, 0, 0, 0, 0],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-2',
				baseOffset: -300,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [7, 1, 2, 3, 4, 5, 6],
				offsets: [1400, 0, 0, 0, 0, 0, 0],
			});
			list.moveBy(-1);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-1',
				baseOffset: -100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [0, 1, 2, 3, 4, 5, 6],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			expect(list.moveBy(-1)).toBe(true);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-0',
				baseOffset: 0,
				nextArrow: true,
				previousArrow: false,
				dataIndices: [0, 1, 2, 3, 4, 5, 6],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			expect(list.moveBy(-1)).toBe(false);
			assertRenderData(list.getRenderData(), focusSpy, {
				baseOffset: 0,
				nextArrow: true,
				previousArrow: false,
				dataIndices: [0, 1, 2, 3, 4, 5, 6],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
		});

		it('should manage jumps', () => {
			list.moveTo(3);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-3',
				baseOffset: 0,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [0, 1, 2, 3, 4, 5, 6],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
			list.moveTo(14);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-0',
				baseOffset: -2100,
				nextArrow: false,
				previousArrow: true,
				dataIndices: [14, 15, 16, 10, 11, 12, 13],
				offsets: [2800, 2800, 2800, 1400, 1400, 1400, 1400],
			});
			list.moveTo(11);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-4',
				baseOffset: -2100,
				nextArrow: true,
				previousArrow: true,
				dataIndices: [14, 15, 16, 10, 11, 12, 13],
				offsets: [2800, 2800, 2800, 1400, 1400, 1400, 1400],
			});
			list.moveTo(0);
			assertRenderData(list.getRenderData(), focusSpy, {
				focus: 'list-0',
				baseOffset: 0,
				nextArrow: true,
				previousArrow: false,
				dataIndices: [0, 1, 2, 3, 4, 5, 6],
				offsets: [0, 0, 0, 0, 0, 0, 0],
			});
		});
	});

	describe('looping', () => {
		const data = Array.from({ length: 15 }, (_, i) => i.toString());
		const config = {
			navigatableElements: 5,
			scrolling: {
				first: 100,
				other: 200,
			},
		};

		const loopingList = (
			id: string,
			performance: Performance,
			options?: { initialIndex?: number; items?: string[] },
		) =>
			new BasicList(
				container,
				{
					id,
					performance,
					visibleElements: 7,
					looping: true,
					initialIndex: options?.initialIndex,
					config,
				},
				options?.items ?? data,
			);

		describe('Performance.BASIC', () => {
			it('starts already scrolled with one look-behind slot', () => {
				focusSpy.mockClear();
				const list = loopingList('loop', Performance.BASIC);
				expect(focusSpy).not.toHaveBeenCalled();
				assertRenderData(list.getRenderData(), focusSpy, {
					baseOffset: -100,
					nextArrow: true,
					previousArrow: true,
					dataIndices: [-1, 0, 1, 2, 3, 4, 5],
					offsets: [0, 0, 0, 0, 0, 0, 0],
				});
				expect(
					list.getRenderData().elements.map(({ item }) => item),
				).toEqual(['14', '0', '1', '2', '3', '4', '5']);
			});

			it('keeps one look-behind when the navigatable window is wide', () => {
				focusSpy.mockClear();
				const list = new BasicList(
					container,
					{
						id: 'loop-wide',
						performance: Performance.BASIC,
						visibleElements: 9,
						looping: true,
						config: {
							navigatableElements: 7,
							scrolling: config.scrolling,
						},
					},
					data,
				);
				expect(focusSpy).not.toHaveBeenCalled();
				assertRenderData(list.getRenderData(), focusSpy, {
					baseOffset: -100,
					dataIndices: [-1, 0, 1, 2, 3, 4, 5, 6, 7],
				});
				expect(
					list.getRenderData().elements.map(({ item }) => item),
				).toEqual(['14', '0', '1', '2', '3', '4', '5', '6', '7']);
			});

			it('walks focus forward and then scrolls from the pin', () => {
				const list = loopingList('loop-forward', Performance.BASIC);
				expect(list.moveBy(1)).toBe(true);
				assertRenderData(list.getRenderData(), focusSpy, {
					focus: 'loop-forward-2',
					baseOffset: -100,
					dataIndices: [-1, 0, 1, 2, 3, 4, 5],
				});
				list.moveBy(1);
				list.moveBy(1);
				expect(list.moveBy(1)).toBe(true);
				assertRenderData(list.getRenderData(), focusSpy, {
					focus: 'loop-forward-4',
					baseOffset: -100,
					dataIndices: [0, 1, 2, 3, 4, 5, 6],
				});
				expect(list.moveBy(1)).toBe(true);
				assertRenderData(list.getRenderData(), focusSpy, {
					focus: 'loop-forward-4',
					baseOffset: -100,
					dataIndices: [1, 2, 3, 4, 5, 6, 7],
				});
			});

			it('scrolls backward with focus held on the first navigatable slot', () => {
				const list = loopingList('loop-back', Performance.BASIC);
				expect(list.moveBy(-1)).toBe(true);
				assertRenderData(list.getRenderData(), focusSpy, {
					focus: 'loop-back-1',
					baseOffset: -100,
					dataIndices: [-2, -1, 0, 1, 2, 3, 4],
				});
			});

			it('lands a backward jump on the backward pin', () => {
				const list = loopingList('loop-jump', Performance.BASIC);
				list.moveTo(10);
				list.moveTo(0);
				assertRenderData(list.getRenderData(), focusSpy, {
					focus: 'loop-jump-1',
					baseOffset: -100,
					dataIndices: [-1, 0, 1, 2, 3, 4, 5],
				});
				expect(
					list.getRenderData().elements.map(({ item }) => item),
				).toEqual(['14', '0', '1', '2', '3', '4', '5']);
			});

			it('finds the wrapped item when the data is replaced', () => {
				const list = loopingList('loop-data', Performance.BASIC);
				list.moveBy(-1);
				list.updateData([...data]);
				assertRenderData(list.getRenderData(), focusSpy, {
					focus: 'loop-data-4',
					baseOffset: -100,
					dataIndices: [10, 11, 12, 13, 14, 15, 16],
				});
				expect(
					list.getRenderData().elements.map(({ item }) => item),
				).toEqual(['10', '11', '12', '13', '14', '0', '1']);
			});

			it('opens a later index by walking forward from the scrolled start', () => {
				const list = loopingList('loop-initial', Performance.BASIC, {
					initialIndex: 2,
				});
				assertRenderData(list.getRenderData(), focusSpy, {
					focus: 'loop-initial-3',
					baseOffset: -100,
					dataIndices: [-1, 0, 1, 2, 3, 4, 5],
				});
			});

			it('clears the scroll at the start of the integer range', () => {
				const list = loopingList('loop-edge', Performance.BASIC);
				expect(list.moveTo(Number.MIN_SAFE_INTEGER)).toBe(true);
				assertRenderData(list.getRenderData(), focusSpy, {
					focus: 'loop-edge-1',
					baseOffset: 0,
					previousArrow: false,
					nextArrow: true,
				});
				expect(list.moveBy(-1)).toBe(false);
				expect(list.moveBy(1)).toBe(true);
				assertRenderData(list.getRenderData(), focusSpy, {
					focus: 'loop-edge-2',
					baseOffset: -100,
					previousArrow: true,
				});
			});
		});

		describe('Performance.ANIMATED', () => {
			const visualOf = (
				elements: { dataIndex: number; offset: number }[],
				baseOffset: number,
				dataIndex: number,
			) => {
				const slot = elements.findIndex(
					(element) => element.dataIndex === dataIndex,
				);
				return (
					slot * config.scrolling.other +
					elements[slot].offset +
					baseOffset
				);
			};

			it('recycles the scrolled index 0 window', () => {
				focusSpy.mockClear();
				const list = loopingList('loop-animated', Performance.ANIMATED);
				expect(focusSpy).not.toHaveBeenCalled();
				assertRenderData(list.getRenderData(), focusSpy, {
					baseOffset: 100,
					nextArrow: true,
					previousArrow: true,
					dataIndices: [0, 1, 2, 3, 4, 5, -1],
					offsets: [0, 0, 0, 0, 0, 0, -1400],
				});
				expect(
					list.getRenderData().elements.map(({ item }) => item),
				).toEqual(['0', '1', '2', '3', '4', '5', '14']);
				expect(
					visualOf(
						list.getRenderData().elements,
						list.getRenderData().baseOffset,
						0,
					),
				).toBe(100);
			});

			it('moves focus forward before it scrolls', () => {
				const list = loopingList(
					'loop-animated-forward',
					Performance.ANIMATED,
				);
				expect(list.moveBy(1)).toBe(true);
				assertRenderData(list.getRenderData(), focusSpy, {
					focus: 'loop-animated-forward-1',
					baseOffset: 100,
					dataIndices: [0, 1, 2, 3, 4, 5, -1],
					offsets: [0, 0, 0, 0, 0, 0, -1400],
				});
			});

			it('keeps the focused item in place while scrolling backward', () => {
				const list = loopingList(
					'loop-animated-back',
					Performance.ANIMATED,
				);
				for (let index = 0; index >= -4; index--) {
					const renderData = list.getRenderData();
					expect(
						visualOf(
							renderData.elements,
							renderData.baseOffset,
							index,
						),
					).toBe(100);
					if (index > -4) {
						expect(list.moveBy(-1)).toBe(true);
					}
				}
			});

			it('clears the scroll at the start of the integer range', () => {
				const list = loopingList(
					'loop-animated-edge',
					Performance.ANIMATED,
				);
				expect(list.moveTo(Number.MIN_SAFE_INTEGER)).toBe(true);
				assertRenderData(list.getRenderData(), focusSpy, {
					baseOffset: 0,
					previousArrow: false,
					nextArrow: true,
				});
				expect(list.moveBy(-1)).toBe(false);
				expect(list.moveBy(1)).toBe(true);
				expect(list.getRenderData().baseOffset).not.toBe(0);
				expect(list.getRenderData().previousArrow).toBe(true);
			});
		});

		it('does not loop an empty list', () => {
			const list = loopingList('loop-empty', Performance.BASIC, {
				items: [],
			});
			assertRenderData(list.getRenderData(), focusSpy, {
				baseOffset: 0,
				previousArrow: false,
				nextArrow: false,
				dataIndices: [0, 1, 2, 3, 4, 5, 6],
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
				undefined,
			]);
			expect(list.moveBy(1)).toBe(false);
			expect(list.moveBy(-1)).toBe(false);
			expect(list.moveTo(3)).toBe(false);
		});
	});
});

describe('BasicList autoAdvanceEveryMs', () => {
	class ExposedList extends BasicList<string> {
		public currentIndex() {
			return this.dataIndex;
		}
	}

	const data = Array.from({ length: 15 }, (_, i) => i.toString());
	const config = {
		navigatableElements: 5,
		scrolling: {
			first: 100,
			other: 200,
		},
	};

	beforeEach(() => {
		jest.useFakeTimers();
	});

	afterEach(() => {
		jest.useRealTimers();
	});

	const create = (
		options: {
			autoAdvanceEveryMs?: number;
			looping?: boolean;
			initialIndex?: number;
		} = {},
	) => {
		const focus = new FocusManager();
		const container = new FocusContainer(focus, 'carousel');
		const list = new ExposedList(
			container,
			{
				id: 'carousel',
				performance: Performance.BASIC,
				visibleElements: 7,
				...options,
				config,
			},
			data,
		);
		return { focus, container, list };
	};

	it('should move the window forward without taking focus', () => {
		const { focus, container, list } = create({ autoAdvanceEveryMs: 1000 });
		const focusSpy = jest.spyOn(container, 'focusChild');
		jest.advanceTimersByTime(1000);
		expect(list.currentIndex()).toBe(1);
		expect(focusSpy).not.toHaveBeenCalled();
		expect(focus.focusTrappedInContainer).toBeUndefined();
		expect(
			list.getRenderData().elements.map(({ dataIndex }) => dataIndex),
		).toEqual([0, 1, 2, 3, 4, 5, 6]);
		list.destroy();
	});

	it('should keep looping past the last item', () => {
		const { list } = create({
			autoAdvanceEveryMs: 1000,
			looping: true,
		});
		list.moveTo(14);
		jest.advanceTimersByTime(1000);
		expect(list.currentIndex()).toBe(15);
		expect(
			list.getRenderData().elements.find((element) => {
				return element.dataIndex === 15;
			})?.item,
		).toBe('0');
		list.destroy();
	});

	it('should continue from initialIndex', () => {
		const { list } = create({
			autoAdvanceEveryMs: 1000,
			initialIndex: 2,
		});
		expect(list.currentIndex()).toBe(2);
		jest.advanceTimersByTime(1000);
		expect(list.currentIndex()).toBe(3);
		list.destroy();
	});

	it('should stop when destroyed', () => {
		const { list } = create({ autoAdvanceEveryMs: 1000 });
		list.destroy();
		jest.advanceTimersByTime(5000);
		expect(list.currentIndex()).toBe(0);
	});
});
