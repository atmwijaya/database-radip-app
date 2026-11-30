const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function cleanObject(value) {
  if (Array.isArray(value)) {
    return value.map(cleanObject);
  }

  if (value !== null && typeof value === "object" && !(value instanceof Date)) {
    const cleaned = {};
    for (const [key, val] of Object.entries(value)) {
      if (
        FORBIDDEN_KEYS.has(key) ||
        key.startsWith("$") ||
        key.includes(".")
      ) {
        continue;
      }
      cleaned[key] = cleanObject(val);
    }
    return cleaned;
  }

  return value;
}

// Sanitasi karakter awalan formula berbahaya untuk mencegah CSV/Excel Formula Injection
export function sanitizeSpreadsheetText(val, fallback = "") {
  if (val === undefined || val === null) return fallback;
  const trimmed = String(val).trim();
  if (!trimmed) return fallback;
  if (trimmed === "-") return "-";
  return trimmed.replace(/^[=+@\t\r]+/, "").replace(/^-(?!$)/, "").trim();
}

export function sanitizeInput(req, _res, next) {
  if (req.body && typeof req.body === "object") {
    req.body = cleanObject(req.body);
  }
  if (req.params && typeof req.params === "object") {
    for (const key of Object.keys(req.params)) {
      if (
        FORBIDDEN_KEYS.has(key) ||
        key.startsWith("$") ||
        key.includes(".")
      ) {
        delete req.params[key];
      }
    }
  }
  next();
}
