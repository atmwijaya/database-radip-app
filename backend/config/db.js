import mongoose from "mongoose";

mongoose.set("strictQuery", true);

let cachedPromise = globalThis.__radipMongoPromise || null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!cachedPromise) {
    cachedPromise = mongoose
      .connect(process.env.MONGODB_URI, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
      })
      .then((conn) => {
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        return conn;
      })
      .catch((error) => {
        cachedPromise = null;
        globalThis.__radipMongoPromise = null;
        console.error("MongoDB Connection Error:", error.message);
        throw error;
      });

    globalThis.__radipMongoPromise = cachedPromise;
  }

  return cachedPromise;
};

export default connectDB;
