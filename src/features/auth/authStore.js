import { create } from "zustand";
import { persist } from "zustand/middleware";
import toast from "react-hot-toast";

import { login as loginRequest, register as registerRequest, updateProfile } from "../../shared/api";

export const useAuthStore = create(
    persist(
        (set, get) => ({
            user: null,
            token: null,
            refreshToken: null,
            expiresAt: null,
            loading: false,
            error: null,
            isLoadingAuth: true,
            isAuthenticated: false,

            checkAuth: () => {
                const token = get().token;
                const role = get().user?.role;
                const isAdmin = ["SUPER_ADMIN_ROLE", "ADMIN_ROLE", "CAJERO_ROLE"].includes(role);

                if (token && isAdmin) {
                    set({
                        user: null,
                        token: null,
                        refreshToken: null,
                        expiresAt: null,
                        isAuthenticated: false,
                        isLoadingAuth: false,
                        error: "Los administradores no pueden acceder al portal de clientes"
                    })
                } else if (token) {
                    set({ isLoadingAuth: false, isAuthenticated: true });
                } else {
                    set({ isLoadingAuth: false, isAuthenticated: false });
                }
            },

            logout: () => {
                set({
                    user: null,
                    token: null,
                    refreshToken: null,
                    expiresAt: null,
                    isAuthenticated: false,
                })
            },

            login: async ({ emailOrUsername, password }) => {
                const { data } = await loginRequest({ emailOrUsername, password })

                const role = data?.userDetails?.role;
                if (["SUPER_ADMIN_ROLE", "ADMIN_ROLE", "CAJERO_ROLE"].includes(role)) {
                    const message = "Los administradores deben iniciar sesión en el portal de administración";
                    set({
                        user: null,
                        token: null,
                        refreshToken: null,
                        expiresAt: null,
                        isAuthenticated: false,
                        isLoadingAuth: false,
                        error: message,
                    });
                    toast.error(message);
                    return { success: false, error: message };
                }
                set({
                    user: data.userDetails,
                    token: data.accessToken || data.token,
                    refreshToken: data.refreshToken,
                    expiresAt: data.expiresIn || data.expiresAt,
                    isAuthenticated: true,
                    error: null,
                    isLoadingAuth: false,
                });
                return { success: true }
            },

            register: async (formData) => {
                set({ loading: true, error: null });
                try {
                    const { data } = await registerRequest(formData);
                    set({ loading: false });
                    return { success: true };
                } catch (error) {
                    let message = error.response?.data?.message || "Error al registrarse";
                    // Si el backend devuelve un array de errores de express-validator
                    if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
                        message = error.response.data.errors.map(err => err.message).join(' | ');
                    }
                    set({ loading: false, error: message });
                    toast.error(message);
                    return { success: false, error: message };
                }
            },

            saveKycProfile: async (kycData) => {
                try {
                    await updateProfile(kycData);
                    return { success: true };
                } catch (error) {
                    const message = error.response?.data?.message || "Error al guardar el perfil KYC";
                    toast.error(message);
                    return { success: false, error: message };
                }
            }
        }),
        { 
            name: "auth-store-v2",
            partialize: (state) => ({
                user: state.user,
                token: state.token,
                refreshToken: state.refreshToken,
                expiresAt: state.expiresAt,
                isAuthenticated: state.isAuthenticated
            })
        }
    )
);
