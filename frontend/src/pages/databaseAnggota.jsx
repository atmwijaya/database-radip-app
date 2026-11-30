import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "../components/navbar";
import Footer from "../components/footer";
import SearchSection from "../components/databaseanggota/searchSection";
import FilterSection from "../components/databaseanggota/filterSection";
import ResultsSection from "../components/databaseanggota/resultSection";
import EmptyStateSection from "../components/databaseanggota/emptyStateSection";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const fetchPublicFilters = async () => {
  const response = await fetch(`${API_BASE_URL}/api/public/filters`);
  if (!response.ok) {
    throw new Error("Gagal mengambil daftar filter");
  }
  return response.json();
};

const DatabaseAnggota = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredMembers, setFilteredMembers] = useState([]);
  const [totalMatches, setTotalMatches] = useState(0);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);

  const [selectedAngkatan, setSelectedAngkatan] = useState([]);
  const [selectedFakultas, setSelectedFakultas] = useState([]);
  const [selectedJenjang, setSelectedJenjang] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  const [shouldSearch, setShouldSearch] = useState(false);

  const {
    data: filterMeta = { angkatanList: [], fakultasList: [], jenjangList: [] },
    isLoading: isFilterLoading,
    isError,
    error,
  } = useQuery({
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
    const jenjangSet = new Set(filterMeta.jenjangList || []);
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

  const isSearchEmpty = useMemo(() => {
    return (
      !searchQuery.trim() &&
      selectedAngkatan.length === 0 &&
      selectedFakultas.length === 0 &&
      selectedJenjang.length === 0
    );
  }, [searchQuery, selectedAngkatan, selectedFakultas, selectedJenjang]);

  const performSearch = useCallback(async () => {
    if (isSearchEmpty) {
      setFilteredMembers([]);
      setTotalMatches(0);
      setHasSearched(false);
      setIsSearching(false);
      setSearchError(null);
      return;
    }

    setHasSearched(true);
    setIsSearching(true);
    setSearchError(null);

    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) {
        params.set("q", searchQuery.trim());
      }
      if (selectedAngkatan.length > 0) {
        params.set("angkatan", selectedAngkatan.join(","));
      }
      if (selectedFakultas.length > 0) {
        params.set("fakultas", selectedFakultas.join(","));
      }
      if (selectedJenjang.length > 0) {
        params.set("jenjang", selectedJenjang.join(","));
      }
      params.set("limit", "50");

      const response = await fetch(
        `${API_BASE_URL}/api/public/members/search?${params.toString()}`
      );
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message || "Gagal mencari data anggota");
      }

      setFilteredMembers(payload.members || []);
      setTotalMatches(payload.total ?? (payload.members?.length || 0));
    } catch (err) {
      setSearchError(err.message || "Terjadi kesalahan saat mencari anggota");
      setFilteredMembers([]);
      setTotalMatches(0);
    } finally {
      setIsSearching(false);
    }
  }, [
    searchQuery,
    selectedAngkatan,
    selectedFakultas,
    selectedJenjang,
    isSearchEmpty,
  ]);

  const handleSearchChange = useCallback(
    (value) => {
      setSearchQuery(value);
      if (!value.trim() && isSearchEmpty) {
        setShouldSearch(true);
      }
    },
    [isSearchEmpty]
  );

  const handleSearchSubmit = useCallback(() => {
    setShouldSearch(true);
  }, []);

  const handleSuggestionSelect = useCallback((suggestion) => {
    setSearchQuery(suggestion.nama);
    setShouldSearch(true);
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearchQuery("");
    setShouldSearch(true);
  }, []);

  const handleClearFilters = useCallback(() => {
    setSelectedAngkatan([]);
    setSelectedFakultas([]);
    setSelectedJenjang([]);

    if (searchQuery || hasSearched) {
      setShouldSearch(true);
    }
  }, [searchQuery, hasSearched]);

  const toggleFilter = useCallback((filterType, value) => {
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
    setShouldSearch(true);
  }, []);

  const activeFilterCount =
    selectedAngkatan.length + selectedFakultas.length + selectedJenjang.length;

  useEffect(() => {
    if (shouldSearch) {
      performSearch();
      setShouldSearch(false);
    }
  }, [shouldSearch, performSearch]);

  useEffect(() => {
    if (isSearchEmpty && hasSearched) {
      setHasSearched(false);
      setFilteredMembers([]);
      setTotalMatches(0);
      setSearchError(null);
    }
  }, [isSearchEmpty, hasSearched]);

  const showEmptyState =
    !hasSearched && !isSearching && !searchQuery && activeFilterCount === 0;
  const showResults = hasSearched && !isSearching && !searchError;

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
            isSearching={isSearching}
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

        {isSearching ? (
          <div className="flex-grow flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-600">Mencari data anggota...</p>
            </div>
          </div>
        ) : searchError ? (
          <div className="flex-grow flex items-center justify-center py-8">
            <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg max-w-2xl mx-4">
              <p className="font-medium">Pencarian gagal</p>
              <p className="text-sm mt-1">{searchError}</p>
            </div>
          </div>
        ) : showResults ? (
          <div className="flex-grow bg-gray-50">
            <div className="mx-auto px-4 sm:px-6 py-6 w-full max-w-7xl">
              <ResultsSection
                filteredMembers={filteredMembers}
                totalMatches={totalMatches}
                searchQuery={searchQuery}
                activeFilterCount={activeFilterCount}
                onClearSearch={handleClearSearch}
                onClearFilters={handleClearFilters}
                isSearching={isSearching}
              />
            </div>
          </div>
        ) : isFilterLoading ? (
          <div className="flex-grow flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-600">Memuat halaman pencarian...</p>
            </div>
          </div>
        ) : isError ? (
          <div className="flex-grow flex items-center justify-center">
            <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg max-w-2xl mx-4">
              <div className="flex items-center">
                <span className="text-lg mr-2">❌</span>
                <div>
                  <p className="font-medium">Gagal menghubungkan ke server</p>
                  <p className="text-sm mt-1">
                    {error?.message ||
                      "Terjadi kesalahan saat menyiapkan filter pencarian"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : showEmptyState ? (
          <div className="flex-grow flex items-center justify-center">
            <EmptyStateSection
              searchQuery={searchQuery}
              activeFilterCount={activeFilterCount}
            />
          </div>
        ) : null}
      </main>

      <Footer />
    </div>
  );
};

export default DatabaseAnggota;
