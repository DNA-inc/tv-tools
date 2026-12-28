import { HtmlFocusable } from './HtmlFocusable';

describe('HtmlFocusable', () => {
	const element = document.createElement('div');
	const onPress = jest.fn(() => true);
	const onMouseOver = jest.fn();
	const focusable = new HtmlFocusable(element, { onPress, onMouseOver });

	beforeEach(() => {
		onPress.mockClear();
		onMouseOver.mockClear();
		onPress.mockReturnValue(true);
	});

	it('should copy the focus id and tab index onto the element', () => {
		focusable.setFocusId('tile');
		focusable.setTabIndex(3);
		expect(element.id).toBe('tile');
		expect(element.tabIndex).toBe(3);
	});

	it('should focus the element', () => {
		const focus = jest.spyOn(element, 'focus');
		focusable.focus({ preventScroll: true });
		expect(focus).toHaveBeenCalledWith({ preventScroll: true });
		focus.mockRestore();
	});

	it('should press on the primary button and cancel the event', () => {
		const event = new MouseEvent('click', { button: 0, cancelable: true });
		const preventDefault = jest.spyOn(event, 'preventDefault');
		const stopPropagation = jest.spyOn(event, 'stopPropagation');
		element.dispatchEvent(event);
		expect(onPress).toHaveBeenCalled();
		expect(preventDefault).toHaveBeenCalled();
		expect(stopPropagation).toHaveBeenCalled();
	});

	it('should leave the event alone when the press is not handled', () => {
		onPress.mockReturnValue(false);
		const event = new MouseEvent('click', { button: 0, cancelable: true });
		const preventDefault = jest.spyOn(event, 'preventDefault');
		element.dispatchEvent(event);
		expect(onPress).toHaveBeenCalled();
		expect(preventDefault).not.toHaveBeenCalled();
	});

	it('should ignore other mouse buttons', () => {
		element.dispatchEvent(new MouseEvent('click', { button: 1 }));
		element.dispatchEvent(new MouseEvent('click', { button: 2 }));
		element.dispatchEvent(new MouseEvent('click', { button: 3 }));
		element.dispatchEvent(new MouseEvent('click', { button: 4 }));
		expect(onPress).not.toHaveBeenCalled();
	});

	it('should report mouseover', () => {
		element.dispatchEvent(new MouseEvent('mouseover'));
		expect(onMouseOver).toHaveBeenCalled();
	});

	it('should stop listening after destroy', () => {
		const node = document.createElement('div');
		const press = jest.fn(() => true);
		const mouseOver = jest.fn();
		const adapter = new HtmlFocusable(node, {
			onPress: press,
			onMouseOver: mouseOver,
		});
		node.dispatchEvent(new MouseEvent('click', { button: 0 }));
		node.dispatchEvent(new MouseEvent('mouseover'));
		adapter.destroy();
		node.dispatchEvent(new MouseEvent('click', { button: 0 }));
		node.dispatchEvent(new MouseEvent('mouseover'));
		expect(press).toHaveBeenCalledTimes(1);
		expect(mouseOver).toHaveBeenCalledTimes(1);
	});
});
