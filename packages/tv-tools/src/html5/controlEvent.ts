import type { ControlEvent } from '../focus';

/**
 * Platform key event before it has a `targetId`.
 * The DOM node is read once, and only its id is copied onto the event.
 */
type KeyEventWithTarget = {
	target: EventTarget | null;
	keyCode?: number;
	code?: string;
	preventDefault: () => void;
	stopPropagation: () => void;
};

/**
 * Copy the target view id onto the original key event.
 * The same object is returned so listeners can still read platform fields
 * such as `key` and `nativeEvent`.
 * @param event - platform key event whose target is a DOM node
 * @returns the same event, with `targetId` set from the target element id
 */
export function assignTargetId<E extends KeyEventWithTarget>(
	event: E,
): E & ControlEvent {
	const targetId = event.target instanceof HTMLElement ? event.target.id : '';
	return Object.assign(event, { targetId });
}
