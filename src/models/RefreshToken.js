const mongoose = require('mongoose');

const refreshTokenSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tokenHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    revoked: { type: Boolean, default: false },
    replacedByToken: { type: mongoose.Schema.Types.ObjectId, ref: 'RefreshToken', default: null },
    createdByIp: { type: String },
    revokedAt: { type: Date },
    revokedByIp: { type: String },
    reasonRevoked: { type: String }
  },
  { timestamps: true }
);

refreshTokenSchema.virtual('isExpired').get(function () {
  return Date.now() >= this.expiresAt;
});
refreshTokenSchema.virtual('isActive').get(function () {
  return !this.revoked && !this.isExpired;
});

refreshTokenSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_, ret) => {
    delete ret.tokenHash;
  }
});

module.exports = mongoose.model('RefreshToken', refreshTokenSchema);
