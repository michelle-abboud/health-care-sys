
const ALL = ['admin', 'doctor', 'patient', 'pharmacist'];

const STAFF = ['admin', 'doctor', 'pharmacist'];
const DRUG_STAFF = STAFF; 

const permissions = {
  doctors:    { read: ['admin', 'doctor'], create: ['admin'], write: ['admin', 'doctor'], delete: ['admin'] },
  patients:   { read: ['admin', 'doctor', 'patient'], create: ['admin', 'doctor'], write: ['admin', 'doctor'], delete: ['admin'] },
  drugs:      { read: DRUG_STAFF, create: ['admin', 'pharmacist'], write: ['admin', 'pharmacist'], delete: ['admin'] },
  companies:  { read: ['admin', 'pharmacist'], create: ['admin'], write: ['admin'], delete: ['admin'] },
  pharmacies: { read: ALL, create: ['admin'], write: ['admin', 'pharmacist'], delete: ['admin'] },

  'doctor-patient': { manage: ['admin'], link: ['admin', 'doctor'] },
  'company-drug':   { manage: ['admin'] },
  'pharmacy-drug':  { manage: ['admin', 'pharmacist'] },

  users: { manage: ['admin'] },
};

function hasPermission(role, entity, action) {
  const rule = permissions[entity] && permissions[entity][action];
  return Boolean(rule && rule.includes(role));
}

module.exports = { permissions, hasPermission };
