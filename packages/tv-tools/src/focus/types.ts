import type { FocusOptions, Focusable } from '../platform/types';

export type { Focusable, FocusOptions };

export type FocusFunction = (options?: FocusOptions) => void;

export type FocusWithinListener = (id: string) => void;

export type ControlEvent = {
	target: EventTarget;
	targetId: string;
	keyCode?: number;
	code?: string;
	preventDefault: () => void;
	stopPropagation: () => void;
};

export type ControlListener = <T extends ControlEvent>(key: T) => boolean;

export type ControlType = 'keydown' | 'keyup';

export type ControlPhase = 'capture' | 'bubble';
