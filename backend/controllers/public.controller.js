import Member from "../models/database.model.js";

const VALID_JENJANG = ["muda", "madya", "bhakti"];

function escapeRegex(str = "") {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function maskNim(nim = "") {
  const clean = String(nim || "").trim();
  if (!clean || clean === "-") return "-";
  if (clean.length <= 8) {
    return `${clean.slice(0, 2)}****${clean.slice(-2)}`;
  }
  const hiddenLen = Math.max(4, clean.length - 10);
  return `${clean.slice(0, 6)}${"*".repeat(hiddenLen)}${clean.slice(-4)}`;
}

// GET /api/public/stats — Agregasi satu tahap langsung di engine MongoDB + Edge Caching
export async function getPublicStats(_req, res, next) {
  try {
    const [aggResult] = await Member.aggregate([
      { $match: { isPurnaPandega: { $ne: true } } },
      {
        $facet: {
          byYearAndJenjang: [
            {
              $group: {
                _id: {
                  year: "$angkatan",
                  jenjang: { $ifNull: ["$jenjang", "muda"] },
                },
                count: { $sum: 1 },
              },
            },
          ],
          meta: [
            {
              $group: {
                _id: null,
                totalAnggota: { $sum: 1 },
                latestCreated: { $max: "$createdAt" },
                latestUpdated: { $max: "$updatedAt" },
              },
            },
          ],
        },
      },
    ]);

    const buckets = aggResult?.byYearAndJenjang || [];
    const meta = aggResult?.meta?.[0] || {
      totalAnggota: 0,
      latestCreated: null,
      latestUpdated: null,
    };

    const angkatanMap = new Map();
    const angkatanDetailsMap = new Map();
    const totalJenjang = { muda: 0, madya: 0, bhakti: 0 };

    for (const item of buckets) {
      const year = item._id?.year;
      const rawJenjang = item._id?.jenjang;
      const jenjang = VALID_JENJANG.includes(rawJenjang) ? rawJenjang : "muda";
      const count = item.count || 0;

      totalJenjang[jenjang] += count;

      if (year !== null && year !== undefined) {
        angkatanMap.set(year, (angkatanMap.get(year) || 0) + count);

        if (!angkatanDetailsMap.has(year)) {
          angkatanDetailsMap.set(year, {
            year: String(year),
            muda: 0,
            madya: 0,
            bhakti: 0,
            total: 0,
          });
        }

        const detail = angkatanDetailsMap.get(year);
        detail[jenjang] += count;
        detail.total = detail.muda + detail.madya + detail.bhakti;
      }
    }

    const angkatanData = Array.from(angkatanMap, ([year, count]) => ({
      year: String(year),
      count,
    })).sort((a, b) => Number(b.year) - Number(a.year));

    const detailedAngkatanData = Array.from(angkatanDetailsMap.values())
      .sort((a, b) => Number(b.year) - Number(a.year))
      .slice(0, 8);

    const latestDate =
      meta.latestCreated && meta.latestUpdated
        ? meta.latestCreated > meta.latestUpdated
          ? meta.latestCreated
          : meta.latestUpdated
        : meta.latestCreated || meta.latestUpdated || null;

    res.set(
      "Cache-Control",
      "public, max-age=30, s-maxage=60, stale-while-revalidate=300"
    );
    res.status(200).json({
      totalAnggota: meta.totalAnggota || 0,
      totalJenjang,
      angkatanData,
      detailedAngkatanData,
      lastAddedDate: latestDate ? new Date(latestDate).toISOString() : null,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/public/filters — Satu kali round-trip agregasi ke MongoDB + Edge Caching
export async function getPublicFilters(_req, res, next) {
  try {
    const [grouped] = await Member.aggregate([
      {
        $group: {
          _id: null,
          angkatanRaw: { $addToSet: "$angkatan" },
          fakultasRaw: { $addToSet: "$fakultas" },
          jenjangRaw: { $addToSet: "$jenjang" },
        },
      },
    ]);

    const angkatanList = (grouped?.angkatanRaw || [])
      .filter((v) => typeof v === "number" && !Number.isNaN(v))
      .sort((a, b) => b - a);

    const fakultasList = (grouped?.fakultasRaw || [])
      .filter((v) => typeof v === "string" && v.trim().length > 0)
      .sort((a, b) => a.localeCompare(b));

    const jenjangSet = new Set(grouped?.jenjangRaw || []);
    const jenjangList = VALID_JENJANG.filter((j) => jenjangSet.has(j));

    res.set(
      "Cache-Control",
      "public, max-age=60, s-maxage=120, stale-while-revalidate=600"
    );
    res.status(200).json({
      angkatanList,
      fakultasList,
      jenjangList,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/public/members/suggestions?q=... — Autocomplete maksimal 5 hasil
export async function getPublicSuggestions(req, res, next) {
  try {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    if (q.length < 2 || q.length > 100) {
      return res.status(200).json([]);
    }

    const safeRegex = new RegExp(escapeRegex(q), "i");
    const orConditions = [
      { nama: safeRegex },
      { nim: safeRegex },
      { fakultas: safeRegex },
      { jurusan: safeRegex },
      { noInduk: safeRegex },
    ];

    if (/^\d{1,4}$/.test(q)) {
      orConditions.push({ angkatan: Number(q) });
    }

    const matched = await Member.find({ $or: orConditions })
      .sort({ nama: 1 })
      .limit(5)
      .select("_id nama nim angkatan")
      .lean();

    const suggestions = matched.map((m) => ({
      id: m._id,
      nama: m.nama,
      maskedNim: maskNim(m.nim),
      angkatan: m.angkatan,
    }));

    res.set(
      "Cache-Control",
      "public, max-age=15, s-maxage=30, stale-while-revalidate=60"
    );
    return res.status(200).json(suggestions);
  } catch (err) {
    next(err);
  }
}

// GET /api/public/members/search — Pencarian publik cepat dengan proyeksi lean
export async function searchPublicMembers(req, res, next) {
  try {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const angkatanParam =
      typeof req.query.angkatan === "string" ? req.query.angkatan.trim() : "";
    const fakultasParam =
      typeof req.query.fakultas === "string" ? req.query.fakultas.trim() : "";
    const jenjangParam =
      typeof req.query.jenjang === "string" ? req.query.jenjang.trim() : "";

    if (q.length > 100) {
      return res
        .status(400)
        .json({ message: "Kata kunci pencarian terlalu panjang" });
    }

    const angkatanValues = angkatanParam
      ? angkatanParam
          .split(",")
          .map((v) => Number.parseInt(v.trim(), 10))
          .filter((v) => !Number.isNaN(v))
      : [];

    const fakultasValues = fakultasParam
      ? fakultasParam
          .split(",")
          .map((v) => v.trim())
          .filter((v) => v.length > 0 && v.length <= 100)
      : [];

    const jenjangValues = jenjangParam
      ? jenjangParam
          .split(",")
          .map((v) => v.trim().toLowerCase())
          .filter((v) => VALID_JENJANG.includes(v))
      : [];

    const hasFilters =
      angkatanValues.length > 0 ||
      fakultasValues.length > 0 ||
      jenjangValues.length > 0;

    if (!q && !hasFilters) {
      return res.status(400).json({
        message: "Masukkan kata kunci pencarian atau pilih minimal satu filter",
      });
    }

    const query = {};

    if (q) {
      const safeRegex = new RegExp(escapeRegex(q), "i");
      const orConditions = [
        { nama: safeRegex },
        { noInduk: safeRegex },
        { nim: safeRegex },
        { fakultas: safeRegex },
        { jurusan: safeRegex },
        { pandega: safeRegex },
      ];
      if (/^\d{1,4}$/.test(q)) {
        orConditions.push({ angkatan: Number(q) });
      }
      query.$or = orConditions;
    }

    if (angkatanValues.length > 0) {
      query.angkatan = { $in: angkatanValues };
    }
    if (fakultasValues.length > 0) {
      query.fakultas = { $in: fakultasValues };
    }
    if (jenjangValues.length > 0) {
      query.jenjang = { $in: jenjangValues };
    }

    const limitRaw = Number.parseInt(req.query.limit, 10);
    const limit =
      !Number.isNaN(limitRaw) && limitRaw > 0 ? Math.min(limitRaw, 50) : 50;

    const [members, total] = await Promise.all([
      Member.find(query)
        .sort({ nama: 1 })
        .limit(limit)
        .select(
          "_id nama noInduk nim fakultas jurusan angkatan jenjang tanggalDilantik pandega isPurnacisya isPurnaPandega"
        )
        .lean(),
      Member.countDocuments(query),
    ]);

    const safeMembers = members.map(({ nim, ...rest }) => ({
      ...rest,
      maskedNim: maskNim(nim),
    }));

    res.set(
      "Cache-Control",
      "public, max-age=15, s-maxage=30, stale-while-revalidate=60"
    );
    return res.status(200).json({
      members: safeMembers,
      total,
      limit,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/public/members/:id/nim — Click-to-reveal 1 NIM dengan rate limit ketat
export async function revealMemberNim(req, res, next) {
  try {
    const { id } = req.params;
    if (!id || !/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({ message: "ID anggota tidak valid" });
    }

    const member = await Member.findById(id).select("_id nim").lean();
    if (!member) {
      return res.status(404).json({ message: "Anggota tidak ditemukan" });
    }

    res.set("Cache-Control", "private, no-store");
    return res.status(200).json({
      id: member._id,
      nim: member.nim || "-",
    });
  } catch (err) {
    next(err);
  }
}
