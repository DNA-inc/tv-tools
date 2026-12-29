import { DataContainer } from '../data-container';
import type {
	ListBehavior,
	ListSetup,
	ListVisibleElements,
	RenderData,
} from './types';

/**
 * The base for all ListBehavior implementations.
 */
export abstract class ListBase<
	T,
	ListConfiguration extends Record<string, unknown>,
	VisibleElements extends ListVisibleElements = number,
>
	extends DataContainer<
		T,
		RenderData<T>,
		ListConfiguration,
		ListSetup<T, ListConfiguration, VisibleElements>
	>
	implements ListBehavior<T>
{
	protected override initializeRenderData(): RenderData<T> {
		const count = this.visibleElementCount();
		return {
			baseOffset: 0,
			previousArrow: false,
			nextArrow: this.data.length > 0,
			elements: (() => {
				const array = [];
				for (let i = 0; i < count; i++) {
					const id = `${this.c.id}-${i}`;
					array.push({
						id,
						dataIndex: i,
						item: this.data[i],
						offset: 0,
						onFocus: this.getOnFocusForElement(id),
					});
				}
				return array;
			})(),
		};
	}

	/**
	 * Number of element slots this list keeps mounted.
	 */
	protected visibleElementCount(): number {
		const { visibleElements } = this.c;
		if (typeof visibleElements === 'number') {
			return visibleElements;
		}
		return visibleElements.before + visibleElements.after + 1;
	}

	protected override getAllElements() {
		return this.renderData.elements;
	}
}
