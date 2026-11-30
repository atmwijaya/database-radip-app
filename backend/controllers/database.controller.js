import Member from "../models/database.model.js";
import { sanitizeSpreadsheetText } from "../middleware/sanitizeInput.js";
import { logAdminAction } from "../utils/auditLogger.js";

const VALID_JENJANG = ["muda", "madya", "bhakti"];
const MAX_IMPORT_ROWS = 500;

function pickMemberFields(body = {}, isPartial = false) {
  const clean = {};

  if (!isPartial || body.nama !== undefined) {
    clean.nama = sanitizeSpreadsheetText(body.nama);
  }
  if (!isPartial || body.noInduk !== undefined) {
    clean.noInduk = sanitizeSpreadsheetText(body.noInduk, "-");
  }
  if (!isPartial || body.nim !== undefined) {
    clean.nim = String(body.nim || "").trim();
  }
  if (!isPartial || body.fakultas !== undefined) {
    clean.fakultas = sanitizeSpreadsheetText(body.fakultas);
  }
  if (!isPartial || body.jurusan !== undefined) {
    clean.jurusan = sanitizeSpreadsheetText(body.jurusan);
  }
  if (!isPartial || body.angkatan !== undefined) {
    clean.angkatan = Number(body.angkatan);
  }
  if (!isPartial || body.jenjang !== undefined) {
    clean.jenjang = body.jenjang || "muda";
  }
  if (!isPartial || body.tanggalDilantik !== undefined) {
    clean.tanggalDilantik = body.tanggalDilantik
      ? new Date(body.tanggalDilantik)
      : new Date();
  }
  if (!isPartial || body.ttl !== undefined) {
    clean.ttl = sanitizeSpreadsheetText(body.ttl);
  }
  if (!isPartial || body.pandega !== undefined) {
    clean.pandega = sanitizeSpreadsheetText(body.pandega, "-");
  }
  if (typeof body.isPurnacisya === "boolean") {
    clean.isPurnacisya = body.isPurnacisya;
  } else if (!isPartial) {
    clean.isPurnacisya = false;
  }
  if (typeof body.isPurnaPandega === "boolean") {
    clean.isPurnaPandega = body.isPurnaPandega;
  } else if (!isPartial) {
    clean.isPurnaPandega = false;
  }

  return clean;
}

// Get all members (Admin only — lean() memangkas overhead serialisasi dokumen Mongoose)
export async function getDatabase(_req, res, next) {
  try {
    const members = await Member.find().sort({ createdAt: -1 }).lean();
    res.set("Cache-Control", "private, no-store");
    res.status(200).json(members);
  } catch (err) {
    next(err);
  }
}

// Get single member by ID (Admin only)
export async function getMemberById(req, res, next) {
  try {
    const { id } = req.params;

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: "ID anggota tidak valid" });
    }

    const member = await Member.findById(id).lean();

    if (!member) {
      return res.status(404).json({ message: "Anggota tidak ditemukan" });
    }

    res.set("Cache-Control", "private, no-store");
    res.status(200).json(member);
  } catch (err) {
    next(err);
  }
}

// Create new member (Admin only)
export async function createMember(req, res, next) {
  try {
    const cleanData = pickMemberFields(req.body, false);

    const existingMember = await Member.findOne({ nim: cleanData.nim });
    if (existingMember) {
      return res.status(400).json({ message: "NIM sudah terdaftar" });
    }

    const newMember = new Member(cleanData);
    const savedMember = await newMember.save();

    await logAdminAction(req, {
      action: "CREATE_MEMBER",
      targetMemberId: savedMember._id,
      summary: `Menambahkan anggota baru: ${savedMember.nama} (${savedMember.nim})`,
      metadata: { nim: savedMember.nim, angkatan: savedMember.angkatan },
    });

    res.status(201).json(savedMember);
  } catch (err) {
    next(err);
  }
}

// Import multiple members (Admin only)
export async function importMembers(req, res, next) {
  try {
    const { data } = req.body || {};

    if (!data || !Array.isArray(data)) {
      return res.status(400).json({ message: "Data tidak valid" });
    }

    if (data.length > MAX_IMPORT_ROWS) {
      return res.status(400).json({
        message: `Maksimal ${MAX_IMPORT_ROWS} baris data per proses import`,
      });
    }

    const results = {
      success: 0,
      duplicates: 0,
      errors: [],
    };

    const existingNIMs = new Set();
    const existingMembers = await Member.find({}, "nim").lean();
    existingMembers.forEach((member) => existingNIMs.add(member.nim));

    const importNIMs = new Set();
    const duplicateInImport = new Set();

    for (const memberData of data) {
      try {
        if (!memberData || typeof memberData !== "object") {
          results.errors.push({
            nim: "-",
            nama: "Tidak diketahui",
            error: "Format baris data tidak valid",
          });
          continue;
        }

        const nim = memberData.nim ? String(memberData.nim).trim() : "";
        const nama = sanitizeSpreadsheetText(memberData.nama);

        if (!nim || !/^\d{13,14}$/.test(nim)) {
          results.errors.push({
            nim: nim || "-",
            nama: nama || "Tidak diketahui",
            error: "NIM harus 13 atau 14 digit angka",
          });
          continue;
        }

        if (!nama) {
          results.errors.push({
            nim,
            nama: "Tidak diketahui",
            error: "Nama lengkap wajib diisi",
          });
          continue;
        }

        if (memberData.jenjang && !VALID_JENJANG.includes(memberData.jenjang)) {
          results.errors.push({
            nim,
            nama,
            error: "Jenjang harus: muda, madya, atau bhakti",
          });
          continue;
        }

        if (!memberData.tanggalDilantik) {
          results.errors.push({
            nim,
            nama,
            error: "Tanggal dilantik harus diisi",
          });
          continue;
        }

        const tanggalDilantik = new Date(memberData.tanggalDilantik);
        if (Number.isNaN(tanggalDilantik.getTime())) {
          results.errors.push({
            nim,
            nama,
            error: "Format tanggal dilantik tidak valid",
          });
          continue;
        }

        const angkatanNum = Number(memberData.angkatan);
        if (
          Number.isNaN(angkatanNum) ||
          angkatanNum < 1950 ||
          angkatanNum > 2100
        ) {
          results.errors.push({
            nim,
            nama,
            error: "Angkatan harus berupa tahun 4 digit yang valid",
          });
          continue;
        }

        if (importNIMs.has(nim)) {
          duplicateInImport.add(nim);
          results.duplicates++;
          results.errors.push({
            nim,
            nama,
            error: "Duplikat dalam file import",
          });
          continue;
        }
        importNIMs.add(nim);

        if (existingNIMs.has(nim)) {
          results.duplicates++;
          results.errors.push({
            nim,
            nama,
            error: "NIM sudah terdaftar di database",
          });
          continue;
        }

        const cleanRow = pickMemberFields(
          {
            ...memberData,
            nim,
            nama,
            angkatan: angkatanNum,
            tanggalDilantik: tanggalDilantik.toISOString(),
          },
          false
        );

        const member = new Member(cleanRow);
        await member.save();
        results.success++;
        existingNIMs.add(nim);
      } catch (err) {
        results.errors.push({
          nim: memberData?.nim ? String(memberData.nim) : "Tidak diketahui",
          nama: memberData?.nama
            ? String(memberData.nama)
            : "Tidak diketahui",
          error:
            err.code === 11000
              ? "NIM sudah terdaftar"
              : "Data baris tidak memenuhi skema validasi",
        });
      }
    }

    await logAdminAction(req, {
      action: "IMPORT_MEMBERS",
      summary: `Import data anggota selesai (Berhasil: ${results.success}, Gagal: ${results.errors.length})`,
      metadata: {
        attempted: data.length,
        success: results.success,
        duplicates: results.duplicates,
        failed: results.errors.length,
      },
    });

    const response = {
      message: `Import selesai. Berhasil: ${results.success}, Gagal: ${results.errors.length}`,
      details: results,
    };

    if (duplicateInImport.size > 0) {
      response.duplicatesInImport = Array.from(duplicateInImport);
    }

    res.status(200).json(response);
  } catch (err) {
    next(err);
  }
}

// Update member (Admin only)
export async function updateMember(req, res, next) {
  try {
    const { id } = req.params;

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: "ID anggota tidak valid" });
    }

    const existingMember = await Member.findById(id);
    if (!existingMember) {
      return res.status(404).json({ message: "Anggota tidak ditemukan" });
    }

    const cleanUpdate = pickMemberFields(req.body, true);

    if (cleanUpdate.nim && cleanUpdate.nim !== existingMember.nim) {
      const memberWithSameNIM = await Member.findOne({ nim: cleanUpdate.nim });
      if (memberWithSameNIM) {
        return res.status(400).json({ message: "NIM sudah terdaftar" });
      }
    }

    if (cleanUpdate.jenjang && !VALID_JENJANG.includes(cleanUpdate.jenjang)) {
      return res
        .status(400)
        .json({ message: "Jenjang harus: muda, madya, atau bhakti" });
    }

    if (
      cleanUpdate.tanggalDilantik &&
      Number.isNaN(cleanUpdate.tanggalDilantik.getTime())
    ) {
      return res
        .status(400)
        .json({ message: "Format tanggal dilantik tidak valid" });
    }

    const updatedMember = await Member.findByIdAndUpdate(
      id,
      { $set: { ...cleanUpdate, updatedAt: Date.now() } },
      {
        new: true,
        runValidators: true,
      }
    );

    await logAdminAction(req, {
      action: "UPDATE_MEMBER",
      targetMemberId: updatedMember._id,
      summary: `Memperbarui data anggota: ${updatedMember.nama} (${updatedMember.nim})`,
      metadata: { updatedFields: Object.keys(cleanUpdate) },
    });

    res.status(200).json(updatedMember);
  } catch (err) {
    next(err);
  }
}

// Delete member (Admin only)
export async function deleteMember(req, res, next) {
  try {
    const { id } = req.params;

    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: "ID anggota tidak valid" });
    }

    const deletedMember = await Member.findByIdAndDelete(id);
    if (!deletedMember) {
      return res.status(404).json({ message: "Anggota tidak ditemukan" });
    }

    await logAdminAction(req, {
      action: "DELETE_MEMBER",
      targetMemberId: deletedMember._id,
      summary: `Menghapus anggota: ${deletedMember.nama} (${deletedMember.nim})`,
      metadata: { nim: deletedMember.nim, nama: deletedMember.nama },
    });

    res.status(200).json({ message: "Anggota berhasil dihapus" });
  } catch (err) {
    next(err);
  }
}
