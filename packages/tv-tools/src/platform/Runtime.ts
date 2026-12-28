/**
 * Platform services the core needs from the host runtime.
 * A platform installer replaces {@link fallbackRuntime}.
 */
export interface Runtime {
	/**
	 * Whether the UI is laid out right to left.
	 */
	isRtl(): boolean;
	/**
	 * Run a task after the current call stack clears.
	 */
	schedule(task: () => void): void;
	/**
	 * Id of the platform's active focus target, or null when there is none.
	 */
	activeFocusId(): string | null;
}

/**
 * TypeScript ships `queueMicrotask` in the DOM lib only.
 * It is a language API on Node and in browsers.
 */
declare function queueMicrotask(callback: () => void): void;

/**
 * Runtime used until {@link configureRuntime} installs a platform.
 * `schedule` uses `queueMicrotask`.
 */
export const fallbackRuntime: Runtime = {
	isRtl: () => false,
	schedule: (task) => {
		queueMicrotask(task);
	},
	activeFocusId: () => null,
};

let runtime: Runtime = fallbackRuntime;

/**
 * Replace the active runtime.
 * @param next - runtime implementation to use from now on
 */
export function configureRuntime(next: Runtime): void {
	runtime = next;
}

/**
 * @returns the runtime installed for this process
 */
export function getRuntime(): Runtime {
	return runtime;
}

/**
 * @returns true when the active runtime is in right to left layout
 */
export function isRtl(): boolean {
	return runtime.isRtl();
}

/**
 * Schedule a task on the active runtime.
 * @param task - function to run after the current call stack clears
 */
export function schedule(task: () => void): void {
	runtime.schedule(task);
}

/**
 * @returns id of the active focus target, or null when the runtime has none
 */
export function activeFocusId(): string | null {
	return runtime.activeFocusId();
}
