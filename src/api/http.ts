import axios, { type AxiosError } from "axios";
import { getActingOrgId } from "@/lib/acting-org";
import { API_URL } from "./config";

/**
 * The one HTTP helper. Base URL, the X-Org-Id header and error handling live here.
 * When login arrives, swap the header below for `Authorization: Bearer <token>`.
 */
export const http = axios.create({
    baseURL: API_URL,
    headers: { "Content-Type": "application/json" },
});

http.interceptors.request.use((config) => {
    const orgId = getActingOrgId();
    if (orgId) config.headers.set("X-Org-Id", orgId);
    return config;
});

export class ApiError extends Error {
    status?: number;

    constructor(message: string, status?: number) {
        super(message);
        this.name = "ApiError";
        this.status = status;
    }
}

type BackendError = { status?: number; title?: string; detail?: string };

http.interceptors.response.use(
    (response) => response,
    (error: AxiosError<BackendError>) => {
        const message =
            error.response?.data?.detail ??
            error.response?.data?.title ??
            (error.response
                ? "Something went wrong. Please try again."
                : "Cannot reach the server.");
        return Promise.reject(new ApiError(message, error.response?.status));
    },
);