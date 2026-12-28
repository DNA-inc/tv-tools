import { isRtl as runtimeIsRtl } from '../platform/Runtime';

/**
 * Returns whether the active runtime is in right to left layout.
 * @returns true when the runtime reports rtl, false otherwise
 */
export function isRtl() {
	return runtimeIsRtl();
}
