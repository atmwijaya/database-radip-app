import React, { useState, useMemo, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "../components/navbar";
import Footer from "../components/footer";
import SearchSection from "../components/databaseanggota/searchSection";
import FilterSection from "../components/databaseanggota/filterSection";
import ResultsSection from "../components/databaseanggota/resultSection";
import EmptyStateSection from "../components/databaseanggota/emptyStateSection";
import { PublicSearchSkeleton } from "../components/common/Skeleton";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const fetchPublicFilters = async () => {
  const response = await fetch(`${API_BASE_URL}/api/public/filters`);
  if (!response.ok) {
    throw new Error("Gagal mengambil daftar filter");
  }
  return response.json();
};

const fetchPublicSearch = async ({ queryKey, signal }) => {
  const [, queryString] = queryKey;
  const response = await fetch(
    `${API_BASE_URL}/api/public/members/search?${queryString}`,
    { signal }
  );
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.message || "Gagal mencari data anggota");
  }
  return payload;
};

const DatabaseAnggota = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [committedQuery, setCommittedQuery] = useState("");

  const [selectedAngkatan, setSelectedAngkatan] = useState([]);
  const [selectedFakultas, setSelectedFakultas] = useState([]);
  const [selectedJenjang, setSelectedJenjang] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  // Filter dimuat non-blocking di latar belakang agar tampilan awal muncul dalam 0ms
  const { data: filterMeta = { angkatanList: [], fakultasList: [], jenjangList: [] } } =
    useQuery({
      queryKey: ["publicFilters"],
      queryFn: fetchPublicFilters,
      staleTime: 10 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: 1,
    });

  const angkatanList = filterMeta.angkatanList || [];
  const fakultasList = filterMeta.fakultasList || [];

  const jenjangOptions = useMemo(() => {
    const jenjangSet = new Set(filterMeta.jenjangList || ["muda", "madya", "bhakti"]);
    const options = [];
    if (jenjangSet.has("muda")) {
      options.push({
        value: "muda",
        label: "Muda",
        color: "bg-green-100 text-green-800",
      });
    }
    if (jenjangSet.has("madya")) {
      options.push({
        value: "madya",
        label: "Madya",
        color: "bg-red-100 text-red-800",
      });
    }
    if (jenjangSet.has("bhakti")) {
      options.push({
        value: "bhakti",
        label: "Bhakti",
        color: "bg-yellow-100 text-yellow-800",
      });
    }
    return options;
  }, [filterMeta.jenjangList]);

  const activeFilterCount =
    selectedAngkatan.length + selectedFakultas.length + selectedJenjang.length;

  const searchParamsString = useMemo(() => {
    const q = committedQuery.trim();
    if (!q && activeFilterCount === 0) return "";

    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (selectedAngkatan.length > 0) {
      params.set("angkatan", [...selectedAngkatan].sort().join(","));
    }
    if (selectedFakultas.length > 0) {
      params.set("fakultas", [...selectedFakultas].sort().join(","));
    }
    if (selectedJenjang.length > 0) {
      params.set("jenjang", [...selectedJenjang].sort().join(","));
    }
    params.set("limit", "50");
    return params.toString();
  }, [
    committedQuery,
    selectedAngkatan,
    selectedFakultas,
    selectedJenjang,
    activeFilterCount,
  ]);

  // Hasil pencarian ter-cache otomatis di React Query (pencarian ulang 0ms instan!)
  const {
    data: searchData,
    isLoading: isSearchLoading,
    isFetching: isSearchFetching,
    isError: isSearchError,
    error: searchErrorObj,
  } = useQuery({
    queryKey: ["publicSearch", searchParamsString],
    queryFn: fetchPublicSearch,
    enabled: Boolean(searchParamsString),
    staleTime: 3 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const handleSearchChange = useCallback(
    (value) => {
      setSearchQuery(value);
      if (!value.trim() && activeFilterCount === 0) {
        setCommittedQuery("");
      }
    },
    [activeFilterCount]
  );

  const handleSearchSubmit = useCallback(() => {
    setCommittedQuery(searchQuery.trim());
  }, [searchQuery]);

  const handleSuggestionSelect = useCallback((suggestion) => {
    setSearchQuery(suggestion.nama);
    setCommittedQuery(suggestion.nama);
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearchQuery("");
    setCommittedQuery("");
  }, []);

  const handleClearFilters = useCallback(() => {
    setSelectedAngkatan([]);
    setSelectedFakultas([]);
    setSelectedJenjang([]);
  }, []);

  const toggleFilter = useCallback(
    (filterType, value) => {
      // Sinkronkan input teks yang sedang diketik saat filter dipilih
      if (searchQuery.trim() !== committedQuery) {
        setCommittedQuery(searchQuery.trim());
      }
      switch (filterType) {
        case "angkatan":
          setSelectedAngkatan((prev) =>
            prev.includes(value)
              ? prev.filter((v) => v !== value)
              : [...prev, value]
          );
          break;
        case "fakultas":
          setSelectedFakultas((prev) =>
            prev.includes(value)
              ? prev.filter((v) => v !== value)
              : [...prev, value]
          );
          break;
        case "jenjang":
          setSelectedJenjang((prev) =>
            prev.includes(value)
              ? prev.filter((v) => v !== value)
              : [...prev, value]
          );
          break;
        default:
          break;
      }
    },
    [searchQuery, committedQuery]
  );

  const hasActiveSearch = Boolean(searchParamsString);
  const filteredMembers = searchData?.members || [];
  const totalMatches = searchData?.total ?? filteredMembers.length;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <main className="flex-grow flex flex-col">
        <div className="mx-auto px-4 sm:px-6 py-8 w-full max-w-7xl">
          <SearchSection
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            onSearchSubmit={handleSearchSubmit}
            onSuggestionSelect={handleSuggestionSelect}
            onClearSearch={handleClearSearch}
            isSearching={isSearchFetching}
            showFilters={showFilters}
            onToggleFilters={() => setShowFilters(!showFilters)}
            activeFilterCount={activeFilterCount}
          />

          <FilterSection
            showFilters={showFilters}
            selectedAngkatan={selectedAngkatan}
            selectedFakultas={selectedFakultas}
            selectedJenjang={selectedJenjang}
            angkatanList={angkatanList}
            fakultasList={fakultasList}
            jenjangOptions={jenjangOptions}
            onToggleFilter={toggleFilter}
            onClearFilters={handleClearFilters}
            activeFilterCount={activeFilterCount}
            onCloseFilters={() => setShowFilters(false)}
          />
        </div>

        {!hasActiveSearch ? (
          <div className="flex-grow flex items-center justify-center">
            <EmptyStateSection
              searchQuery={searchQuery}
              activeFilterCount={activeFilterCount}
            />
          </div>
        ) : isSearchLoading ? (
          <div className="flex-grow bg-gray-50">
            <PublicSearchSkeleton rows={6} />
          </div>
        ) : isSearchError ? (
          <div className="flex-grow flex items-center justify-center py-8">
            <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg max-w-2xl mx-4">
              <p className="font-medium">Pencarian gagal</p>
              <p className="text-sm mt-1">
                {searchErrorObj?.message ||
                  "Terjadi kesalahan saat mencari anggota"}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex-grow bg-gray-50">
            <div className="mx-auto px-4 sm:px-6 py-6 w-full max-w-7xl">
              <ResultsSection
                filteredMembers={filteredMembers}
                totalMatches={totalMatches}
                searchQuery={committedQuery}
                activeFilterCount={activeFilterCount}
                onClearSearch={handleClearSearch}
                onClearFilters={handleClearFilters}
                isSearching={isSearchFetching}
              />
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default DatabaseAnggota;
