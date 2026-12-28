import { assignTargetId } from './controlEvent';

describe('assignTargetId', () => {
	it('should copy the element id onto the same event', () => {
		const target = document.createElement('div');
		target.id = 'tile';
		const event = new KeyboardEvent('keydown', { code: 'Enter' });
		Object.defineProperty(event, 'target', { value: target });
		const result = assignTargetId(event);
		expect(result).toBe(event);
		expect(result.targetId).toBe('tile');
		expect(result.code).toBe('Enter');
	});

	it('should use an empty id when the target is not an element', () => {
		const event = new KeyboardEvent('keydown');
		const result = assignTargetId(event);
		expect(result.targetId).toBe('');
	});
});
