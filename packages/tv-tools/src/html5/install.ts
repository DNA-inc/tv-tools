import { configureRuntime } from '../platform';

/**
 * Install the browser implementation of the core runtime.
 * Later calls replace the previous runtime with the same browser behavior.
 */
export function installHtmlRuntime(): void {
	configureRuntime({
		isRtl: () => document.documentElement.dir === 'rtl',
		schedule: (task, delayMs = 0) => {
			const handle = setTimeout(task, delayMs);
			return () => {
				clearTimeout(handle);
			};
		},
		activeFocusId: () => {
			const active = document.activeElement;
			if (!(active instanceof HTMLElement)) {
				return null;
			}
			return active.id;
		},
	});
}
