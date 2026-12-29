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
	 * Run a task after the current call stack clears, or after `delayMs`.
	 * `delayMs` defaults to 0.
	 * The returned function cancels the task if it has not run.
	 */
	schedule(task: () => void, delayMs?: number): () => void;
	/**
	 * Id of the platform's active focus target, or null when there is none.
	 */
	activeFocusId(): string | null;
}

/**
 * TypeScript ships `queueMicrotask` and `setTimeout` in the DOM lib only.
 * Both are language APIs on Node and in browsers.
 */
declare function queueMicrotask(callback: () => void): void;
declare function setTimeout(callback: () => void, delayMs: number): number;
declare function clearTimeout(handle: number): void;

/**
 * Runtime used until {@link configureRuntime} installs a platform.
 * `schedule` uses `queueMicrotask` when the delay is 0, and a timer otherwise.
 */
export const fallbackRuntime: Runtime = {
	isRtl: () => false,
	schedule: (task, delayMs = 0) => {
		if (delayMs > 0) {
			const handle = setTimeout(task, delayMs);
			return () => {
				clearTimeout(handle);
			};
		}
		let cancelled = false;
		queueMicrotask(() => {
			if (!cancelled) {
				task();
			}
		});
		return () => {
			cancelled = true;
		};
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
 * @param task - function to run
 * @param delayMs - milliseconds to wait before running. Defaults to 0,
 * which runs after the current call stack clears.
 * @returns a function that cancels the task if it has not run
 */
export function schedule(task: () => void, delayMs = 0): () => void {
	return runtime.schedule(task, delayMs);
}

/**
 * @returns id of the active focus target, or null when the runtime has none
 */
export function activeFocusId(): string | null {
	return runtime.activeFocusId();
}
