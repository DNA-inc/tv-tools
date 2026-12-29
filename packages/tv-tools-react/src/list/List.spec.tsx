import { type FocusEvent, type PropsWithChildren, createRef } from 'react';
import { act, render } from '@testing-library/react';
import { LEFT, RIGHT } from '@salik1992/tv-tools/control';
import type { FocusManager } from '@salik1992/tv-tools/focus';
import { toKeyboardEvent } from '@salik1992/tv-tools/html5';
import { BasicList } from '@salik1992/tv-tools/list/BasicList';
import { FirstToEndList } from '@salik1992/tv-tools/list/FirstToEndList';
import { FixedList } from '@salik1992/tv-tools/list/FixedList';
import { Performance } from '@salik1992/tv-tools/utils/Performance';
import { FocusProvider, Interactable } from '../focus';
import { ExposeFocusManager, assertFocusManager } from '../focus/mocks';
import { List } from './List';

const throttleMs = 300;
jest.useFakeTimers();

const focusManager = createRef<FocusManager>();
const Wrapper = ({ children }: PropsWithChildren) => (
	<FocusProvider id="focusRoot">
		{children}
		<ExposeFocusManager focusManager={focusManager} />
	</FocusProvider>
);

describe('List', () => {
	it('should render the list', () => {
		const { container, rerender, unmount } = render(null, {
			wrapper: Wrapper,
		});

		assertFocusManager(focusManager);
		const focusSpy = jest.spyOn(focusManager.current, 'focus');

		rerender(
			<List
				id="list"
				Implementation={BasicList}
				throttleMs={throttleMs}
				configuration={{
					performance: Performance.BASIC,
					visibleElements: 5,
					config: {
						navigatableElements: 3,
						scrolling: {
							first: 50,
							other: 100,
						},
					},
				}}
				data={Array.from({ length: 5 }, (_, i) => i.toString())}
				renderItem={({ id, dataIndex, onFocus, offset }) => (
					<Interactable
						id={id}
						key={id}
						data-data-index={dataIndex}
						data-offset={offset}
						onFocus={onFocus}
						onPress={jest.fn()}
					/>
				)}
				focusOnMount
			/>,
		);
		expect(container.innerHTML).toMatchSnapshot();
		expect(focusSpy).toHaveBeenCalledWith('list-0', {
			preventScroll: true,
		});
		unmount();
	});

	it('should move with keyboard, mouse wheel and virtual arrows', () => {
		const { container, rerender, unmount } = render(null, {
			wrapper: Wrapper,
		});

		assertFocusManager(focusManager);
		const focusSpy = jest.spyOn(focusManager.current, 'focus');

		rerender(
			<List
				id="list"
				Implementation={BasicList}
				throttleMs={throttleMs}
				configuration={{
					performance: Performance.BASIC,
					visibleElements: 7,
					config: {
						navigatableElements: 5,
						scrolling: {
							first: 50,
							other: 100,
						},
					},
				}}
				data={Array.from({ length: 5 }, (_, i) => i.toString())}
				renderItem={({ id, dataIndex, onFocus, offset }) => (
					<Interactable
						id={id}
						key={id}
						data-data-index={dataIndex}
						data-offset={offset}
						onFocus={onFocus}
						onPress={jest.fn()}
					/>
				)}
				focusOnMount
			/>,
		);

		// RIGHT
		act(() =>
			container
				.querySelector('#list-0')
				?.dispatchEvent(toKeyboardEvent(RIGHT, 'keydown')),
		);
		expect(focusSpy).toHaveBeenNthCalledWith(2, 'list-1', {
			preventScroll: true,
		});
		act(() => jest.advanceTimersByTime(throttleMs));

		// Wheel forward
		act(() =>
			container
				.querySelector('#list-1')
				?.dispatchEvent(
					new WheelEvent('wheel', { deltaY: 1, bubbles: true }),
				),
		);
		expect(focusSpy).toHaveBeenNthCalledWith(3, 'list-2', {
			preventScroll: true,
		});
		act(() => jest.advanceTimersByTime(throttleMs));

		// Next arrow
		act(() =>
			container
				.querySelector('.mouse-arrow.next')
				?.dispatchEvent(new MouseEvent('click', { bubbles: true })),
		);
		expect(focusSpy).toHaveBeenNthCalledWith(4, 'list-3', {
			preventScroll: true,
		});
		act(() => jest.advanceTimersByTime(throttleMs));

		// Previous arrow
		act(() =>
			container
				.querySelector('.mouse-arrow.previous')
				?.dispatchEvent(new MouseEvent('click', { bubbles: true })),
		);
		expect(focusSpy).toHaveBeenNthCalledWith(5, 'list-2', {
			preventScroll: true,
		});
		act(() => jest.advanceTimersByTime(throttleMs));

		// Wheel backward
		act(() =>
			container
				.querySelector('#list-2')
				?.dispatchEvent(
					new WheelEvent('wheel', { deltaY: -1, bubbles: true }),
				),
		);
		expect(focusSpy).toHaveBeenNthCalledWith(6, 'list-1', {
			preventScroll: true,
		});
		act(() => jest.advanceTimersByTime(throttleMs));

		// LEFT
		act(() =>
			container
				.querySelector('#list-1')
				?.dispatchEvent(toKeyboardEvent(LEFT, 'keydown')),
		);
		expect(focusSpy).toHaveBeenNthCalledWith(7, 'list-0', {
			preventScroll: true,
		});

		unmount();
	});

	it('renders the FirstToEndList and FixedList windows', () => {
		const renderItem = ({
			id,
			dataIndex,
			onFocus,
			offset,
		}: {
			id: string;
			dataIndex: number;
			onFocus: (event: FocusEvent) => void;
			offset: number;
		}) => (
			<Interactable
				id={id}
				key={id}
				data-data-index={dataIndex}
				data-offset={offset}
				onFocus={onFocus}
				onPress={jest.fn()}
			/>
		);
		const indicesOf = (container: HTMLElement) =>
			[...container.querySelectorAll('[data-data-index]')].map(
				(element) => element.getAttribute('data-data-index'),
			);
		const data = Array.from({ length: 15 }, (_, i) => i.toString());

		const firstToEnd = render(
			<List
				id="first-to-end"
				Implementation={FirstToEndList}
				configuration={{
					performance: Performance.BASIC,
					visibleElements: 6,
					config: {
						navigatableElements: 4,
						scroll: 200,
					},
				}}
				data={data}
				renderItem={renderItem}
			/>,
			{ wrapper: Wrapper },
		);
		expect(indicesOf(firstToEnd.container)).toEqual([
			'-1',
			'0',
			'1',
			'2',
			'3',
			'4',
		]);
		firstToEnd.unmount();

		const fixed = render(
			<List
				id="fixed"
				Implementation={FixedList}
				configuration={{
					performance: Performance.BASIC,
					visibleElements: { before: 2, after: 2 },
					config: { scroll: 200 },
				}}
				data={data}
				renderItem={renderItem}
			/>,
			{ wrapper: Wrapper },
		);
		expect(indicesOf(fixed.container)).toEqual(['-2', '-1', '0', '1', '2']);
		fixed.unmount();
	});

	it('scrolls the strip when the base offset is negative', () => {
		const { container, rerender, unmount } = render(null, {
			wrapper: Wrapper,
		});
		rerender(
			<List
				id="loop"
				Implementation={BasicList}
				configuration={{
					performance: Performance.ANIMATED,
					visibleElements: 7,
					looping: true,
					config: {
						navigatableElements: 5,
						scrolling: {
							first: 100,
							other: 200,
						},
					},
				}}
				data={Array.from({ length: 15 }, (_, i) => i.toString())}
				renderItem={({ id, dataIndex, onFocus, offset }) => (
					<Interactable
						id={id}
						key={id}
						data-data-index={dataIndex}
						data-offset={offset}
						onFocus={onFocus}
						onPress={jest.fn()}
					/>
				)}
			/>,
		);
		expect(
			container.querySelector('.list-inner-wrap')?.getAttribute('style'),
		).toBe('transform: translateX(100px);');
		unmount();
	});

	it('should stop automatic movement when unmounted', () => {
		const indexes: number[] = [];
		const { unmount } = render(
			<List
				id="list"
				Implementation={BasicList}
				configuration={{
					performance: Performance.BASIC,
					visibleElements: 5,
					autoAdvanceEveryMs: 1000,
					config: {
						navigatableElements: 3,
						scrolling: {
							first: 50,
							other: 100,
						},
					},
				}}
				data={['0', '1', '2', '3', '4']}
				renderItem={({ id, dataIndex, onFocus, offset }) => (
					<Interactable
						id={id}
						key={id}
						data-data-index={dataIndex}
						data-offset={offset}
						onFocus={onFocus}
						onPress={jest.fn()}
					/>
				)}
				onDataIndex={(index) => {
					indexes.push(index);
				}}
			/>,
			{ wrapper: Wrapper },
		);
		act(() => {
			jest.advanceTimersByTime(1000);
		});
		expect(indexes).toEqual([1]);
		unmount();
		act(() => {
			jest.advanceTimersByTime(5000);
		});
		expect(indexes).toEqual([1]);
	});
});
