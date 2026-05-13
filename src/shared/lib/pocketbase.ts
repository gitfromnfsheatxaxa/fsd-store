import PocketBase from 'pocketbase';

// PocketBase client instance
const pocketBaseUrl = process.env.NEXT_PUBLIC_POCKETBASE_URL || 'http://127.0.0.1:8090';

export const pb = new PocketBase(pocketBaseUrl);

// Export types
export type User = typeof pb.authStore.model;

function isLikelyPocketBaseUnavailable(): boolean {
    const forceFallback = process.env.NEXT_PUBLIC_FORCE_FALLBACK_PRODUCTS_API === 'true';
    if (forceFallback) return true;

    if (typeof window === 'undefined') return false;
    const baseUrl = String((pb as unknown as { baseURL?: string }).baseURL ?? '');
    const isLocalPb = baseUrl.includes('127.0.0.1') || baseUrl.includes('localhost');
    const isRunningLocally = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    return isLocalPb && !isRunningLocally;
}

function formatPocketBaseError(error: unknown, fallback: string): string {
    if (!error || typeof error !== 'object') return fallback;

    const anyErr = error as { message?: unknown; status?: unknown; data?: unknown; response?: unknown };
    const status = typeof anyErr.status === 'number' ? anyErr.status : undefined;
    const message = typeof anyErr.message === 'string' ? anyErr.message : undefined;

    const response = (anyErr.response ?? anyErr.data) as unknown;
    if (response && typeof response === 'object') {
        const r = response as { message?: unknown; error?: unknown };
        const serverMessage = typeof r.message === 'string' ? r.message : typeof r.error === 'string' ? r.error : undefined;
        if (serverMessage) return status ? `${serverMessage} (HTTP ${status})` : serverMessage;
    }

    if (message) return status ? `${message} (HTTP ${status})` : message;
    return fallback;
}

// Auth service methods
export const authService = {
// Register a new user
    async register(email: string, password: string, passwordConfirm: string, name: string) {
        try {
            const record = await pb.collection('users').create({
                email,
                password,
                passwordConfirm,
                name,
                emailVisibility: true,
            });
            return { success: true, data: record };
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Registration failed';
            return { success: false, error: errorMessage };
        }
    },

    // Login user
    async login(email: string, password: string) {
        try {
            const record = await pb.collection('users').authWithPassword(email, password);
            return { success: true, data: record };
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Login failed';
            return { success: false, error: errorMessage };
        }
    },

    // Logout user
    async logout() {
        pb.authStore.clear();
    },

    // Check if user is authenticated
    isAuthenticated() {
        return pb.authStore.isValid;
    },

    // Get current user
    getCurrentUser() {
        return pb.authStore.model;
    },

    // Google OAuth login
    async googleAuth() {
        if (isLikelyPocketBaseUnavailable()) {
            return {
                success: false,
                error: 'Google sign-in is disabled because PocketBase is not reachable in this deployment.',
            };
        }

        try {
            const authData = await pb.collection('users').authWithOAuth2({
                provider: 'google',
            });
            return { success: true, data: authData };
        } catch (error: unknown) {
            const errorMessage = formatPocketBaseError(error, 'Google authentication failed');
            return { success: false, error: errorMessage };
        }
    },

    // Reset password
    async resetPassword(email: string) {
        try {
            await pb.collection('users').requestPasswordReset(email);
            return { success: true };
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : 'Password reset failed';
            return { success: false, error: errorMessage };
        }
    },
};

export default pb;
