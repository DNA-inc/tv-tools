/**
 * Remainder in `[0, modulus)`.
 * JavaScript `%` keeps the sign of the dividend, so a negative offset would
 * recycle list elements onto the wrong page.
 * @param value - the value to wrap
 * @param modulus - the positive modulus
 * @returns non-negative remainder
 */
export function nonNegativeMod(value: number, modulus: number) {
	const remainder = value % modulus;
	return remainder < 0 ? remainder + modulus : remainder;
}
