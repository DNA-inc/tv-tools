import { ENTER, INPUT_DONE } from '../control';
import type { FocusManager, Interactable } from '../focus';
import type { TextInput, TextInputKeyEvent } from '../platform/types';
import { EventListener, type IEventListener } from '../utils/EventListener';
import { runAsync } from '../utils/runAsync';
import type { CharRenderData, InputEvents, RenderData } from './types';

export class Input implements IEventListener<InputEvents> {
	protected events = new EventListener<InputEvents>();

	public addEventListener = this.events.addEventListener;
	public removeEventListener = this.events.removeEventListener;

	/**
	 * Platform text field this input reads and focuses.
	 */
	protected textInput: TextInput | undefined;

	/**
	 * Removes the subscription created for {@link textInput}.
	 */
	protected unsubscribe: (() => void) | undefined;

	/**
	 * The render data of the Input component..
	 */
	protected renderData: RenderData = {
		active: false,
		placeholder: false,
		value: '',
		caret: 0,
		selection: null,
	};

	protected boundOnBlur = this.onBlur.bind(this);
	protected boundOnSelect = this.onSelect.bind(this);
	protected boundOnKeyUp = this.onKeyUp.bind(this);
	protected boundOnKeyDown = this.onKeyDown.bind(this);
	protected boundOnChange = this.onChange.bind(this);
	protected boundOnInteractablePress = this.onInteractablePress.bind(this);

	/**
	 * The interactable component that is used to wrap the input element.
	 */
	public constructor(
		protected readonly focusManager: FocusManager,
		public readonly interactable: Interactable,
	) {
		this.interactable.setOnPress(this.boundOnInteractablePress);
	}

	/**
	 * Attach or clear the platform text field.
	 * @param textInput - field to read, or null to clear it
	 */
	public setTextInput(textInput: TextInput | null) {
		this.releaseTextInput();
		this.textInput = textInput ?? undefined;
		if (!this.textInput) {
			return;
		}
		this.unsubscribe = this.textInput.subscribe({
			blur: this.boundOnBlur,
			select: this.boundOnSelect,
			keyup: this.boundOnKeyUp,
			keydown: this.boundOnKeyDown,
			change: this.boundOnChange,
			input: this.boundOnChange,
		});
		this.updateRenderData();
	}

	/**
	 * Returns the render data of the Input component.
	 * @returns The render data of the Input component
	 */
	public getRenderData(): CharRenderData {
		return { type: 'char', ...this.renderData };
	}

	/**
	 * Cleans up the text field subscription.
	 */
	public destroy() {
		this.releaseTextInput();
	}

	/**
	 * Drop the current text field and its event subscription.
	 */
	protected releaseTextInput() {
		this.unsubscribe?.();
		this.unsubscribe = undefined;
		this.textInput = undefined;
	}

	/**
	 * Focuses the interactable component if it exists in focus management.
	 */
	protected focusInteractable() {
		if (this.focusManager.hasFocusId(this.interactable.id)) {
			this.focusManager.focus(this.interactable.id, {
				preventScroll: true,
			});
			this.updateRenderData();
		}
	}

	/**
	 * Updates the render data of the Input component and triggers the event if
	 * Something has changed since the last time.
	 */
	protected updateRenderData() {
		const textInput = this.textInput;
		if (!textInput) {
			return;
		}
		const selection = textInput.getSelection();
		const start = selection.start ?? 0;
		const end = selection.end ?? 0;
		const caret = selection.direction === 'backward' ? start : end;
		const value = textInput.getValue();
		const placeholder = value.length === 0 && !!textInput.getPlaceholder();
		const active = textInput.isActive();
		const selectionRange =
			start !== end
				? ([Math.min(start, end), Math.max(start, end)] as [
						number,
						number,
					])
				: null;
		if (
			this.renderData.active !== active ||
			this.renderData.placeholder !== !!placeholder ||
			this.renderData.value !== value ||
			this.renderData.caret !== caret ||
			JSON.stringify(this.renderData.selection) !==
				JSON.stringify(selectionRange)
		) {
			this.renderData.active = active;
			this.renderData.value = this.getVisualValue();
			this.renderData.placeholder = placeholder;
			this.renderData.caret = caret;
			this.renderData.selection = selectionRange;
			this.events.triggerEvent('renderData', this.getRenderData());
		}
	}

	/**
	 * Returns the visual value of the input element.
	 * @returns The visual value of the input element
	 */
	protected getVisualValue() {
		if (!this.textInput) {
			return '';
		}
		const value = this.textInput.getValue();
		if (value.length === 0) {
			return this.textInput.getPlaceholder();
		}
		if (this.textInput.isPassword()) {
			return value.replace(/./g, '●');
		}
		return value;
	}

	/**
	 * Handles the input done event.
	 * @param event The keyboard event that triggered this function.
	 */
	protected inputDone(event: TextInputKeyEvent) {
		this.focusInteractable();
		event.preventDefault();
		event.stopPropagation();
	}

	/**
	 * Handles the blur event of the input element.
	 */
	protected onBlur() {
		this.focusInteractable();
	}

	/**
	 * Handles the select event of the input element.
	 */
	protected onSelect() {
		this.updateRenderData();
	}

	/**
	 * Handles the key down event of the input element.
	 * @param event The keyboard event that triggered this function.
	 */
	protected onKeyDown(event: TextInputKeyEvent) {
		runAsync(() => this.updateRenderData());
		if (ENTER.is(event) && this.textInput?.isActive()) {
			this.inputDone(event);
		}
	}

	/**
	 * Handles the key up event of the input element.
	 * @param event The keyboard event that triggered this function.
	 */
	protected onKeyUp(event: TextInputKeyEvent) {
		if (INPUT_DONE.is(event)) {
			this.inputDone(event);
		}
		this.updateRenderData();
	}

	/**
	 * Handles the change event of the input element.
	 */
	protected onChange() {
		this.updateRenderData();
	}

	/**
	 * Handles the interactable press event and focuses the input element..
	 * @returns True if the event was handled, false otherwise.
	 */
	protected onInteractablePress() {
		if (this.textInput) {
			this.textInput.focus();
			this.updateRenderData();
		}
		return true;
	}
}
