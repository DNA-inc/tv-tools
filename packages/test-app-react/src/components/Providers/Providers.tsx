import { type ComponentType, type PropsWithChildren } from 'react';

export const Providers = ({
	providers,
	children,
}: PropsWithChildren<{ providers: ComponentType<PropsWithChildren>[] }>) => {
	return providers.reduceRight(
		(acc, Provider) => <Provider>{acc}</Provider>,
		children,
	);
};
