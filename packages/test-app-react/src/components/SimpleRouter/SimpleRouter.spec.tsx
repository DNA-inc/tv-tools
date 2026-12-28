import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Providers } from '../Providers';
import {
	Outlet,
	Route,
	Routes,
	SimpleRouter,
	useNavigate,
	useParams,
} from './SimpleRouter';

const Browse = () => {
	const params = useParams();
	const navigate = useNavigate();
	return (
		<div>
			<p>browse:{params.browseId}</p>
			<p>browse-params:{JSON.stringify(params)}</p>
			<button onClick={() => navigate('detail/movie/1')}>
				open-detail
			</button>
			<Outlet />
		</div>
	);
};

const Detail = () => {
	const params = useParams();
	const navigate = useNavigate();
	return (
		<div>
			<p>
				detail:{params.assetType}:{params.assetId}
			</p>
			<p>detail-parent:{params.browseId ?? params.filter ?? ''}</p>
			<button onClick={() => navigate('../detail/show/2')}>
				swap-detail
			</button>
			<button onClick={() => navigate(-1)}>detail-back</button>
		</div>
	);
};

const Search = () => {
	const navigate = useNavigate();
	return (
		<div>
			<p>search</p>
			<button onClick={() => navigate('detail/movie/9')}>
				search-detail
			</button>
			<Outlet />
		</div>
	);
};

const NotFound = () => <p>not-found</p>;

const AppRoutes = () => (
	<SimpleRouter>
		<Routes>
			<Route path="*" element={<NotFound />} />
			<Route path="/browse/:browseId" element={<Browse />}>
				<Route path="detail/:assetType/:assetId" element={<Detail />} />
			</Route>
			<Route path="/discover/:filter" element={<p>discover</p>}>
				<Route path="detail/:assetType/:assetId" element={<Detail />} />
			</Route>
			<Route path="/search" element={<Search />}>
				<Route path="detail/:assetType/:assetId" element={<Detail />} />
			</Route>
		</Routes>
	</SimpleRouter>
);

describe('SimpleRouter', () => {
	afterEach(() => {
		window.history.replaceState(null, '', '/');
	});

	it('should render the matched route through Providers', () => {
		window.location.hash = '#/browse/home';
		render(
			<Providers providers={[SimpleRouter, Routes]}>
				<Route path="*" element={<NotFound />} />
				<Route path="/browse/:browseId" element={<Browse />}>
					<Route
						path="detail/:assetType/:assetId"
						element={<Detail />}
					/>
				</Route>
			</Providers>,
		);
		expect(screen.getByText('browse:home')).toBeTruthy();
	});

	it('should render a nested detail route and keep parent params on the parent', () => {
		window.location.hash = '#/browse/home';
		render(<AppRoutes />);
		expect(screen.getByText('browse:home')).toBeTruthy();
		expect(
			screen.getByText('browse-params:{"browseId":"home"}'),
		).toBeTruthy();
		expect(screen.queryByText(/^detail:/)).toBeNull();

		fireEvent.click(screen.getByText('open-detail'));
		expect(window.location.hash).toBe('#/browse/home/detail/movie/1');
		expect(screen.getByText('browse:home')).toBeTruthy();
		expect(
			screen.getByText('browse-params:{"browseId":"home"}'),
		).toBeTruthy();
		expect(screen.getByText('detail:movie:1')).toBeTruthy();
		expect(screen.getByText('detail-parent:home')).toBeTruthy();

		fireEvent.click(screen.getByText('open-detail'));
		expect(window.location.hash).toBe('#/browse/home/detail/movie/1');

		fireEvent.click(screen.getByText('swap-detail'));
		expect(window.location.hash).toBe('#/browse/home/detail/show/2');
		expect(screen.getByText('detail:show:2')).toBeTruthy();
	});

	it('should replace the current hash entry', () => {
		window.location.hash = '#/browse/home';
		const Replace = () => {
			const navigate = useNavigate();
			return (
				<button onClick={() => navigate('/search', { replace: true })}>
					go-search
				</button>
			);
		};
		render(
			<SimpleRouter>
				<Replace />
				<Routes>
					<Route path="/browse/:browseId" element={<p>browse</p>} />
					<Route path="/search" element={<p>search</p>} />
				</Routes>
			</SimpleRouter>,
		);
		const length = window.history.length;
		fireEvent.click(screen.getByText('go-search'));
		expect(window.location.hash).toBe('#/search');
		expect(screen.getByText('search')).toBeTruthy();
		expect(window.history.length).toBe(length);
	});

	it('should go back to the previous hash', async () => {
		window.location.hash = '#/browse/home';
		render(<AppRoutes />);
		fireEvent.click(screen.getByText('open-detail'));
		expect(screen.getByText('detail:movie:1')).toBeTruthy();
		fireEvent.click(screen.getByText('detail-back'));
		await waitFor(() => {
			expect(window.location.hash).toBe('#/browse/home');
		});
		expect(screen.queryByText(/^detail:/)).toBeNull();
	});

	it('should render the splat route when nothing else matches', () => {
		window.location.hash = '#/missing';
		render(<AppRoutes />);
		expect(screen.getByText('not-found')).toBeTruthy();
	});

	it('should open a detail under search without keeping the browse parent', () => {
		window.location.hash = '#/search';
		render(<AppRoutes />);
		fireEvent.click(screen.getByText('search-detail'));
		expect(window.location.hash).toBe('#/search/detail/movie/9');
		expect(screen.getByText('search')).toBeTruthy();
		expect(screen.getByText('detail:movie:9')).toBeTruthy();
		expect(screen.getByText('detail-parent:')).toBeTruthy();
	});
});
