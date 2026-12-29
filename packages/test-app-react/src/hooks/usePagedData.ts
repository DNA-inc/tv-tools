import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ns } from '@salik1992/tv-tools/logger';
import type {
	Asset,
	Paged,
	ShowAllAsset,
} from '@salik1992/test-app-data/types';
import { type ListDataConfiguration, useDataProvider } from '../data';

const logger = ns('[usePagedData]');

export const usePagedData = (
	listData: ListDataConfiguration,
	{
		appendShowAll = false,
	}: {
		appendShowAll?: boolean;
	} = {},
) => {
	const mountedRef = useRef(true);
	const dataProvider = useDataProvider();
	const [pagedData, setPagedData] = useState<Paged<Asset>>({
		pages: 0,
	});
	const data = useMemo(() => {
		const pages = Object.keys(pagedData)
			.filter((key) => key !== 'pages')
			.map((key) => Number(key))
			.filter((page) => !Number.isNaN(page))
			.sort((a, b) => a - b);
		return pages.flatMap((page) => pagedData[page] ?? []) as Asset[];
	}, [pagedData]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<unknown>(null);
	const fetchedPagesRef = useRef<number>(0);
	const requestedPagesRef = useRef<number>(0);

	const fetchNextPage = useCallback(async () => {
		if (
			requestedPagesRef.current !== fetchedPagesRef.current ||
			(pagedData.pages > 0 &&
				(fetchedPagesRef.current >= pagedData.pages || appendShowAll))
		) {
			return;
		}
		requestedPagesRef.current += 1;
		try {
			const pageIndex = requestedPagesRef.current - 1;
			const fetchedData = await dataProvider.getPagedAssets(
				listData,
				pageIndex,
			);
			const showAllAsset: ShowAllAsset = {
				id: 'show-all',
				type: 'show-all',
				title: 'Show All >>>',
				data: JSON.stringify(listData),
			};
			const dataToAppend =
				!appendShowAll || fetchedData.pages < 2
					? fetchedData
					: {
							...fetchedData,
							[pageIndex]: [
								...(fetchedData[pageIndex] || []),
								showAllAsset,
							],
						};
			if (mountedRef.current) {
				setPagedData((currentData) => ({
					...currentData,
					...dataToAppend,
				}));
				fetchedPagesRef.current = requestedPagesRef.current;
			}
		} catch (e: unknown) {
			logger.error(e);
			if (mountedRef.current) {
				setError(e);
			}
		} finally {
			if (mountedRef.current) {
				setLoading(false);
			}
		}
	}, [dataProvider, pagedData]);

	useEffect(() => {
		fetchNextPage();
	}, []);

	useEffect(
		() => () => {
			mountedRef.current = false;
		},
		[],
	);

	return {
		data,
		pagedData,
		pages: pagedData.pages,
		fetchNextPage,
		loading,
		error,
	};
};
