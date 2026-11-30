import { body, param, validationResult } from "express-validator";

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const firstMsg = errors.array()[0]?.msg || "Data tidak valid";
    return res.status(400).json({
      message: firstMsg,
      errors: errors.array(),
    });
  }
  next();
};

const databaseValidators = {
  validateCreateMember: [
    body("nama")
      .isString()
      .trim()
      .notEmpty()
      .withMessage("Nama harus diisi")
      .isLength({ max: 150 })
      .withMessage("Nama maksimal 150 karakter"),
    body("nim")
      .notEmpty()
      .withMessage("NIM harus diisi")
      .customSanitizer((val) => String(val).trim())
      .matches(/^\d{13,14}$/)
      .withMessage("NIM harus 13 atau 14 digit angka"),
    body("fakultas")
      .isString()
      .trim()
      .notEmpty()
      .withMessage("Fakultas harus diisi")
      .isLength({ max: 100 }),
    body("jurusan")
      .isString()
      .trim()
      .notEmpty()
      .withMessage("Jurusan harus diisi")
      .isLength({ max: 120 }),
    body("angkatan")
      .notEmpty()
      .withMessage("Angkatan harus diisi")
      .isInt({ min: 1950, max: 2100 })
      .withMessage("Angkatan harus berupa tahun 4 digit yang valid"),
    body("jenjang")
      .optional()
      .isIn(["muda", "madya", "bhakti"])
      .withMessage("Jenjang harus salah satu dari: muda, madya, bhakti"),
    body("tanggalDilantik")
      .optional()
      .isISO8601()
      .withMessage("Format tanggal dilantik tidak valid"),
    body("ttl")
      .isString()
      .trim()
      .notEmpty()
      .withMessage("Tempat dan Tanggal Lahir harus diisi")
      .isLength({ max: 150 }),
    body("noInduk").optional().isString().isLength({ max: 50 }),
    body("pandega").optional().isString().isLength({ max: 150 }),
    body("isPurnacisya").optional().isBoolean(),
    body("isPurnaPandega").optional().isBoolean(),
    handleValidation,
  ],

  validateImportMembers: [
    body("data")
      .isArray({ min: 1, max: 500 })
      .withMessage("Data import harus berupa array antara 1 hingga 500 baris"),
    handleValidation,
  ],

  validateUpdateMember: [
    param("id").isMongoId().withMessage("ID tidak valid"),
    body("nama")
      .optional()
      .isString()
      .trim()
      .notEmpty()
      .withMessage("Nama harus diisi")
      .isLength({ max: 150 }),
    body("nim")
      .optional()
      .customSanitizer((val) => String(val).trim())
      .matches(/^\d{13,14}$/)
      .withMessage("NIM harus 13 atau 14 digit angka"),
    body("fakultas")
      .optional()
      .isString()
      .trim()
      .notEmpty()
      .withMessage("Fakultas harus diisi")
      .isLength({ max: 100 }),
    body("jurusan")
      .optional()
      .isString()
      .trim()
      .notEmpty()
      .withMessage("Jurusan harus diisi")
      .isLength({ max: 120 }),
    body("angkatan")
      .optional()
      .isInt({ min: 1950, max: 2100 })
      .withMessage("Angkatan harus berupa tahun 4 digit yang valid"),
    body("jenjang")
      .optional()
      .isIn(["muda", "madya", "bhakti"])
      .withMessage("Jenjang harus salah satu dari: muda, madya, bhakti"),
    body("tanggalDilantik")
      .optional()
      .isISO8601()
      .withMessage("Format tanggal dilantik tidak valid"),
    body("ttl")
      .optional()
      .isString()
      .trim()
      .notEmpty()
      .withMessage("Tempat Tanggal Lahir harus diisi")
      .isLength({ max: 150 }),
    body("noInduk").optional().isString().isLength({ max: 50 }),
    body("pandega").optional().isString().isLength({ max: 150 }),
    body("isPurnacisya").optional().isBoolean(),
    body("isPurnaPandega").optional().isBoolean(),
    handleValidation,
  ],

  validateMemberId: [
    param("id").isMongoId().withMessage("ID tidak valid"),
    handleValidation,
  ],
};

export default databaseValidators;
