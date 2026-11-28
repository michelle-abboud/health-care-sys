
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/database');
const Company = require('../models/Company');
const Drug = require('../models/Drug');
const Pharmacy = require('../models/Pharmacy');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const User = require('../models/User');

const DEMO_PASSWORD = 'Demo@1234';

async function seed() {
  await connectDB();

  if (await Company.countDocuments()) {
    console.log('The database already has data - nothing was added.');
    return;
  }

  const [cedar, levant, nile] = await Company.create([
    { name: 'Cedar Pharma', address: 'Industrial Zone, Beirut', emails: ['info@cedarpharma.example'], phones: ['+961 1 555 010'] },
    { name: 'Levant BioCare', address: 'Dbayeh Highway, Metn', emails: ['contact@levantbiocare.example', 'sales@levantbiocare.example'], phones: ['+961 4 555 020'] },
    { name: 'Nile Therapeutics', address: 'Smart Village, Giza', emails: ['hello@niletx.example'], phones: ['+20 2 555 0303'] },
  ]);

  const drugs = await Drug.create([
    { name: 'Paracetamol 500 mg', description: 'Relieves mild to moderate pain and reduces fever.', price: 2.5, company: cedar._id },
    { name: 'Amoxicillin 250 mg', description: 'Antibiotic for bacterial infections. Prescription only.', price: 7.9, company: levant._id },
    { name: 'Ibuprofen 400 mg', description: 'Anti-inflammatory for pain, swelling and fever.', price: 4.2, company: cedar._id },
    { name: 'Omeprazole 20 mg', description: 'Reduces stomach acid. Take before meals.', price: 6.1, company: nile._id },
    { name: 'Cetirizine 10 mg', description: 'Antihistamine for allergies.', price: 3.3, company: levant._id },
    { name: 'Vitamin D3 1000 IU', description: 'Supplement. Deliberately left without a company to show the optional relationship.', price: 5.0, company: null },
  ]);

  const pharmacies = await Pharmacy.create([
    { name: 'Hamra Pharmacy', address: 'Hamra Street, Beirut', email: 'hamra@pharmacy.example', phone: '+961 1 700 100' },
    { name: 'Baabda Care Pharmacy', address: 'Main Road, Baabda', email: 'baabda@pharmacy.example', phone: '+961 5 920 200' },
    { name: 'Jounieh Health Point', address: 'Maameltein, Jounieh', email: 'jounieh@pharmacy.example', phone: '+961 9 640 300' },
  ]);


  const stock = [[0, [0, 1, 2, 3]], [1, [0, 2, 4, 5]], [2, [1, 3, 4]]];
  for (const [p, list] of stock) {
    const ids = list.map((i) => drugs[i]._id);
    await Pharmacy.findByIdAndUpdate(pharmacies[p]._id, { $addToSet: { drugs: { $each: ids } } });
    await Drug.updateMany({ _id: { $in: ids } }, { $addToSet: { pharmacies: pharmacies[p]._id } });
  }

  const rana = await Doctor.create({ fname: 'Rana', lname: 'Haddad', specialty: 'Cardiology', yearsOfExperience: 12 });
  const karim = await Doctor.create({ fname: 'Karim', lname: 'Saad', specialty: 'Pediatrics', yearsOfExperience: 7, supervisor: rana._id });

  const patients = await Patient.create([
    { fname: 'Layla', lname: 'Nasr', age: 31, gender: 'Female', medicalHistory: 'Mild asthma. Allergic to penicillin.' },
    { fname: 'Omar', lname: 'Khoury', age: 58, gender: 'Male', medicalHistory: 'High blood pressure, controlled with medication.' },
    { fname: 'Maya', lname: 'Aoun', age: 6, gender: 'Female', medicalHistory: 'Seasonal allergies.' },
    { fname: 'Elias', lname: 'Gerges', age: 44, gender: 'Male', medicalHistory: '' },
  ]);

  const care = [[rana, [0, 1]], [karim, [2, 0]]];
  for (const [doctor, list] of care) {
    const ids = list.map((i) => patients[i]._id);
    await Doctor.findByIdAndUpdate(doctor._id, { $addToSet: { patients: { $each: ids } } });
    await Patient.updateMany({ _id: { $in: ids } }, { $addToSet: { doctors: doctor._id } });
  }

  await User.create([
    { name: 'Rana Haddad', email: 'doctor@demo.com', password: DEMO_PASSWORD, role: 'doctor', doctor: rana._id },
    { name: 'Layla Nasr', email: 'patient@demo.com', password: DEMO_PASSWORD, role: 'patient', patient: patients[0]._id },
    { name: 'Pia Mansour', email: 'pharmacist@demo.com', password: DEMO_PASSWORD, role: 'pharmacist' },
  ]);

  console.log('Demo data added.');
  console.log(`Demo logins (password ${DEMO_PASSWORD}): doctor@demo.com, patient@demo.com, pharmacist@demo.com`);
}

seed()
  .catch((err) => { console.error(err); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
