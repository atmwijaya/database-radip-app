import { clearAuthSession } from "./auth";

// Kunci React Query tunggal agar BerandaAdmin, DatabaseAdmin, QuickEdit, dan EditAnggota berbagi cache yang sama
export const ADMIN_MEMBERS_QUERY_KEY = ["members", "admin"];

export const fetchAdminMembers = async () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Sesi autentikasi tidak ditemukan");
  }

  const response = await fetch(`${API_BASE_URL}/api/db`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.status === 401 || response.status === 403) {
    clearAuthSession();
    window.location.replace("/enter");
    throw new Error("Sesi telah berakhir, silakan login kembali");
  }

  if (!response.ok) {
    throw new Error("Gagal mengambil data anggota");
  }

  return response.json();
};
