import { useEffect, useRef, useState } from 'react';
import { ns } from '@salik1992/tv-tools/logger';
import type { MenuItem } from '@salik1992/test-app-data/types';
import { useDataProvider } from '../data';

const logger = ns('[useMenuItems]');

export const useMenuItems = () => {
	const mountedRef = useRef(true);
	const dataProvider = useDataProvider();
	const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

	useEffect(() => {
		(async () => {
			try {
				const data = await dataProvider.getMenu();
				if (mountedRef.current) {
					setMenuItems(data);
				}
			} catch (e: unknown) {
				logger.error(e);
				if (mountedRef.current) {
					setMenuItems([]);
				}
			}
		})();
	}, [setMenuItems, dataProvider]);

	useEffect(
		() => () => {
			mountedRef.current = false;
		},
		[],
	);

	return menuItems;
};
