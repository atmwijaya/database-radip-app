export function errorHandler(err, _req, res, _next) {
  console.error("[ErrorHandler]", err.message);

  if (err.type === "entity.too.large") {
    return res.status(413).json({
      message: "Ukuran data permintaan melebihi batas maksimum yang diizinkan",
    });
  }

  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      message: "Format JSON pada permintaan tidak valid",
    });
  }

  if (err.name === "ValidationError") {
    const errors = {};
    for (const field in err.errors) {
      errors[field] = err.errors[field].message;
    }
    return res.status(400).json({
      message: "Validasi data gagal",
      errors,
    });
  }

  if (err.code === 11000) {
    const field = err.keyPattern ? Object.keys(err.keyPattern)[0] : "Data";
    return res.status(400).json({
      message: `${field.toUpperCase()} sudah terdaftar di dalam sistem`,
    });
  }

  if (err.statusCode && err.statusCode >= 400 && err.statusCode < 500) {
    return res.status(err.statusCode).json({
      message: err.message,
    });
  }

  return res.status(500).json({
    success: false,
    message: "Terjadi kesalahan internal pada server",
  });
}
