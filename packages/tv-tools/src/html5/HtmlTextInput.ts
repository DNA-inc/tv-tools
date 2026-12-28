import type {
	TextInput,
	TextInputHandlers,
	TextInputKeyEvent,
	TextSelection,
} from '../platform/types';

/**
 * Copy the fields the core reads from a DOM keyboard event.
 * @param event - DOM keyboard event
 */
function toTextInputKeyEvent(event: KeyboardEvent): TextInputKeyEvent {
	return {
		keyCode: event.keyCode,
		code: event.code,
		preventDefault: () => event.preventDefault(),
		stopPropagation: () => event.stopPropagation(),
	};
}

/**
 * HTMLInputElement adapter for {@link TextInput}.
 */
export class HtmlTextInput implements TextInput {
	public constructor(protected readonly element: HTMLInputElement) {}

	/** @inheritdoc */
	public getValue() {
		return this.element.value;
	}

	/** @inheritdoc */
	public getPlaceholder() {
		return this.element.placeholder ?? '';
	}

	/** @inheritdoc */
	public isPassword() {
		return this.element.type === 'password';
	}

	/** @inheritdoc */
	public isActive() {
		return document.activeElement === this.element;
	}

	/** @inheritdoc */
	public getSelection(): TextSelection {
		const direction = this.element.selectionDirection;
		return {
			start: this.element.selectionStart,
			end: this.element.selectionEnd,
			direction:
				direction === 'forward' || direction === 'backward'
					? direction
					: 'none',
		};
	}

	/** @inheritdoc */
	public focus() {
		this.element.focus();
	}

	/** @inheritdoc */
	public setValue(value: string) {
		this.element.value = value;
	}

	/**
	 * Move the caret by setting `selectionStart`.
	 * `selectionEnd` is left for the platform to reconcile.
	 * @param index - character index
	 */
	public setCaret(index: number) {
		this.element.selectionStart = index;
	}

	/** @inheritdoc */
	public notify(kind: 'input' | 'select') {
		this.element.dispatchEvent(new Event(kind, { bubbles: true }));
	}

	/** @inheritdoc */
	public subscribe(handlers: TextInputHandlers) {
		const onBlur = () => handlers.blur?.();
		const onSelect = () => handlers.select?.();
		const onKeyUp = (event: KeyboardEvent) => {
			handlers.keyup?.(toTextInputKeyEvent(event));
		};
		const onKeyDown = (event: KeyboardEvent) => {
			handlers.keydown?.(toTextInputKeyEvent(event));
		};
		const onChange = () => handlers.change?.();
		const onInput = () => handlers.input?.();
		this.element.addEventListener('blur', onBlur);
		this.element.addEventListener('select', onSelect);
		this.element.addEventListener('keyup', onKeyUp);
		this.element.addEventListener('keydown', onKeyDown);
		this.element.addEventListener('change', onChange);
		this.element.addEventListener('input', onInput);
		return () => {
			this.element.removeEventListener('blur', onBlur);
			this.element.removeEventListener('select', onSelect);
			this.element.removeEventListener('keyup', onKeyUp);
			this.element.removeEventListener('keydown', onKeyDown);
			this.element.removeEventListener('change', onChange);
			this.element.removeEventListener('input', onInput);
		};
	}
}
