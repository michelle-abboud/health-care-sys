const mongoose = require('mongoose');

const EMAIL_RE = /^\S+@\S+\.\S+$/;

const CompanySchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Company name is required'], trim: true },
  address: { type: String, required: [true, 'Address is required'], trim: true },
  emails: {
    type: [{ type: String, trim: true, lowercase: true, match: [EMAIL_RE, 'Invalid company email'] }],
    validate: [(v) => v.length > 0, 'At least one email is required'],
  },
  phones: {
    type: [{ type: String, trim: true }],
    validate: [(v) => v.length > 0, 'At least one phone is required'],
  },
});

module.exports = mongoose.model('Company', CompanySchema);
