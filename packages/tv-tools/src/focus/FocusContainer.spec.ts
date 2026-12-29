import { FocusContainer } from './FocusContainer';
import { FocusManager } from './FocusManager';
import { RenderProgress } from './RenderProgress';

describe('FocusContainer', () => {
	const focus = new FocusManager();
	const container = new FocusContainer(focus, 'container');
	const children = [
		{ id: '0', onFocus: jest.fn() },
		{ id: '1', onFocus: jest.fn() },
		{ id: '2', onFocus: jest.fn() },
		{ id: '3', onFocus: jest.fn() },
		{ id: '4', onFocus: jest.fn() },
	];

	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('should focus itself if no children', () => {
		expect(focus.focusTrappedInContainer).toBeUndefined();
		focus.focus('container');
		expect(typeof focus.focusTrappedInContainer).toBe('string');
	});

	it('should focus first child when children are added', () => {
		container.setRenderProgress(RenderProgress.STARTED);
		for (const child of children) {
			focus.addFocusId(child.id, child.onFocus);
			container.addChild(child.id);
		}
		expect(typeof focus.focusTrappedInContainer).toBe('string');
		expect(children[0].onFocus).not.toHaveBeenCalled();
		container.setRenderProgress(RenderProgress.FINISHED);
		expect(focus.focusTrappedInContainer).toBeUndefined();
		expect(children[0].onFocus).toHaveBeenCalled();
	});

	it('should move the focus by diff', () => {
		expect(children[2].onFocus).not.toHaveBeenCalled();
		container.moveFocus(2, children[0].id);
		expect(children[2].onFocus).toHaveBeenCalled();
	});

	it('should clamp the focus on the start', () => {
		expect(children[0].onFocus).not.toHaveBeenCalled();
		container.moveFocus(-Infinity, '2');
		expect(children[0].onFocus).toHaveBeenCalled();
	});

	it('should clamp the focus on the end', () => {
		expect(children[4].onFocus).not.toHaveBeenCalled();
		container.moveFocus(Infinity, '2');
		expect(children[4].onFocus).toHaveBeenCalled();
	});

	it('should focus last focused child when container is focused', () => {
		expect(children[4].onFocus).not.toHaveBeenCalled();
		focus.focus('container');
		expect(children[4].onFocus).toHaveBeenCalled();
	});

	it('should keep track of last focused child when it was focused from the outside', () => {
		focus.handleFocus(children[1].id);
		focus.focus('container');
		expect(children[1].onFocus).toHaveBeenCalled();
	});

	it('should remove itself from focus when destroyed', () => {
		container.destroy();
		expect(() => focus.focus('container')).toThrow();
	});
});

describe('onBlur', () => {
	const focus = new FocusManager();
	const outer = new FocusContainer(focus, 'outer');
	const inner = new FocusContainer(focus, 'inner');
	const outerBlur = jest.fn();
	const innerBlur = jest.fn();

	beforeAll(() => {
		outer.addOnBlur(outerBlur);
		inner.addOnBlur(innerBlur);
		focus.addFocusId('a', jest.fn());
		focus.addFocusId('b', jest.fn());
		focus.addFocusId('c', jest.fn());
		outer.setRenderProgress(RenderProgress.STARTED);
		outer.addChild(inner.id);
		outer.addChild('c');
		outer.setRenderProgress(RenderProgress.FINISHED);
		inner.setRenderProgress(RenderProgress.STARTED);
		inner.addChild('a');
		inner.addChild('b');
		inner.setRenderProgress(RenderProgress.FINISHED);
	});

	beforeEach(() => {
		outerBlur.mockClear();
		innerBlur.mockClear();
	});

	it('should signal when focus leaves and not when it moves inside', () => {
		focus.handleFocus('a');
		expect(innerBlur).not.toHaveBeenCalled();
		expect(outerBlur).not.toHaveBeenCalled();
		focus.handleFocus('b');
		expect(innerBlur).not.toHaveBeenCalled();
		expect(outerBlur).not.toHaveBeenCalled();
		focus.handleFocus('c');
		expect(innerBlur).toHaveBeenCalledTimes(1);
		expect(outerBlur).not.toHaveBeenCalled();
		focus.handleFocus('a');
		expect(innerBlur).toHaveBeenCalledTimes(1);
		expect(outerBlur).not.toHaveBeenCalled();
		focus.handleFocus('elsewhere');
		expect(innerBlur).toHaveBeenCalledTimes(2);
		expect(outerBlur).toHaveBeenCalledTimes(1);
	});

	it('should stop signalling after the listener is removed', () => {
		const blur = jest.fn();
		outer.addOnBlur(blur);
		focus.handleFocus('a');
		outer.removeOnBlur(blur);
		focus.handleFocus('elsewhere');
		expect(blur).not.toHaveBeenCalled();
	});

	it('should stop signalling after the container is destroyed', () => {
		const loneFocus = new FocusManager();
		const container = new FocusContainer(loneFocus, 'lone');
		const blur = jest.fn();
		loneFocus.addFocusId('child', jest.fn());
		container.addOnBlur(blur);
		container.setRenderProgress(RenderProgress.STARTED);
		container.addChild('child');
		container.setRenderProgress(RenderProgress.FINISHED);
		loneFocus.handleFocus('child');
		container.destroy();
		loneFocus.handleFocus('elsewhere');
		expect(blur).not.toHaveBeenCalled();
	});
});
