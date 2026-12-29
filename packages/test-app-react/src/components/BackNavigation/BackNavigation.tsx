import { type PropsWithChildren, useEffect, useRef } from 'react';
import {
	FocusContext,
	useFocusContainer,
} from '@salik1992/tv-tools-react/focus';
import { useMenuItems } from '../../hooks/useMenuItems';
import { getCurrentPath } from '../../utils/getCurrentPath';
import { menuItemToPath } from '../../utils/menuItemToPath';
import { useNavigate } from '../SimpleRouter';

export const BackNavigation = ({ children }: PropsWithChildren) => {
	const [home] = useMenuItems();
	const initialNavigationDoneRef = useRef(getCurrentPath() !== '');
	const { focusContextValue, useOnBack } = useFocusContainer();
	const navigate = useNavigate();

	useEffect(() => {
		if (!initialNavigationDoneRef.current && home) {
			navigate(menuItemToPath(home));
			initialNavigationDoneRef.current = true;
		}
	}, [home]);

	useOnBack(() => {
		navigate(menuItemToPath(home));
		return true;
	}, [navigate, home]);

	return <FocusContext value={focusContextValue}>{children}</FocusContext>;
};
