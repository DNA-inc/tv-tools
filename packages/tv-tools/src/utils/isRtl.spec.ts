import { configureRuntime, fallbackRuntime } from '../platform/Runtime';
import { isRtl } from './isRtl';

describe('isRtl', () => {
	afterEach(() => {
		configureRuntime(fallbackRuntime);
	});

	it('should return false for the fallback runtime', () => {
		expect(isRtl()).toBe(false);
	});

	it('should read the active runtime', () => {
		configureRuntime({
			...fallbackRuntime,
			isRtl: () => true,
		});
		expect(isRtl()).toBe(true);
	});
});
