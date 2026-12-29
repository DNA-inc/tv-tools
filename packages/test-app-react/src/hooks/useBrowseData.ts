import { useEffect, useRef, useState } from 'react';
import type {
	BrowseItem,
	ConfigurationFilter,
} from '@salik1992/test-app-data/types';
import { useDataProvider } from '../data';

export const useBrowseData = (id: string) => {
	const mountedRef = useRef(true);
	const dataProvider = useDataProvider();
	const [data, setData] = useState<BrowseItem<ConfigurationFilter>[] | null>(
		null,
	);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<unknown>(null);

	useEffect(() => {
		(async () => {
			try {
				const data = await dataProvider.getBrowse(id);
				if (mountedRef.current) {
					setData(data);
				}
			} catch (e: unknown) {
				if (mountedRef.current) {
					setError(e);
				}
			} finally {
				if (mountedRef.current) {
					setLoading(false);
				}
			}
		})();
	}, [id]);

	return { data, loading, error };
};
