import axios, { AxiosError } from 'axios';

/**
 * The single HTTP client for the admin panel. Every request to dummyjson goes through here so
 * that base URL, timeout, and error normalisation are decided once rather than at each call
 * site.
 */
export const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_DASHBOARD_API_URL ?? 'https://dummyjson.com',
    timeout: 15_000,
    headers: { Accept: 'application/json' },
});

/** A transport error translated into something the UI can render and act on. */
export class ApiError extends Error {
    constructor(
        message: string,
        readonly status: number | undefined,
        readonly isNetwork: boolean,
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

/**
 * Axios rejects with a shape the UI should never have to destructure. Normalising here keeps
 * `instanceof ApiError` the only thing components and error states need to know, and gives the
 * network-failure case (TZ: «Обработку ошибок сети») a first-class flag rather than a string
 * match on the message.
 */
api.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
        if (error.response) {
            const { status } = error.response;
            const reason =
                status >= 500 ? 'The data service is unavailable.' : 'The request was rejected.';
            return Promise.reject(new ApiError(reason, status, false));
        }

        const isTimeout = error.code === 'ECONNABORTED';
        return Promise.reject(
            new ApiError(
                isTimeout ? 'The request timed out.' : 'No connection to the data service.',
                undefined,
                true,
            ),
        );
    },
);

/** Standard envelope dummyjson wraps every list response in. */
export interface Paginated<T> {
    total: number;
    skip: number;
    limit: number;
    items: T[];
}
