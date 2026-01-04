import { create } from "zustand";

type User = {
  id: string;
  email: string;
  name?: string;
};

type AuthState = {
  user: User | null;
  orgId: string | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  setOrgId: (orgId: string) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>((set: any) => ({
  user: null,
  orgId: null,
  isAuthenticated: false,

  setUser: (user: User | null) =>
    set({
      user,
      isAuthenticated: !!user,
    }),

  setOrgId: (orgId: string) =>
    set({
      orgId,
    }),

  logout: () =>
    set({
      user: null,
      isAuthenticated: false,
    }),
}));
