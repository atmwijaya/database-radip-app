import AuditLog from "../models/auditLog.model.js";

export async function logAdminAction(
  req,
  { action, targetMemberId = null, summary, metadata = {} }
) {
  try {
    if (!req?.user) return;

    await AuditLog.create({
      adminUserId: req.user.user_id,
      adminEmail: req.user.email,
      action,
      targetMemberId,
      summary: String(summary || action).slice(0, 500),
      metadata,
      ipAddress: String(req.ip || "-").slice(0, 100),
      userAgent: String(req.get("user-agent") || "-").slice(0, 250),
    });
  } catch (err) {
    console.error("[AuditLogger] Failed to write audit log:", err.message);
  }
}
