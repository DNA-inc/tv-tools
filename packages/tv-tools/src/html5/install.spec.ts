import {
	configureRuntime,
	fallbackRuntime,
	getRuntime,
	isRtl,
	schedule,
} from '../platform';
import { installHtmlRuntime } from './install';

describe('installHtmlRuntime', () => {
	const originalDir = document.documentElement.dir;

	afterEach(() => {
		document.documentElement.dir = originalDir;
		configureRuntime(fallbackRuntime);
	});

	it('should read document direction', () => {
		installHtmlRuntime();
		document.documentElement.dir = 'rtl';
		expect(isRtl()).toBe(true);
		document.documentElement.dir = 'ltr';
		expect(isRtl()).toBe(false);
		document.documentElement.dir = '';
		expect(isRtl()).toBe(false);
	});

	it('should read the active element id', () => {
		installHtmlRuntime();
		const element = document.createElement('div');
		element.id = 'focused';
		element.tabIndex = 0;
		document.body.appendChild(element);
		element.focus();
		expect(getRuntime().activeFocusId()).toBe('focused');
		element.remove();
	});

	it('should return null when the active node is not an element', () => {
		installHtmlRuntime();
		const activeElement = jest
			.spyOn(document, 'activeElement', 'get')
			.mockReturnValue(null);
		expect(getRuntime().activeFocusId()).toBeNull();
		activeElement.mockRestore();
	});

	it('should defer tasks with setTimeout', () => {
		jest.useFakeTimers();
		installHtmlRuntime();
		const task = jest.fn();
		schedule(task);
		expect(task).not.toHaveBeenCalled();
		jest.runAllTimers();
		expect(task).toHaveBeenCalledTimes(1);
		jest.useRealTimers();
	});

	it('should wait delayMs and allow cancel', () => {
		jest.useFakeTimers();
		try {
			installHtmlRuntime();
			const task = jest.fn();
			schedule(task, 25);
			jest.advanceTimersByTime(24);
			expect(task).not.toHaveBeenCalled();
			jest.advanceTimersByTime(1);
			expect(task).toHaveBeenCalledTimes(1);

			const skipped = jest.fn();
			const cancel = schedule(skipped, 25);
			cancel();
			jest.advanceTimersByTime(25);
			expect(skipped).not.toHaveBeenCalled();
		} finally {
			jest.useRealTimers();
		}
	});
});
