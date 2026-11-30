// Cache in-memory singkat untuk menghilangkan waterfall verifikasi berulang antar-halaman admin
const VERIFY_TTL_MS = 5 * 60 * 1000; // 5 menit
let verifiedState = {
  token: null,
  verifiedAt: 0,
  inFlightPromise: null,
};

export const markTokenVerified = (token) => {
  if (!token) return;
  verifiedState = {
    token,
    verifiedAt: Date.now(),
    inFlightPromise: null,
  };
};

export const isTokenRecentlyVerified = (token) => {
  if (!token) return false;
  return (
    verifiedState.token === token &&
    Date.now() - verifiedState.verifiedAt < VERIFY_TTL_MS
  );
};

export const checkTokenExpiration = () => {
  const expirationTime = localStorage.getItem("tokenExpiration");
  if (!expirationTime) return false;

  const parsed = Number.parseInt(expirationTime, 10);
  if (Number.isNaN(parsed)) return false;

  return Date.now() < parsed;
};

export const clearAuthSession = () => {
  verifiedState = { token: null, verifiedAt: 0, inFlightPromise: null };
  localStorage.removeItem("token");
  localStorage.removeItem("admin");
  localStorage.removeItem("tokenExpiration");
};

export const verifyThisToken = async (token) => {
  if (!token) return false;
  if (isTokenRecentlyVerified(token)) return true;

  if (verifiedState.inFlightPromise && verifiedState.token === token) {
    return verifiedState.inFlightPromise;
  }

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const promise = fetch(`${API_BASE_URL}/api/auth/verify`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
    .then((response) => {
      if (response.ok) {
        markTokenVerified(token);
        return true;
      }
      clearAuthSession();
      return false;
    })
    .catch(() => {
      verifiedState.inFlightPromise = null;
      return false;
    });

  verifiedState.token = token;
  verifiedState.inFlightPromise = promise;
  return promise;
};

export const isAuthenticated = () => {
  const token = localStorage.getItem("token");
  if (!token) return false;
  return checkTokenExpiration();
};

export const logout = () => {
  clearAuthSession();
  window.location.href = "/enter";
};
