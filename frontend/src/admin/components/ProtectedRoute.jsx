import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import {
  isAuthenticated,
  verifyThisToken,
  clearAuthSession,
} from "../../utils/auth";

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  const hasLocalSession = isAuthenticated();
  const [status, setStatus] = useState(hasLocalSession ? "checking" : "denied");

  useEffect(() => {
    let isMounted = true;

    if (!token || !hasLocalSession) {
      clearAuthSession();
      setStatus("denied");
      return () => {
        isMounted = false;
      };
    }

    verifyThisToken(token).then((valid) => {
      if (!isMounted) return;
      if (valid) {
        setStatus("allowed");
      } else {
        clearAuthSession();
        setStatus("denied");
      }
    });

    return () => {
      isMounted = false;
    };
  }, [token, hasLocalSession]);

  if (status === "denied") {
    return <Navigate to="/enter" replace />;
  }

  if (status === "checking") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-600 mx-auto" />
          <p className="mt-3 text-sm text-gray-600">Memverifikasi sesi admin...</p>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
