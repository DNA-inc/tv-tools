import { NON_PRINTABLE_CHARS } from './NonPrintableChars';

/**
 * Keyboard that can insert a hardware character.
 */
export type PrintableKeyTarget = {
	/**
	 * Insert a character.
	 * @param char - character to insert
	 * @param triggeredByKey - id of the key that produced it
	 */
	onChar(char: string, triggeredByKey: string): void;
};

/**
 * Insert a hardware character when the key name is printable.
 * Enter, Back, and the other UI Events key names stay with the caller.
 * @param keyboard - keyboard that receives the character
 * @param event - platform event with a UI Events `key` name
 * @returns true when a character was inserted
 */
export function handlePrintableKey(
	keyboard: PrintableKeyTarget,
	event: { key?: string },
): boolean {
	if (
		typeof event.key === 'string' &&
		!NON_PRINTABLE_CHARS.includes(event.key)
	) {
		keyboard.onChar(event.key, event.key);
		return true;
	}
	return false;
}
