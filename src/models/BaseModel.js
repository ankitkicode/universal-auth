const mongoose = require('mongoose');

function BaseSchema(definition, options = {}) {
  const schema = new mongoose.Schema(
    {
      isDeleted: { type: Boolean, default: false },
      ...definition,
    },
    { timestamps: true, ...options }
  );

  schema.methods.softDelete = function() {
    this.isDeleted = true;
    return this.save();
  };

  return schema;
}
module.exports = BaseSchema;
