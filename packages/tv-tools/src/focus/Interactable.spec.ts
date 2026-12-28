import { BACK, ENTER, type Key } from '../control';
import type { Focusable } from '../platform/types';
import { FocusManager } from './FocusManager';
import { Interactable } from './Interactable';

const keyEvent = (key: Key) => ({
	target: new EventTarget(),
	targetId: 'interactable',
	code: key.toKeyInformation().code,
	keyCode: key.toKeyInformation().keyCode,
	preventDefault: jest.fn(),
	stopPropagation: jest.fn(),
});

const createFocusable = (): jest.Mocked<Focusable> => ({
	focus: jest.fn(),
	setFocusId: jest.fn(),
	setTabIndex: jest.fn(),
});

describe('Interactable', () => {
	const focus = new FocusManager();
	const onPress = jest.fn(() => true);
	let focusable: jest.Mocked<Focusable>;
	let interactable: Interactable;

	beforeEach(() => {
		onPress.mockClear();
		focusable = createFocusable();
		interactable = new Interactable(focus, 'interactable', 1);
		interactable.setOnPress(onPress);
	});

	afterEach(() => {
		interactable.destroy();
	});

	describe('focus handling', () => {
		it('should wait to focus until a view is attached', () => {
			focus.focus('interactable', { preventScroll: true });
			expect(focusable.focus).not.toHaveBeenCalled();
			interactable.setFocusable(focusable);
			expect(focusable.setFocusId).toHaveBeenCalledWith('interactable');
			expect(focusable.setTabIndex).toHaveBeenCalledWith(1);
			expect(focusable.focus).toHaveBeenCalledWith({
				preventScroll: true,
			});
		});

		it('should focus the view directly when it is already attached', () => {
			interactable.setFocusable(focusable);
			focusable.focus.mockClear();
			focus.focus('interactable');
			expect(focusable.focus).toHaveBeenCalled();
		});

		it('should update tabIndex', () => {
			interactable.setFocusable(focusable);
			interactable.updateTabIndex(10);
			expect(focusable.setTabIndex).toHaveBeenCalledWith(10);
		});

		it('should stop focusing a view after it is cleared', () => {
			interactable.setFocusable(focusable);
			interactable.setFocusable(null);
			focusable.focus.mockClear();
			focus.focus('interactable');
			expect(focusable.focus).not.toHaveBeenCalled();
			expect(focus.focusTrappedInContainer).toBe('interactable');
		});
	});

	describe('enter', () => {
		it('should call onPress when ENTER is pressed', () => {
			focus.handleKeyEvent('keydown', 'bubble', keyEvent(ENTER));
			expect(onPress).toHaveBeenCalled();
		});

		it('should not call onPress when something else is pressed', () => {
			focus.handleKeyEvent('keydown', 'bubble', keyEvent(BACK));
			expect(onPress).not.toHaveBeenCalled();
		});
	});

	describe('cleaning', () => {
		it('should remove its focus registration on destroy', () => {
			const removeSpy = jest.spyOn(focus, 'removeFocusId');
			interactable.destroy();
			expect(removeSpy).toHaveBeenCalledWith('interactable');
			removeSpy.mockRestore();
		});
	});
});
