export const checkTokenExpiration = () => {
  const expirationTime = localStorage.getItem("tokenExpiration");
  if (!expirationTime) return false;

  const parsed = Number.parseInt(expirationTime, 10);
  if (Number.isNaN(parsed)) return false;

  return Date.now() < parsed;
};

export const clearAuthSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("admin");
  localStorage.removeItem("tokenExpiration");
};

export const verifyThisToken = async (token) => {
  if (!token) return false;
  try {
    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const response = await fetch(`${API_BASE_URL}/api/auth/verify`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.ok;
  } catch {
    return false;
  }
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
