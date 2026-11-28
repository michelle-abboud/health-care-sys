const mongoose = require('mongoose');

const PatientSchema = new mongoose.Schema({
  fname: { type: String, required: [true, 'First name is required'], trim: true },
  lname: { type: String, required: [true, 'Last name is required'], trim: true },
  age: {
    type: Number,
    required: [true, 'Age is required'],
    min: [0, 'Age must be a positive number'],
    max: [130, 'Age is not realistic'],
  },
  gender: { type: String, required: [true, 'Gender is required'], trim: true },
  medicalHistory: { type: String, trim: true, default: '' },
  doctors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' }],
});

module.exports = mongoose.model('Patient', PatientSchema);
