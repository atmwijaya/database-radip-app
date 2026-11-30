import mongoose from "mongoose";

const memberSchema = new mongoose.Schema({
  nama: {
    type: String,
    required: true,
  },
  noInduk: {
    type: String,
    default: "-",
  },
  nim: {
    type: String,
    required: true,
    unique: true,
    length: 14,
  },
  fakultas: {
    type: String,
    required: true,
  },
  jurusan: {
    type: String,
    required: true,
  },
  angkatan: {
    type: Number,
    required: true,
  },
  jenjang: {
    type: String,
    enum: ["muda", "madya", "bhakti"],
    default: "muda",
    required: true,
  },
  tanggalDilantik: {
    type: Date,
    required: true,
    default: Date.now,
  },
  ttl: {
    type: String,
    required: true,
  },
  pandega: {
    type: String,
    default: "-",
  },
  isPurnacisya: {
    type: Boolean,
    default: false,
  },
  isPurnaPandega: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Indeks komposit untuk mempercepat agregasi statistik, pencarian publik, dan daftar admin
memberSchema.index({ createdAt: -1 });
memberSchema.index({ nama: 1 });
memberSchema.index({ isPurnaPandega: 1, angkatan: -1, jenjang: 1 });
memberSchema.index({ jenjang: 1, angkatan: -1, fakultas: 1 });

memberSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

const Member = mongoose.model("Member", memberSchema);

export default Member;
