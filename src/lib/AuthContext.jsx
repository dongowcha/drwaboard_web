// Standalone auth context adapter for static/Vercel builds (no Base44 auth provider required).
export function useAuth() {
  return {
    user: null,
    isAuthenticated: false,
    isLoadingAuth: false,
  };
}
