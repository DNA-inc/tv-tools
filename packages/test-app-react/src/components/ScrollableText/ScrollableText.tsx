import {
	type PropsWithChildren,
	useCallback,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import {
	FocusContext,
	useFocusContainer,
} from '@salik1992/tv-tools-react/focus';
import { Button } from '../Button';
import { P } from '../Typography';
import * as css from './ScrollableText.module.scss';

export const ScrollableText = ({
	children,
	onClose,
}: PropsWithChildren<{ onClose: () => boolean }>) => {
	const { focusContextValue, useOnUp, useOnDown } = useFocusContainer();

	const wrapRef = useRef<HTMLDivElement>(null);
	const textRef = useRef<HTMLDivElement>(null);
	const [isScrollable, setIsScrollable] = useState(false);
	const [scroll, setScroll] = useState(0);
	const availableHeightRef = useRef(Number.MAX_SAFE_INTEGER);
	const scrollHeightRef = useRef(0);

	const scrollUp = useCallback(() => {
		setScroll((currentScroll) =>
			Math.max(
				Math.ceil(currentScroll - availableHeightRef.current * 0.66),
				0,
			),
		);
		return true;
	}, [setScroll, availableHeightRef.current, scrollHeightRef.current]);

	const scrollDown = useCallback(() => {
		setScroll((currentScroll) =>
			Math.min(
				Math.ceil(currentScroll + availableHeightRef.current * 0.66),
				scrollHeightRef.current - availableHeightRef.current,
			),
		);
		return true;
	}, [setScroll, availableHeightRef.current, scrollHeightRef.current]);

	useOnUp(scrollUp);
	useOnDown(scrollDown);

	useLayoutEffect(() => {
		if (wrapRef.current) {
			availableHeightRef.current =
				wrapRef.current.getBoundingClientRect().height;
		}
		if (textRef.current) {
			scrollHeightRef.current =
				textRef.current.getBoundingClientRect().height;
		}
		console.log({ scrollHeightRef, availableHeightRef });
		setIsScrollable(scrollHeightRef.current > availableHeightRef.current);
	}, [children]);

	const scrollerStyle = useMemo(() => {
		const height = Math.ceil(
			(availableHeightRef.current / scrollHeightRef.current) *
				availableHeightRef.current,
		);
		return {
			height,
			transform: `translateY(${(scroll * (availableHeightRef.current - height - 40)) / (scrollHeightRef.current - availableHeightRef.current)}px)`,
		};
	}, [scroll, availableHeightRef.current, scrollHeightRef.current]);

	const upArrowStyle = useMemo(
		() =>
			({
				visibility: scroll > 0 ? 'visible' : 'hidden',
			}) as const,
		[scroll],
	);

	const downArrowStyle = useMemo(
		() =>
			({
				visibility:
					scroll <
					scrollHeightRef.current - availableHeightRef.current
						? 'visible'
						: 'hidden',
			}) as const,
		[scroll, availableHeightRef.current, scrollHeightRef.current],
	);

	return (
		<FocusContext value={focusContextValue}>
			<div className={css.wrap} ref={wrapRef}>
				<P
					className={css.text}
					ref={textRef}
					style={{ transform: `translateY(-${scroll}px)` }}
				>
					{children}
				</P>
				{isScrollable && (
					<div className={css.scrollbar}>
						<div
							className={`${css['scroll-arrow']} ${css.up}`}
							style={upArrowStyle}
						>
							▲
						</div>
						<div className={css.scroller} style={scrollerStyle} />
						<div
							className={`${css['scroll-arrow']} ${css.down}`}
							style={downArrowStyle}
						>
							▼
						</div>
					</div>
				)}
			</div>
			<div className={css.centered}>
				<Button type="primary" onPress={onClose} focusOnMount>
					Close
				</Button>
			</div>
		</FocusContext>
	);
};
