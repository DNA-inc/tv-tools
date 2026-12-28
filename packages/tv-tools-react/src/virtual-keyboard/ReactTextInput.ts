import { HtmlTextInput } from '@salik1992/tv-tools/html5';

/**
 * ReactTextInput extends the HTML text input and overrides setValue
 * to work with React where the value is edited on the input element
 * and then the "input" event is fired.
 */
export class ReactTextInput extends HtmlTextInput {
	public override setValue(value: string) {
		// React will override the value of the input element with its internal state
		// if we use just this.element.value = value;
		// https://stackoverflow.com/a/46012210
		const nativeInputSetter = Object.getOwnPropertyDescriptor(
			HTMLInputElement.prototype,
			'value',
		)?.set;
		if (nativeInputSetter) {
			nativeInputSetter.call(this.element, value);
		} else {
			super.setValue(value);
		}
	}
}
