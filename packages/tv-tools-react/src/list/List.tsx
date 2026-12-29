import {
	type MouseEvent,
	type ReactNode,
	type WheelEvent,
	useCallback,
	useEffect,
	useMemo,
	useState,
} from 'react';
import type { ControlEvent, ControlListener } from '@salik1992/tv-tools/focus';
import type {
	ListImplementation,
	ListSetup,
	ListVisibleElements,
	RenderData,
	RenderDataElement,
} from '@salik1992/tv-tools/list';
import { FocusContext, useFocusContainer } from '../focus';
import { type WithDomFocus, withDomFocus } from '../utils/domFocus';
import { useThrottledCallback } from '../utils/useThrottledCallback';

const ignoreKey: ControlListener = () => false;

/**
 * List component.
 */
export const List = <
	T,
	Configuration extends Record<string, unknown>,
	VisibleElements extends ListVisibleElements = number,
>({
	id,
	Implementation,
	configuration,
	renderItem,
	data,
	orientation = 'horizontal',
	focusOnMount = false,
	throttleMs = 300,
	ignoreRtl,
	onDataIndex,
}: {
	/* The optional ID to use for focus and the list. */
	id?: string;
	/* The behavior of the list. */
	Implementation: ListImplementation<
		T,
		ListSetup<T, Configuration, VisibleElements>
	>;
	/* The configuration of the list. */
	configuration: Omit<ListSetup<T, Configuration, VisibleElements>, 'id'>;
	/* The function that renders each element. */
	renderItem: (element: WithDomFocus<RenderDataElement<T>>) => ReactNode;
	/* The data to render in the list. */
	data: T[];
	/* Orientation of the list that will change control keys. Default: horizontal */
	orientation?: 'vertical' | 'horizontal';
	/* Whether the horizontal list should render ltr even in rtl. */
	ignoreRtl?: boolean;
	/* Whether the list should auto focus when mounted. */
	focusOnMount?: boolean;
	/* The time used for throttling the movement. */
	throttleMs?: number;
	/* The listener for changes in data index. */
	onDataIndex?: (index: number) => void;
}) => {
	const {
		container,
		focusContextValue,
		useOnUp,
		useOnDown,
		useOnLeft,
		useOnRight,
	} = useFocusContainer(id);

	// List instance
	const list = useMemo(
		() =>
			new Implementation(
				container,
				{
					id: container.id,
					...configuration,
				},
				data,
			),
		[Implementation, container],
	);

	// Stop the auto-advance timer when the list leaves the tree.
	useEffect(
		() => () => {
			list.destroy();
		},
		[list],
	);

	// Render data from the list
	const [renderData, setRenderData] = useState(list.getRenderData());

	// Focusing on mount
	useEffect(() => {
		if (focusOnMount) {
			container.focus({ preventScroll: true });
		}
	}, [focusOnMount]);

	// Update data when they change
	useEffect(() => {
		list.updateData(data);
	}, [data, list]);

	const onRenderData = useCallback(
		(newRenderData: RenderData<T>) => {
			setRenderData(newRenderData);
		},
		[setRenderData],
	);

	// Backwards movement from keys
	const backward = useThrottledCallback(
		(e?: ControlEvent) => {
			return list.moveBy(-1, e?.targetId);
		},
		[list, renderData],
		{ throttledReturn: true, limitMs: throttleMs },
	);

	// Forwards movement from keys
	const forward = useThrottledCallback(
		(e?: ControlEvent) => {
			return list.moveBy(1, e?.targetId);
		},
		[list, renderData],
		{ throttledReturn: true, limitMs: throttleMs },
	);

	// Hooks must run on every render. The unused axis ignores the key.
	const horizontal = orientation === 'horizontal';
	useOnLeft(
		horizontal ? backward : ignoreKey,
		[horizontal ? backward : ignoreKey],
		{ ignoreRtl },
	);
	useOnRight(
		horizontal ? forward : ignoreKey,
		[horizontal ? forward : ignoreKey],
		{ ignoreRtl },
	);
	useOnUp(horizontal ? ignoreKey : backward);
	useOnDown(horizontal ? ignoreKey : forward);

	// Scrolling the wheel with pointer wheel.
	const onWheel = useThrottledCallback(
		(e: WheelEvent<HTMLElement>) => {
			const delta = e.deltaX || e.deltaY;
			let processed = false;
			if (delta < 0) {
				processed = list.moveBy(-1);
			} else if (delta > 0) {
				processed = list.moveBy(1);
			}
			if (processed) {
				e.stopPropagation();
			}
		},
		[list, renderData],
		{ throttledReturn: undefined, limitMs: throttleMs },
	);

	const onMousePrevious = useCallback(
		(e: MouseEvent) => {
			e.preventDefault();
			e.stopPropagation();
			backward();
		},
		[backward],
	);

	const onMouseNext = useCallback(
		(e: MouseEvent) => {
			e.preventDefault();
			e.stopPropagation();
			forward();
		},
		[forward],
	);

	useEffect(() => {
		list.addEventListener('renderData', onRenderData);
		return () => list.removeEventListener('renderData', onRenderData);
	}, [list, onRenderData]);

	useEffect(() => {
		if (typeof onDataIndex === 'function') {
			list.addEventListener('dataIndex', onDataIndex);
			return () => list.removeEventListener('dataIndex', onDataIndex);
		}
	}, [list, onDataIndex]);

	return (
		<FocusContext.Provider value={focusContextValue}>
			<div className="list" onWheel={onWheel}>
				<div
					className="list-inner-wrap"
					style={{
						transform: `translate${orientation === 'horizontal' ? 'X' : 'Y'}(${renderData.baseOffset}px)`,
					}}
				>
					{renderData.elements.map((element) =>
						renderItem(withDomFocus(element)),
					)}
				</div>
				{renderData.previousArrow && (
					<div
						className="mouse-arrow previous"
						onClick={onMousePrevious}
					/>
				)}
				{renderData.nextArrow && (
					<div className="mouse-arrow next" onClick={onMouseNext} />
				)}
			</div>
		</FocusContext.Provider>
	);
};
