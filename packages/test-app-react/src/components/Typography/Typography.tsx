import type { HTMLProps, ReactNode } from 'react';
import { tokens } from '../Theme/tokens';
import * as css from './Typography.module.scss';

export const ROW = tokens.typography.row.px;
export const COLUMN = tokens.typography.column.px;
export const FONT = tokens.typography.font.px;

type NamedComponent<Props> = ((props: Props) => ReactNode) & {
	displayName?: string;
};

export const H1: NamedComponent<HTMLProps<HTMLHeadingElement>> = ({
	className = '',
	ref,
	...props
}) => <h1 ref={ref} className={`${css.h1} ${className || ''}`} {...props} />;
H1.displayName = 'H1';

export const H2: NamedComponent<HTMLProps<HTMLHeadingElement>> = ({
	className = '',
	ref,
	...props
}) => <h2 ref={ref} className={`${css.h2} ${className || ''}`} {...props} />;
H2.displayName = 'H2';

export const H3: NamedComponent<HTMLProps<HTMLHeadingElement>> = ({
	className = '',
	ref,
	...props
}) => <h3 ref={ref} className={`${css.h3} ${className || ''}`} {...props} />;
H3.displayName = 'H3';

export const H4: NamedComponent<HTMLProps<HTMLHeadingElement>> = ({
	className = '',
	ref,
	...props
}) => <h4 ref={ref} className={`${css.h4} ${className || ''}`} {...props} />;
H4.displayName = 'H4';

export const H5: NamedComponent<HTMLProps<HTMLHeadingElement>> = ({
	className = '',
	ref,
	...props
}) => <h5 ref={ref} className={`${css.h5} ${className || ''}`} {...props} />;
H5.displayName = 'H5';

export const H6: NamedComponent<HTMLProps<HTMLHeadingElement>> = ({
	className = '',
	ref,
	...props
}) => <h6 ref={ref} className={`${css.h6} ${className || ''}`} {...props} />;
H6.displayName = 'H6';

export const P: NamedComponent<HTMLProps<HTMLParagraphElement>> = ({
	className = '',
	ref,
	...props
}) => <p ref={ref} className={`${css.p} ${className || ''}`} {...props} />;
P.displayName = 'P';

export const NBSP = '\u00A0';
