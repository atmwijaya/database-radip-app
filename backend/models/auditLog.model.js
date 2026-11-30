import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema({
  adminUserId: {
    type: Number,
    required: true,
    index: true,
  },
  adminEmail: {
    type: String,
    required: true,
  },
  action: {
    type: String,
    required: true,
    enum: ["CREATE_MEMBER", "IMPORT_MEMBERS", "UPDATE_MEMBER", "DELETE_MEMBER"],
  },
  targetMemberId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Member",
    default: null,
  },
  summary: {
    type: String,
    required: true,
    maxlength: 500,
  },
  metadata: {
    type: Object,
    default: {},
  },
  ipAddress: {
    type: String,
    default: "-",
  },
  userAgent: {
    type: String,
    default: "-",
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

const AuditLog = mongoose.model("AuditLog", auditLogSchema);

export default AuditLog;
