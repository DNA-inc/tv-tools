import {
	Children,
	Fragment,
	type MutableRefObject,
	type ReactElement,
	type ReactNode,
	createContext,
	isValidElement,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';

type RouteProps = {
	path: string;
	element: ReactNode;
	children?: ReactNode;
};

type RouteNode = {
	path: string;
	element: ReactNode;
	routeElement: ReactElement<RouteProps>;
	children: RouteNode[];
};

type RouteMatch = {
	params: Record<string, string | undefined>;
	pathname: string;
	pathnameBase: string;
	element: ReactNode;
	routeElement: ReactElement<RouteProps>;
};

type RouterContextValue = {
	pathnameRef: MutableRefObject<string>;
	go: (pathname: string, replace?: boolean) => void;
	historyGo: (delta: number) => void;
};

type MatchContextValue = {
	matches: RouteMatch[];
	depth: number;
};

const RouterContext = createContext<RouterContextValue | null>(null);
const MatchContext = createContext<MatchContextValue | null>(null);

const PARAM_SEGMENT = /^:[\w-]+$/;

/**
 * Hash router for the test app.
 * Paths stay in `location.hash`, which `getCurrentPath` already reads.
 */
export const SimpleRouter = ({ children }: { children?: ReactNode }) => {
	const [pathname, setPathname] = useState(readPathname);
	const pathnameRef = useRef(pathname);
	pathnameRef.current = pathname;

	const go = useCallback((next: string, replace = false) => {
		const path = next.startsWith('/') ? next : `/${next}`;
		if (replace) {
			window.history.replaceState(
				window.history.state,
				'',
				`${window.location.pathname}${window.location.search}#${path}`,
			);
		} else if (readPathname() !== path) {
			window.location.hash = path;
		}
		setPathname(path);
	}, []);

	const historyGo = useCallback((delta: number) => {
		window.history.go(delta);
	}, []);

	const router = useMemo(
		() => ({ pathnameRef, go, historyGo }),
		[go, historyGo],
	);

	useEffect(() => {
		const sync = () => setPathname(readPathname());
		window.addEventListener('hashchange', sync);
		window.addEventListener('popstate', sync);
		return () => {
			window.removeEventListener('hashchange', sync);
			window.removeEventListener('popstate', sync);
		};
	}, []);

	return (
		<RouterContext.Provider value={router}>
			<RoutesLocation pathname={pathname}>{children}</RoutesLocation>
		</RouterContext.Provider>
	);
};

const LocationContext = createContext('/');

const RoutesLocation = ({
	pathname,
	children,
}: {
	pathname: string;
	children?: ReactNode;
}) => (
	<LocationContext.Provider value={pathname}>
		{children}
	</LocationContext.Provider>
);

export const Routes = ({ children }: { children?: ReactNode }) => {
	const pathname = useContext(LocationContext);
	const matches = matchRoutes(parseRoutes(children), pathname);
	return (
		<MatchContext.Provider value={{ matches, depth: 0 }}>
			{matches[0]?.routeElement ?? null}
		</MatchContext.Provider>
	);
};

export const Route = ({ element }: RouteProps) => {
	return element;
};

export const Outlet = () => {
	const match = useContext(MatchContext);
	if (!match) {
		return null;
	}
	const next = match.matches[match.depth + 1];
	if (!next) {
		return null;
	}
	return (
		<MatchContext.Provider
			value={{ matches: match.matches, depth: match.depth + 1 }}
		>
			{next.routeElement}
		</MatchContext.Provider>
	);
};

export const useParams = <
	Params extends Record<string, string | undefined> = Record<
		string,
		string | undefined
	>,
>(): Params => {
	const match = useContext(MatchContext);
	const current = match?.matches[match.depth];
	return (current?.params ?? {}) as Params;
};

export const useNavigate = () => {
	const router = useContext(RouterContext);
	const match = useContext(MatchContext);
	const visible = match ? match.matches.slice(0, match.depth + 1) : [];
	const matchesRef = useRef(visible);
	matchesRef.current = visible;
	return useCallback(
		(to: string | number, options?: { replace?: boolean }) => {
			if (!router) {
				throw new Error('useNavigate must be used inside SimpleRouter');
			}
			if (typeof to === 'number') {
				router.historyGo(to);
				return;
			}
			router.go(
				resolveTo(to, matchesRef.current, router.pathnameRef.current),
				options?.replace,
			);
		},
		[router],
	);
};

function readPathname(): string {
	const raw = window.location.hash.replace(/^#/, '').split('?')[0] ?? '';
	if (!raw) {
		return '/';
	}
	return raw.startsWith('/') ? raw : `/${raw}`;
}

function parseRoutes(children: ReactNode): RouteNode[] {
	return flattenChildren(children).flatMap((child) => {
		if (!isRouteElement(child)) {
			return [];
		}
		return [
			{
				path: child.props.path,
				element: child.props.element,
				routeElement: child,
				children: parseRoutes(child.props.children),
			},
		];
	});
}

function flattenChildren(children: ReactNode): ReactNode[] {
	return Children.toArray(children).flatMap((child) => {
		if (
			isValidElement<{ children?: ReactNode }>(child) &&
			child.type === Fragment
		) {
			return flattenChildren(child.props.children);
		}
		return [child];
	});
}

function isRouteElement(child: ReactNode): child is ReactElement<RouteProps> {
	return (
		isValidElement<RouteProps>(child) &&
		typeof child.props.path === 'string' &&
		'element' in child.props
	);
}

type Meta = {
	relativePath: string;
	element: ReactNode;
	routeElement: ReactElement<RouteProps>;
};

type Branch = {
	score: number;
	metas: Meta[];
};

function matchRoutes(routes: RouteNode[], pathname: string): RouteMatch[] {
	const branches = flattenRoutes(routes).sort((a, b) => b.score - a.score);
	for (const branch of branches) {
		const matches = matchBranch(branch, pathname);
		if (matches) {
			return matches;
		}
	}
	return [];
}

function flattenRoutes(routes: RouteNode[], parentPath = ''): Branch[] {
	const branches: Branch[] = [];
	const walk = (route: RouteNode, parent: string, parents: Meta[]) => {
		let relativePath = route.path;
		if (relativePath.startsWith('/')) {
			relativePath = relativePath.slice(parent.length);
		}
		const path = joinPaths([parent, relativePath]);
		const metas = parents.concat({
			relativePath,
			element: route.element,
			routeElement: route.routeElement,
		});
		for (const child of route.children) {
			walk(child, path, metas);
		}
		branches.push({ score: computeScore(path), metas });
	};
	for (const route of routes) {
		walk(route, parentPath, []);
	}
	return branches;
}

function matchBranch(branch: Branch, pathname: string): RouteMatch[] | null {
	const matches: RouteMatch[] = [];
	let matchedPathname = '/';
	let params: Record<string, string | undefined> = {};
	for (let index = 0; index < branch.metas.length; index++) {
		const meta = branch.metas[index];
		const end = index === branch.metas.length - 1;
		const remaining =
			matchedPathname === '/'
				? pathname
				: pathname.slice(matchedPathname.length) || '/';
		const match = matchPattern(meta.relativePath, remaining, end);
		if (!match) {
			return null;
		}
		params = { ...params, ...match.params };
		const nextPathname = joinPaths([matchedPathname, match.pathname]);
		const nextBase = normalizePathname(
			joinPaths([matchedPathname, match.pathnameBase]),
		);
		matches.push({
			params,
			pathname: nextPathname,
			pathnameBase: nextBase,
			element: meta.element,
			routeElement: meta.routeElement,
		});
		if (match.pathnameBase !== '/') {
			matchedPathname = nextBase;
		}
	}
	return matches;
}

function matchPattern(
	pattern: string,
	pathname: string,
	end: boolean,
): Pick<RouteMatch, 'params' | 'pathname' | 'pathnameBase'> | null {
	if (pattern === '*') {
		const pathnameBase = normalizePathname(pathname);
		return {
			params: {
				'*': pathname.startsWith('/') ? pathname.slice(1) : pathname,
			},
			pathname,
			pathnameBase,
		};
	}
	const normalized = pattern.startsWith('/') ? pattern : `/${pattern}`;
	const patternSegments = segments(normalized);
	const pathSegments = segments(pathname);
	if (patternSegments.length > pathSegments.length) {
		return null;
	}
	if (end && patternSegments.length !== pathSegments.length) {
		return null;
	}
	const params: Record<string, string | undefined> = {};
	for (let index = 0; index < patternSegments.length; index++) {
		const expected = patternSegments[index];
		const actual = pathSegments[index];
		if (expected.startsWith(':')) {
			if (!actual) {
				return null;
			}
			params[expected.slice(1)] = safeDecode(actual);
		} else if (expected.toLowerCase() !== actual.toLowerCase()) {
			return null;
		}
	}
	const matched =
		pathSegments.slice(0, patternSegments.length).join('/') || '/';
	return {
		params,
		pathname: matched,
		pathnameBase: normalizePathname(matched),
	};
}

function segments(path: string): string[] {
	const parts = path.split('/');
	if (parts.length > 1 && parts[parts.length - 1] === '') {
		parts.pop();
	}
	return parts;
}

function computeScore(path: string): number {
	const parts = path.split('/');
	let score = parts.length;
	if (parts.some((part) => part === '*')) {
		score -= 2;
	}
	for (const part of parts) {
		if (part === '*') {
			continue;
		}
		if (PARAM_SEGMENT.test(part)) {
			score += 3;
		} else if (part === '') {
			score += 1;
		} else {
			score += 10;
		}
	}
	return score;
}

/**
 * Resolve a navigation target.
 * `..` moves to the parent route, then the rest is appended to that path.
 */
function resolveTo(
	to: string,
	matches: RouteMatch[],
	locationPathname: string,
): string {
	const routePathnames = matches.map((match, index) =>
		index === matches.length - 1 ? match.pathname : match.pathnameBase,
	);
	let toPathname = to;
	let from = locationPathname;
	if (toPathname.startsWith('/')) {
		from = '/';
	} else {
		let routePathnameIndex = routePathnames.length - 1;
		if (toPathname.startsWith('..')) {
			const toSegments = toPathname.split('/');
			while (toSegments[0] === '..') {
				toSegments.shift();
				routePathnameIndex -= 1;
			}
			toPathname = toSegments.join('/');
		}
		from =
			routePathnameIndex >= 0 ? routePathnames[routePathnameIndex] : '/';
	}
	return resolvePathname(toPathname, from);
}

function resolvePathname(relativePath: string, fromPathname: string): string {
	const path = relativePath.startsWith('/')
		? relativePath.slice(1)
		: relativePath;
	const segments = fromPathname.replace(/\/+$/, '').split('/');
	for (const segment of path.split('/')) {
		if (segment === '..') {
			if (segments.length > 1) {
				segments.pop();
			}
		} else if (segment !== '.' && segment !== '') {
			segments.push(segment);
		}
	}
	return segments.length > 1 ? segments.join('/') : '/';
}

function joinPaths(paths: string[]): string {
	return paths.join('/').replace(/\/\/+/g, '/');
}

function normalizePathname(pathname: string): string {
	const trimmed = pathname.replace(/\/+$/, '');
	if (!trimmed) {
		return '/';
	}
	return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

function safeDecode(value: string): string {
	try {
		return decodeURIComponent(value);
	} catch {
		return value;
	}
}
