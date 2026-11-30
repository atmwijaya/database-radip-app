import { body, param, validationResult } from "express-validator";

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

export const validateCreateActivity = [
  body("title")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Judul kegiatan wajib diisi")
    .isLength({ max: 200 })
    .withMessage("Judul kegiatan maksimal 200 karakter"),
  body("description")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Deskripsi kegiatan wajib diisi")
    .isLength({ max: 2000 })
    .withMessage("Deskripsi maksimal 2000 karakter"),
  body("date")
    .notEmpty()
    .withMessage("Tanggal kegiatan wajib diisi")
    .isISO8601()
    .withMessage("Format tanggal kegiatan tidak valid"),
  body("location")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Lokasi kegiatan wajib diisi")
    .isLength({ max: 300 })
    .withMessage("Lokasi maksimal 300 karakter"),
  handleValidationErrors,
];

export const validateUpdateActivity = [
  param("id").isMongoId().withMessage("ID kegiatan tidak valid"),
  body("title")
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Judul kegiatan tidak boleh kosong")
    .isLength({ max: 200 }),
  body("description")
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Deskripsi kegiatan tidak boleh kosong")
    .isLength({ max: 2000 }),
  body("date")
    .optional()
    .isISO8601()
    .withMessage("Format tanggal kegiatan tidak valid"),
  body("location")
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Lokasi kegiatan tidak boleh kosong")
    .isLength({ max: 300 }),
  handleValidationErrors,
];

export const validateActivityId = [
  param("id").isMongoId().withMessage("ID kegiatan tidak valid"),
  handleValidationErrors,
];

export const validateParticipantParams = [
  param("activityId").isMongoId().withMessage("ID kegiatan tidak valid"),
  param("memberId").isMongoId().withMessage("ID anggota tidak valid"),
  handleValidationErrors,
];
