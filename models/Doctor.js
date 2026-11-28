const mongoose = require('mongoose');

const DoctorSchema = new mongoose.Schema({
  fname: { type: String, required: [true, 'First name is required'], trim: true },
  lname: { type: String, required: [true, 'Last name is required'], trim: true },
  specialty: { type: String, required: [true, 'Specialty is required'], trim: true },
  yearsOfExperience: {
    type: Number,
    required: [true, 'Years of experience is required'],
    min: [0, 'Years of experience cannot be negative'],
  },
  supervisor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', default: null },
  patients: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Patient' }],
});

module.exports = mongoose.model('Doctor', DoctorSchema);
