// import des bibliothèques
import { useState, createContext, useEffect, useLayoutEffect } from "react";
// import des services
import { refreshAccessToken } from "../utils/api/authAPI";
import { apiClient } from "../utils/api/apiClient";
import { jwtService } from "../utils/functions/auth";
// import des types
import type { JwtPayload } from "jwt-decode";

type AccessTokenPayload = JwtPayload & { userId?: string; userStatus?: string };

type AuthContextType = {
	token: string | null;
	setToken: React.Dispatch<React.SetStateAction<string | null>>;
	isAdmin: boolean;
	setIsAdmin: React.Dispatch<React.SetStateAction<boolean>>;
	userId: null | string;
	setUserId: React.Dispatch<React.SetStateAction<string | null>>;
	// passe à true une fois la session restaurée (ou non) au chargement de l'application
	isAuthChecked: boolean;
};

export const AuthContext = createContext<AuthContextType>({
	token: null,
	setToken: () => {},
	isAdmin: false,
	setIsAdmin: () => {},
	userId: null,
	setUserId: () => {},
	isAuthChecked: false,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
	children,
}) => {
	const [token, setToken] = useState<string | null>(null);
	const [isAdmin, setIsAdmin] = useState<boolean>(false);
	const [userId, setUserId] = useState<string | null>(null);
	const [isAuthChecked, setIsAuthChecked] = useState<boolean>(false);

	// enregistre un accessToken rafraîchi et en déduit le statut et l'id de l'utilisateur,
	// comme le fait le formulaire de connexion
	const applyAccessToken = (accessToken: string | null | undefined) => {
		if (!accessToken) {
			setToken(null);
			setIsAdmin(false);
			setUserId(null);
			return;
		}
		const decodedToken = jwtService.verifyToken(
			accessToken,
		) as AccessTokenPayload;
		setToken(accessToken);
		setIsAdmin(decodedToken.userStatus === "admin");
		setUserId(decodedToken.userId ?? null);
	};

	// au chargement (ou rechargement) de la page, restauration de la session
	// à partir du refreshToken stocké en cookie
	// biome-ignore lint/correctness/useExhaustiveDependencies: exécuté une seule fois au montage
	useEffect(() => {
		const restoreSession = async () => {
			try {
				// refreshAccessToken renvoie directement l'accessToken (ou undefined)
				applyAccessToken(await refreshAccessToken());
			} catch {
				applyAccessToken(null);
			} finally {
				setIsAuthChecked(true);
			}
		};
		restoreSession();
	}, []);

	useLayoutEffect(() => {
		const authInterceptor = apiClient.interceptors.request.use((config) => {
			config.headers.Authorization =
				// @ts-ignore
				!config._retry && token
					? `Bearer ${token}`
					: config.headers.Authorization;
			return config;
		});

		return () => {
			apiClient.interceptors.request.eject(authInterceptor);
		};
	}, [token]);

	// biome-ignore lint/correctness/useExhaustiveDependencies:
	useLayoutEffect(() => {
		const refreshInterceptor = apiClient.interceptors.response.use(
			(response) => response,
			async (error) => {
				const originalRequest = error.config;

				// une seule tentative de rafraîchissement par requête, pour éviter de boucler sur des 401
				if (error.response?.status === 401 && !originalRequest._retry) {
					try {
						const accessToken = await refreshAccessToken();
						applyAccessToken(accessToken);
						// refreshAccessToken renvoie undefined si le refreshToken est absent ou invalide
						if (accessToken) {
							originalRequest.headers.Authorization = `Bearer ${accessToken}`;
							originalRequest._retry = true;
							return apiClient(originalRequest);
						}
					} catch {
						applyAccessToken(null);
					}
				}

				return Promise.reject(error);
			},
		);

		return () => {
			apiClient.interceptors.response.eject(refreshInterceptor);
		};
	}, [token]);

	return (
		<AuthContext.Provider
			value={{
				token,
				setToken,
				isAdmin,
				setIsAdmin,
				userId,
				setUserId,
				isAuthChecked,
			}}
		>
			{children}
		</AuthContext.Provider>
	);
};
