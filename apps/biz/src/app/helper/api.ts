"use client"

import axios, { AxiosError, AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";
import Cookies from 'js-cookie';
import { useAuthStore } from "@/app/store";
import { callClerkSignOut } from "./authBridge";

/* ---------------------------------------------------
   Config
--------------------------------------------------- */

const API_BASE_URL = process.env.NEXT_PUBLIC_SPMCORE_BASE_URL || "";

const api: AxiosInstance = axios.create({
    baseURL: API_BASE_URL,
    timeout: 15000
});

/* ---------------------------------------------------
   Cookie helper
--------------------------------------------------- */

const getCookie = (name: string) => {
    if (typeof document === "undefined") return null;
    return Cookies.get(name);
};

const deleteCookie = (name: string) => {
    if (typeof document === "undefined") return;
    Cookies.remove(name);
}

const getSessionToken = () => getCookie("__session") || getCookie("__org_session") || getCookie("clerk_session");

export const logout = async () => {
    deleteCookie("__session");
    deleteCookie("__org_session");
    deleteCookie("orgId");
    deleteCookie("currentUser");
    useAuthStore.getState().logout();

    await callClerkSignOut();
    window.location.href = "/signup";
}

/* ---------------------------------------------------
   Interceptors
--------------------------------------------------- */

api.interceptors.request.use(
    (config) => {
        const token = getSessionToken();

        if (token && config.headers) {
            config.headers.authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response: AxiosResponse) => response,
    async (error: AxiosError) => {
        const status = error.response?.status;

        if (status === 401 && typeof window !== "undefined") {
            await logout();
        }
        const normalizedError = {
            status: error.response?.status,
            message:
                (error.response?.data as any)?.message ||
                error.message ||
                "Something went wrong",
            data: error.response?.data,
        };

        return Promise.reject(normalizedError);
    }
);

/* ---------------------------------------------------
   Typed API Helper
--------------------------------------------------- */

export type ApiResponse<T> = {
    data: T;
    status: number;
};

export async function apiRequest<T = any>(
    config: AxiosRequestConfig
): Promise<ApiResponse<T>> {
    const response = await api.request<T>(config);

    return {
        data: response.data,
        status: response.status,
    };
}

/* ---------------------------------------------------
   Convenience Methods
--------------------------------------------------- */

export const apiGet = <T = any>(url: string, config?: AxiosRequestConfig) =>
    apiRequest<T>({ ...config, method: "GET", url });

export const apiPost = <T = any>(url: string, data?: any, config?: AxiosRequestConfig) =>
    apiRequest<T>({ ...config, method: "POST", url, data });

export const apiPut = <T = any>(url: string, data?: any, config?: AxiosRequestConfig) =>
    apiRequest<T>({ ...config, method: "PUT", url, data });

export const apiPatch = <T = any>(url: string, data?: any, config?: AxiosRequestConfig) =>
    apiRequest<T>({ ...config, method: "PATCH", url, data });

export const apiDelete = <T = any>(url: string, config?: AxiosRequestConfig) =>
    apiRequest<T>({ ...config, method: "DELETE", url });
