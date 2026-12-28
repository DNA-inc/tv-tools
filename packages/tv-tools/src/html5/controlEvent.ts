import type { ControlEvent } from '../focus';

type TargetEvent = {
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
 * @param event - platform key event
 * @returns the same event, with `targetId` set from the target element id
 */
export function assignTargetId<E extends TargetEvent>(
	event: E,
): E & Pick<ControlEvent, 'targetId'> {
	const targetId = event.target instanceof HTMLElement ? event.target.id : '';
	return Object.assign(event, { targetId });
}
