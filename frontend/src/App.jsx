import React, { Suspense, lazy } from "react";
import "./App.css";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Beranda from "./pages/beranda.jsx";
import ProtectedRoute from "./admin/components/ProtectedRoute.jsx";
import { PageShellSkeleton } from "./components/common/Skeleton.jsx";

// Lazy-load halaman sekunder & admin agar bundel awal pengunjung publik jauh lebih ringan
const DatabaseAnggota = lazy(() => import("./pages/databaseAnggota.jsx"));
const FAQ = lazy(() => import("./pages/faq.jsx"));
const LoginPage = lazy(() => import("./admin/pages/loginPage.jsx"));
const BerandaAdmin = lazy(() => import("./admin/pages/berandaAdmin.jsx"));
const DatabaseAdmin = lazy(() => import("./admin/pages/databaseAdmin.jsx"));
const CreateAnggota = lazy(() => import("./admin/pages/CreateAnggota.jsx"));
const EditAnggota = lazy(() => import("./admin/pages/EditAnggota.jsx"));

function App() {
  return (
    <Router>
      <Suspense fallback={<PageShellSkeleton />}>
        <Routes>
          <Route path="/" element={<Beranda />} />
          <Route path="/daftar-anggota" element={<DatabaseAnggota />} />
          <Route path="/faq" element={<FAQ />} />

          <Route path="/enter" element={<LoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <BerandaAdmin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/database-anggota"
            element={
              <ProtectedRoute>
                <DatabaseAdmin />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/create-anggota"
            element={
              <ProtectedRoute>
                <CreateAnggota />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/edit-anggota/:id"
            element={
              <ProtectedRoute>
                <EditAnggota />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
