/**
 * LeadLens — Auth Store (Zustand).
 *
 * Manages authentication state: user, tokens, login/logout.
 */

import { create } from 'zustand';
import api, { setAccessToken } from '@/lib/api';

export interface User {
    id: string;
    email: string;
    full_name: string;
    avatar_url: string | null;
    email_verified: boolean;
    role: string;
    timezone: string;
    last_login_at: string | null;
    created_at: string;
}

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, fullName: string) => Promise<void>;
    logout: () => Promise<void>;
    checkAuth: () => Promise<void>;
    setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isAuthenticated: false,
    isLoading: true,

    login: async (email: string, password: string) => {
        const response = await api.post('/auth/login', { email, password });
        const { user, access_token } = response.data.data;
        setAccessToken(access_token);
        set({ user, isAuthenticated: true, isLoading: false });
    },

    register: async (email: string, password: string, fullName: string) => {
        const response = await api.post('/auth/register', {
            email,
            password,
            full_name: fullName,
        });
        const { user, access_token } = response.data.data;
        setAccessToken(access_token);
        set({ user, isAuthenticated: true, isLoading: false });
    },

    logout: async () => {
        try {
            await api.post('/auth/logout');
        } catch {
            // Ignore errors on logout
        }
        setAccessToken(null);
        set({ user: null, isAuthenticated: false, isLoading: false });
    },

    checkAuth: async () => {
        try {
            // Try to refresh the token (refresh token is in httpOnly cookie)
            const refreshResponse = await api.post('/auth/refresh');
            const newToken = refreshResponse.data.data.access_token;
            setAccessToken(newToken);

            // Fetch user profile
            const meResponse = await api.get('/auth/me');
            set({ user: meResponse.data.data, isAuthenticated: true, isLoading: false });
        } catch {
            setAccessToken(null);
            set({ user: null, isAuthenticated: false, isLoading: false });
        }
    },

    setUser: (user) => set({ user, isAuthenticated: !!user }),
}));
