import { useEffect, useRef, useState } from 'react';
import type {
	AssetMapping,
	AssetType,
	Id,
} from '@salik1992/test-app-data/types';
import { useDataProvider } from '../data';

export const useDetailAsset = (type: AssetType, id: Id) => {
	const mountedRef = useRef(true);
	const dataProvider = useDataProvider();
	const [asset, setAsset] = useState<AssetMapping[typeof type] | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<unknown>(null);

	useEffect(() => {
		(async () => {
			try {
				const data = await dataProvider.getAsset(type, id);
				if (mountedRef.current) {
					setAsset(data);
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
	}, [type, id]);

	useEffect(
		() => () => {
			mountedRef.current = false;
		},
		[],
	);

	return { asset, loading, error };
};
