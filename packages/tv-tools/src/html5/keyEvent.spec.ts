import { KeyInternal } from '../control/KeyInternal';
import { toKeyboardEvent } from './keyEvent';

describe('toKeyboardEvent', () => {
	it('should build a bubbling keyboard event from the key', () => {
		const enter = new KeyInternal([13], ['Enter']);
		const event = toKeyboardEvent(enter, 'keydown');
		expect(event).toBeInstanceOf(KeyboardEvent);
		expect(event.type).toBe('keydown');
		expect(event.code).toBe('Enter');
		expect(event.keyCode).toBe(13);
		expect(event.bubbles).toBe(true);
		expect(enter.is(event)).toBe(true);
	});

	it('should use the rtl codes when asked', () => {
		const left = new KeyInternal([37], ['ArrowLeft'], [39], ['ArrowRight']);
		const event = toKeyboardEvent(left, 'keyup', { rtl: true });
		expect(event.type).toBe('keyup');
		expect(event.code).toBe('ArrowRight');
		expect(event.keyCode).toBe(39);
	});
});
