const mongoose = require('mongoose');

const PharmacySchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Pharmacy name is required'], trim: true },
  address: { type: String, required: [true, 'Address is required'], trim: true },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid pharmacy email'],
  },
  phone: { type: String, required: [true, 'Phone is required'], trim: true },
  drugs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Drug' }],
});

module.exports = mongoose.model('Pharmacy', PharmacySchema);
