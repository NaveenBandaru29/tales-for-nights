// utils/apiClient.ts
import axios, { AxiosRequestConfig, Method } from 'axios';

interface APIRequestOptions<T = unknown> {
    url: string;
    method: Method;

    data?: T; // For POST/PUT
    params?: Record<string, unknown>; // For GET queries
    headers?: Record<string, string>; // Custom headers
}

export async function apiRequest<TResponse, TData = unknown>({
    url,
    method,
    data,
    params,
    headers = {},
}: APIRequestOptions<TData>): Promise<TResponse> {
    // The browser sends the login cookie on its own.
    const apiUrl = '/api' + url

    try {
        const config: AxiosRequestConfig = {
            url: apiUrl,
            method,
            params,
            data,
            headers: {
                ...headers,
                'Content-Type': 'application/json',
            },
        };

        const response = await axios(config);
        return response.data;
    } catch (err) {
        const body = axios.isAxiosError(err) ? err.response?.data : undefined;
        const errorMessage =
            body?.error ||
            body?.message ||
            (err instanceof Error && err.message) ||
            'Unknown API error';
        throw new Error(errorMessage);
    }
}
