exports.crudFactory = (Model) => ({
  create: async (req, res) => {
    const item = await Model.create(req.body);
    res.status(201).json({ success: true, data: item });
  },
  getAll: async (req, res) => {
    const list = await Model.find();
    res.json({ success: true, data: list });
  },
  getOne: async (req, res) => {
    const item = await Model.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: item });
  },
  update: async (req, res) => {
    const updated = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: updated });
  },
  remove: async (req, res) => {
    await Model.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Deleted' });
  }
});


// const Product = require('../models/Product');
// const { crudFactory } = require('../utils/crudFactory');
// module.exports = crudFactory(Product);