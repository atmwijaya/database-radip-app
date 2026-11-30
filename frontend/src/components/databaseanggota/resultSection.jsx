import React, { useState } from "react";
import {
  Search,
  X,
  Calendar,
  GraduationCap,
  Eye,
  EyeOff,
} from "lucide-react";
import { NativeSpinner } from "../common/Skeleton";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const ResultsSection = ({
  filteredMembers,
  totalMatches,
  searchQuery,
  activeFilterCount,
  onClearSearch,
  onClearFilters,
}) => {
  const [revealedNims, setRevealedNims] = useState({});
  const [visibleNims, setVisibleNims] = useState({});
  const [loadingNimId, setLoadingNimId] = useState(null);
  const [nimError, setNimError] = useState(null);

  const handleToggleNim = async (memberId) => {
    setNimError(null);

    // Jika sudah pernah diambil di sesi ini, cukup toggle visibilitas tanpa request ulang
    if (revealedNims[memberId]) {
      setVisibleNims((prev) => ({
        ...prev,
        [memberId]: !prev[memberId],
      }));
      return;
    }

    setLoadingNimId(memberId);
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/public/members/${memberId}/nim`
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Gagal menampilkan NIM. Silakan coba sesaat lagi."
        );
      }

      setRevealedNims((prev) => ({
        ...prev,
        [memberId]: data.nim,
      }));
      setVisibleNims((prev) => ({
        ...prev,
        [memberId]: true,
      }));
    } catch (err) {
      setNimError(err.message);
      setTimeout(() => setNimError(null), 4000);
    } finally {
      setLoadingNimId(null);
    }
  };

  const renderNimButton = (member) => {
    const isVisible = Boolean(visibleNims[member._id] && revealedNims[member._id]);
    const isLoading = loadingNimId === member._id;
    const displayValue = isVisible
      ? revealedNims[member._id]
      : member.maskedNim || "-";

    if (displayValue === "-") {
      return <span className="text-gray-500">-</span>;
    }

    return (
      <button
        type="button"
        onClick={() => handleToggleNim(member._id)}
        disabled={isLoading}
        title={isVisible ? "Klik untuk menyembunyikan NIM" : "Klik untuk menampilkan NIM lengkap"}
        className="inline-flex items-center gap-1.5 font-mono text-xs sm:text-sm px-2 py-0.5 rounded border border-transparent hover:border-blue-200 hover:bg-blue-50 text-gray-600 hover:text-blue-700 transition-colors cursor-pointer disabled:opacity-60"
      >
        <span>{displayValue}</span>
        {isLoading ? (
          <NativeSpinner size={14} label="Memuat NIM..." />
        ) : isVisible ? (
          <EyeOff className="w-3.5 h-3.5 text-blue-600" />
        ) : (
          <Eye className="w-3.5 h-3.5 text-gray-400" />
        )}
      </button>
    );
  };

  const displayCount = totalMatches ?? filteredMembers.length;

  return (
    <div className="animate-fadeIn">
      {/* Notifikasi Rate Limit / Error Buka NIM */}
      {nimError && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-300 text-amber-800 rounded-lg text-sm flex items-center justify-between">
          <span>{nimError}</span>
          <button
            type="button"
            onClick={() => setNimError(null)}
            className="text-amber-600 hover:text-amber-900 ml-3"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Results Header */}
      <div className="mb-4 p-4 bg-blue-50 rounded-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-blue-900 mb-1">
              Hasil Pencarian
            </h3>
            <p className="text-sm text-gray-600">
              <span className="font-medium">{displayCount}</span> anggota
              ditemukan
              {displayCount > filteredMembers.length && (
                <span className="text-gray-500">
                  {" "}
                  (menampilkan {filteredMembers.length} teratas)
                </span>
              )}
              {searchQuery && (
                <span className="text-gray-500">
                  {" "}
                  untuk "<span className="font-medium">{searchQuery}</span>"
                </span>
              )}
              {activeFilterCount > 0 && (
                <span className="text-gray-500">
                  {" "}
                  dengan {activeFilterCount} filter
                </span>
              )}
            </p>
            <p className="text-xs text-blue-700 mt-1">
              Tip: Klik pada NIM yang disamarkan untuk menampilkan nomor lengkap.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {searchQuery && (
              <button
                type="button"
                onClick={onClearSearch}
                className="px-3 py-1.5 text-sm bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200 flex items-center"
              >
                <X className="w-3 h-3 mr-1" />
                Hapus Pencarian
              </button>
            )}
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={onClearFilters}
                className="px-3 py-1.5 text-sm bg-red-50 border border-red-200 text-red-700 rounded-lg hover:bg-red-100 transition-colors duration-200 flex items-center"
              >
                <X className="w-3 h-3 mr-1" />
                Hapus Filter
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Content */}
      {filteredMembers.length > 0 ? (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
          {/* Desktop Table */}
          <div className="hidden lg:block">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Nama Lengkap
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      No. Induk / NIM
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Fakultas / Jurusan
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Angkatan
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Jenjang
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Tanggal Dilantik
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredMembers.map((member) => (
                    <tr
                      key={member._id}
                      className="hover:bg-gray-50 transition-colors duration-150"
                    >
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <div
                            className={`text-sm font-medium flex items-center gap-1 ${
                              member.isPurnacisya
                                ? "text-yellow-600"
                                : "text-gray-900"
                            }`}
                          >
                            {member.nama}
                            {member.isPurnacisya && (
                              <GraduationCap
                                className="w-4 h-4 text-yellow-600"
                                title="Purnacisya"
                              />
                            )}
                            {member.isPurnaPandega && (
                              <span
                                className="bg-purple-100 text-purple-800 text-[10px] font-bold px-1.5 py-0.5 rounded leading-none"
                                title="Purna Pandega"
                              >
                                26+
                              </span>
                            )}
                          </div>
                          {member.pandega && member.pandega !== "-" && (
                            <div className="text-xs text-gray-500 mt-1">
                              Pandega: {member.pandega}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600 space-y-1">
                          <div className="px-2">{member.noInduk || "-"}</div>
                          <div>{renderNimButton(member)}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600">
                          <div>{member.fakultas || "-"}</div>
                          <div className="text-gray-500">
                            {member.jurusan || "-"}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {member.angkatan || "-"}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors duration-200 ${
                            member.jenjang === "muda"
                              ? "bg-green-100 text-green-800 hover:bg-green-200"
                              : member.jenjang === "madya"
                              ? "bg-red-100 text-red-800 hover:bg-red-200"
                              : "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
                          }`}
                        >
                          {member.jenjang === "muda"
                            ? "Muda"
                            : member.jenjang === "madya"
                            ? "Madya"
                            : "Bhakti"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 whitespace-nowrap">
                        {member.tanggalDilantik
                          ? new Date(member.tanggalDilantik).toLocaleDateString(
                              "id-ID",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              }
                            )
                          : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="lg:hidden">
            {filteredMembers.map((member) => (
              <div
                key={member._id}
                className="p-4 border-b border-gray-200 last:border-b-0 hover:bg-gray-50 transition-colors duration-150"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4
                        className={`font-semibold text-base flex items-center gap-1 flex-wrap ${
                          member.isPurnacisya
                            ? "text-yellow-600"
                            : "text-gray-900"
                        }`}
                      >
                        {member.nama}
                        {member.isPurnacisya && (
                          <GraduationCap
                            className="w-4 h-4 text-yellow-600"
                            title="Purnacisya"
                          />
                        )}
                        {member.isPurnaPandega && (
                          <span
                            className="bg-purple-100 text-purple-800 text-[10px] font-bold px-1.5 py-0.5 rounded leading-none"
                            title="Purna Pandega"
                          >
                            26+
                          </span>
                        )}
                      </h4>
                      <div className="flex items-center mt-1 space-x-2">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                            member.jenjang === "muda"
                              ? "bg-green-100 text-green-800"
                              : member.jenjang === "madya"
                              ? "bg-red-100 text-red-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {member.jenjang === "muda"
                            ? "Muda"
                            : member.jenjang === "madya"
                            ? "Madya"
                            : "Bhakti"}
                        </span>
                        <span className="text-xs text-gray-500">
                          Angkatan: {member.angkatan || "-"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {member.tanggalDilantik && (
                    <div className="flex items-center text-xs text-gray-600 bg-gray-50 px-3 py-2 rounded-lg">
                      <Calendar className="w-3 h-3 mr-2 flex-shrink-0" />
                      <span className="font-medium">Dilantik: </span>
                      <span className="ml-1">
                        {new Date(member.tanggalDilantik).toLocaleDateString(
                          "id-ID"
                        )}
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3 text-sm text-gray-600">
                    <div>
                      <div className="text-xs text-gray-500 mb-1">No. Induk</div>
                      <div className="font-medium">{member.noInduk || "-"}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">
                        NIM (Klik untuk lihat)
                      </div>
                      <div className="font-medium">{renderNimButton(member)}</div>
                    </div>
                    <div className="col-span-2">
                      <div className="text-xs text-gray-500 mb-1">
                        Fakultas / Jurusan
                      </div>
                      <div className="font-medium">
                        {member.fakultas || "-"}{" "}
                        {member.jurusan && `/ ${member.jurusan}`}
                      </div>
                    </div>
                    {member.pandega && member.pandega !== "-" && (
                      <div className="col-span-2">
                        <div className="text-xs text-gray-500 mb-1">
                          Pandega
                        </div>
                        <div className="font-medium">{member.pandega}</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="text-gray-300 mb-3">
            <Search className="w-12 h-12 sm:w-16 sm:h-16 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Tidak ada hasil yang ditemukan
          </h3>
          <p className="text-gray-500 max-w-md mx-auto mb-4">
            {searchQuery
              ? `Tidak ada anggota yang cocok dengan "${searchQuery}"${
                  activeFilterCount > 0 ? " dan filter yang dipilih" : ""
                }`
              : "Silakan coba dengan kata kunci atau filter yang berbeda"}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            {searchQuery && (
              <button
                type="button"
                onClick={onClearSearch}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
              >
                Hapus Pencarian
              </button>
            )}
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={onClearFilters}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200"
              >
                Hapus Filter
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultsSection;
