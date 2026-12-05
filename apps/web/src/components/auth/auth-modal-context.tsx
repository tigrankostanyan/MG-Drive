import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";

interface AuthModalContextType {
	isOpen: boolean;
	pendingMfaToken: string | null;
	openAuthModal: () => void;
	openMfaModal: (mfaToken: string) => void;
	closeAuthModal: () => void;
}

const AuthModalContext = createContext<AuthModalContextType | undefined>(undefined);

const AUTH_MODAL_EVENT = "open-auth-modal";

/** Trigger opening the auth modal from anywhere outside React tree if needed. */
export function triggerAuthModal() {
	if (typeof window !== "undefined") {
		window.dispatchEvent(new CustomEvent(AUTH_MODAL_EVENT));
	}
}

export function AuthModalProvider({ children }: { children: ReactNode }) {
	const [isOpen, setIsOpen] = useState(false);
	const [pendingMfaToken, setPendingMfaToken] = useState<string | null>(null);

	const openAuthModal = useCallback(() => {
		setPendingMfaToken(null);
		setIsOpen(true);
	}, []);

	const openMfaModal = useCallback((mfaToken: string) => {
		setPendingMfaToken(mfaToken);
		setIsOpen(true);
	}, []);

	const closeAuthModal = useCallback(() => {
		setIsOpen(false);
		setPendingMfaToken(null);
	}, []);

	useEffect(() => {
		const handleEvent = () => {
			setPendingMfaToken(null);
			setIsOpen(true);
		};
		window.addEventListener(AUTH_MODAL_EVENT, handleEvent);
		return () => window.removeEventListener(AUTH_MODAL_EVENT, handleEvent);
	}, []);

	const value = useMemo(
		() => ({ isOpen, pendingMfaToken, openAuthModal, openMfaModal, closeAuthModal }),
		[isOpen, pendingMfaToken, openAuthModal, openMfaModal, closeAuthModal],
	);

	return <AuthModalContext.Provider value={value}>{children}</AuthModalContext.Provider>;
}

export function useAuthModal() {
	const context = useContext(AuthModalContext);
	if (!context) {
		throw new Error("useAuthModal must be used within an AuthModalProvider");
	}
	return context;
}
