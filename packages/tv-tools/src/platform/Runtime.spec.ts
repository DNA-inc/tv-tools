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

	it('should cancel a fallback microtask', async () => {
		const task = jest.fn();
		const cancel = fallbackRuntime.schedule(task);
		cancel();
		await Promise.resolve();
		expect(task).not.toHaveBeenCalled();
	});

	it('should wait delayMs before a fallback task and allow cancel', () => {
		jest.useFakeTimers();
		try {
			const task = jest.fn();
			fallbackRuntime.schedule(task, 25);
			jest.advanceTimersByTime(24);
			expect(task).not.toHaveBeenCalled();
			jest.advanceTimersByTime(1);
			expect(task).toHaveBeenCalledTimes(1);

			const skipped = jest.fn();
			const cancel = fallbackRuntime.schedule(skipped, 25);
			cancel();
			jest.advanceTimersByTime(25);
			expect(skipped).not.toHaveBeenCalled();
		} finally {
			jest.useRealTimers();
		}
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
		expect(scheduleSpy).toHaveBeenCalledWith(task, 0);
		schedule(task, 40);
		expect(scheduleSpy).toHaveBeenCalledWith(task, 40);
	});
});
