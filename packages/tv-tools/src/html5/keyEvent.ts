import type { Key } from '../control';

/**
 * Builds a bubbling keyboard event for the given key.
 * @param key - logical key to convert
 * @param type - event type, for example `keydown` or `keyup`
 * @param options - pass `rtl` to use the key's right-to-left codes
 */
export function toKeyboardEvent(
	key: Key,
	type: KeyboardEvent['type'],
	{ rtl = false }: { rtl?: boolean } = {},
): KeyboardEvent {
	const { code, keyCode } = key.toKeyInformation({ rtl });
	return new KeyboardEvent(type, {
		code,
		keyCode,
		bubbles: true,
	});
}
