import type { PropsWithChildren } from 'react';
import { createRef } from 'react';
import { renderHook } from '@testing-library/react';
import {
	BLUE,
	GREEN,
	type Key,
	RED,
	YELLOW,
} from '@salik1992/tv-tools/control';
import type { FocusManager } from '@salik1992/tv-tools/focus';
import { assignTargetId, toKeyboardEvent } from '@salik1992/tv-tools/html5';
import { FocusProvider } from './FocusProvider';
import { ExposeFocusManager } from './mocks';
import { useKeySequenceListener } from './useKeySequenceListener';

const focusManager = createRef<FocusManager>();
const press = (key: Key) => {
	const event = assignTargetId(toKeyboardEvent(key, 'keydown'));
	focusManager.current?.handleKeyEvent('keydown', 'bubble', {
		target: event.target ?? new EventTarget(),
		targetId: event.targetId,
		code: event.code,
		keyCode: event.keyCode,
		preventDefault: () => event.preventDefault(),
		stopPropagation: () => event.stopPropagation(),
	});
};
const Wrapper = ({ children }: PropsWithChildren) => (
	<FocusProvider>
		{children}
		<ExposeFocusManager focusManager={focusManager} />
	</FocusProvider>
);

describe('useKeySequenceListener', () => {
	it('should return a callback', () => {
		const callback = jest.fn();
		const { unmount } = renderHook(
			() =>
				useKeySequenceListener(
					[RED, YELLOW, GREEN, BLUE, YELLOW],
					callback,
					[],
				),
			{ wrapper: Wrapper },
		);
		press(RED);
		expect(callback).not.toHaveBeenCalled();
		press(YELLOW);
		expect(callback).not.toHaveBeenCalled();
		press(GREEN);
		expect(callback).not.toHaveBeenCalled();
		press(BLUE);
		expect(callback).not.toHaveBeenCalled();
		press(YELLOW);
		expect(callback).toHaveBeenCalled();

		callback.mockClear();
		unmount();

		press(RED);
		press(YELLOW);
		press(GREEN);
		press(BLUE);
		press(YELLOW);
		expect(callback).not.toHaveBeenCalled();
	});
});
