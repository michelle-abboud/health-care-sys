const mongoose = require('mongoose');

const DrugSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Drug name is required'], trim: true },
  description: { type: String, required: [true, 'Description is required'], trim: true },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative'],
  },
  company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', default: null },
  pharmacies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Pharmacy' }],
});

module.exports = mongoose.model('Drug', DrugSchema);
