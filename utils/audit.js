const mongoose = require('mongoose');

const AuditLogSchema = new mongoose.Schema({
  entity: { type: String, required: true },
  entityId: { type: mongoose.Schema.Types.ObjectId },
  action: { type: String, required: true },
  details: { type: mongoose.Schema.Types.Mixed },
  at: { type: Date, default: Date.now },
});

const AuditLog = mongoose.models.AuditLog || mongoose.model('AuditLog', AuditLogSchema);

async function logAudit(entity, entityId, action, details) {
  try {
    await AuditLog.create({ entity, entityId, action, details });
  } catch (err) {
    console.error('Audit log failed:', err.message);
  }
}

module.exports = { logAudit, AuditLog };
