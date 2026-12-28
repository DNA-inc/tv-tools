import {
	activeFocusId,
	configureRuntime,
	fallbackRuntime,
	getRuntime,
	isRtl,
	schedule,
} from './Runtime';

describe('Runtime', () => {
	afterEach(() => {
		configureRuntime(fallbackRuntime);
	});

	it('should use the fallback until a runtime is configured', () => {
		expect(fallbackRuntime.isRtl()).toBe(false);
		expect(fallbackRuntime.activeFocusId()).toBeNull();
		expect(getRuntime()).toBe(fallbackRuntime);
	});

	it('should run fallback tasks as microtasks', async () => {
		const task = jest.fn();
		fallbackRuntime.schedule(task);
		expect(task).not.toHaveBeenCalled();
		await Promise.resolve();
		expect(task).toHaveBeenCalledTimes(1);
	});

	it('should use the configured runtime', () => {
		const scheduleSpy = jest.fn();
		configureRuntime({
			isRtl: () => true,
			schedule: scheduleSpy,
			activeFocusId: () => 'focused',
		});
		const task = jest.fn();
		expect(isRtl()).toBe(true);
		expect(activeFocusId()).toBe('focused');
		schedule(task);
		expect(scheduleSpy).toHaveBeenCalledWith(task);
	});
});
