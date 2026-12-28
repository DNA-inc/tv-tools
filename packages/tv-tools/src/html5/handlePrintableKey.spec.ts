import { VirtualKeyboard } from '../virtual-keyboard/VirtualKeyboard';
import { HtmlTextInput } from './HtmlTextInput';
import { handlePrintableKey } from './handlePrintableKey';

const LAYOUT = {
	abc: {
		initialKey: 'a',
		keys: [['a']],
	},
};

describe('handlePrintableKey', () => {
	const keyboard = new VirtualKeyboard(LAYOUT);
	const input = document.createElement('input');

	beforeEach(() => {
		input.value = '';
		keyboard.assignInput(new HtmlTextInput(input));
	});

	it('should insert a printable character', () => {
		expect(handlePrintableKey(keyboard, { key: 'a' })).toBe(true);
		expect(input.value).toBe('a');
	});

	it('should ignore non-printable key names', () => {
		expect(handlePrintableKey(keyboard, { key: 'Shift' })).toBe(false);
		expect(handlePrintableKey(keyboard, { key: 'Enter' })).toBe(false);
		expect(input.value).toBe('');
	});
});
