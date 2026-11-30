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

// GET /api/public/stats — Hanya mengembalikan angka agregat tanpa data individu
export async function getPublicStats(req, res, next) {
  try {
    const members = await Member.find({ isPurnaPandega: { $ne: true } })
      .select("angkatan jenjang createdAt updatedAt -_id")
      .lean();

    const angkatanMap = new Map();
    const angkatanDetailsMap = new Map();
    const totalJenjang = { muda: 0, madya: 0, bhakti: 0 };
    let latestDate = null;

    for (const member of members) {
      const year = member.angkatan;
      const jenjang = VALID_JENJANG.includes(member.jenjang)
        ? member.jenjang
        : "muda";

      totalJenjang[jenjang] += 1;

      if (year) {
        angkatanMap.set(year, (angkatanMap.get(year) || 0) + 1);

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
        detail[jenjang] += 1;
        detail.total = detail.muda + detail.madya + detail.bhakti;
      }

      const rawDate = member.createdAt || member.updatedAt;
      if (rawDate) {
        const parsed = new Date(rawDate);
        if (!Number.isNaN(parsed.getTime()) && (!latestDate || parsed > latestDate)) {
          latestDate = parsed;
        }
      }
    }

    const angkatanData = Array.from(angkatanMap, ([year, count]) => ({
      year: String(year),
      count,
    })).sort((a, b) => Number(b.year) - Number(a.year));

    const detailedAngkatanData = Array.from(angkatanDetailsMap.values())
      .sort((a, b) => Number(b.year) - Number(a.year))
      .slice(0, 8);

    res.status(200).json({
      totalAnggota: members.length,
      totalJenjang,
      angkatanData,
      detailedAngkatanData,
      lastAddedDate: latestDate ? latestDate.toISOString() : null,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/public/filters — Daftar opsi filter publik tanpa mengekspos data anggota
export async function getPublicFilters(req, res, next) {
  try {
    const [angkatanRaw, fakultasRaw, jenjangRaw] = await Promise.all([
      Member.distinct("angkatan"),
      Member.distinct("fakultas"),
      Member.distinct("jenjang"),
    ]);

    const angkatanList = angkatanRaw
      .filter((v) => typeof v === "number" && !Number.isNaN(v))
      .sort((a, b) => b - a);

    const fakultasList = fakultasRaw
      .filter((v) => typeof v === "string" && v.trim().length > 0)
      .sort((a, b) => a.localeCompare(b));

    const jenjangList = VALID_JENJANG.filter((j) => jenjangRaw.includes(j));

    res.status(200).json({
      angkatanList,
      fakultasList,
      jenjangList,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/public/members/suggestions?q=... — Autocomplete maksimal 5 hasil dengan NIM disamarkan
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

    return res.status(200).json(suggestions);
  } catch (err) {
    next(err);
  }
}

// GET /api/public/members/search — Pencarian publik dengan NIM disamarkan & tanpa TTL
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

    return res.status(200).json({
      id: member._id,
      nim: member.nim || "-",
    });
  } catch (err) {
    next(err);
  }
}
