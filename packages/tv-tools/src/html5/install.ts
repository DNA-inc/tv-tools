import { configureRuntime } from '../platform/Runtime';

/**
 * Install the browser implementation of the core runtime.
 * Later calls replace the previous runtime with the same browser behavior.
 */
export function installHtmlRuntime(): void {
	configureRuntime({
		isRtl: () => document.documentElement.dir === 'rtl',
		schedule: (task) => {
			setTimeout(task, 0);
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
