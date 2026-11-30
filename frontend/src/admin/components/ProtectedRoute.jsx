import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import {
  isAuthenticated,
  isTokenRecentlyVerified,
  verifyThisToken,
  clearAuthSession,
} from "../../utils/auth";

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  const hasLocalSession = isAuthenticated();

  // Jika ada sesi lokal yang belum kedaluwarsa, langsung render halaman beserta Skeleton-nya
  // sambil memverifikasi token secara paralel ke backend (tanpa waterfall layar kosong!)
  const [isDenied, setIsDenied] = useState(!token || !hasLocalSession);

  useEffect(() => {
    let isMounted = true;

    if (!token || !hasLocalSession) {
      clearAuthSession();
      setIsDenied(true);
      return () => {
        isMounted = false;
      };
    }

    if (isTokenRecentlyVerified(token)) {
      return () => {
        isMounted = false;
      };
    }

    verifyThisToken(token).then((valid) => {
      if (!isMounted) return;
      if (!valid) {
        clearAuthSession();
        setIsDenied(true);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [token, hasLocalSession]);

  if (isDenied) {
    return <Navigate to="/enter" replace />;
  }

  return children;
};

export default ProtectedRoute;
