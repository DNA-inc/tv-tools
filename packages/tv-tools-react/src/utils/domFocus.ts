import type { FocusEvent } from 'react';

/**
 * Focus handler handed to a DOM node.
 * It forwards the focused element's id to the core.
 */
export type DomFocusHandler = (event: FocusEvent) => void;

/**
 * Render data whose focus callback accepts a DOM focus event.
 */
export type WithDomFocus<T extends { onFocus: (targetId: string) => void }> =
	Omit<T, 'onFocus'> & {
		onFocus: DomFocusHandler;
	};

/**
 * Render data for a group whose elements accept DOM focus events.
 */
export type WithDomFocusGroup<
	T extends { elements: { onFocus: (targetId: string) => void }[] },
> = Omit<T, 'elements'> & {
	elements: WithDomFocus<T['elements'][number]>[];
};

/**
 * Adapt a core focus callback to a DOM focus handler.
 * @param element - render data whose onFocus receives an element id
 * @returns the same data with a DOM focus handler
 */
export function withDomFocus<T extends { onFocus: (targetId: string) => void }>(
	element: T,
): WithDomFocus<T> {
	return {
		...element,
		onFocus: (event) => {
			const target = event.target;
			element.onFocus(target instanceof HTMLElement ? target.id : '');
		},
	};
}
