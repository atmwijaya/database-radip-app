export const validateJWTConfig = () => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in environment variables");
  }

  if (process.env.JWT_SECRET.length < 32) {
    console.warn(
      "[SECURITY WARNING] JWT_SECRET sebaiknya minimal 32 karakter acak kriptografis. Segera rotasi di produksi."
    );
  }
};
