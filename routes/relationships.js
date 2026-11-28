const router = require('express').Router();
const rel = require('../controllers/relationshipController');
const { authenticate, can } = require('../middleware/auth');

router.use(authenticate);


router.get('/doctor-patient', can('doctor-patient', 'manage'), rel.doctorPatientPage);
router.post('/doctor-patient', can('doctor-patient', 'link'), rel.ownSideOnly, rel.notAlreadyLinked, rel.linkDoctorPatient);
router.delete('/doctor-patient', can('doctor-patient', 'link'), rel.ownSideOnly, rel.unlinkDoctorPatient);


router.get('/company-drug', can('company-drug', 'manage'), rel.companyDrugPage);
router.post('/company-drug', can('company-drug', 'manage'), rel.assignDrugToCompany);


router.get('/pharmacy-drug', can('pharmacy-drug', 'manage'), rel.pharmacyDrugPage);
router.post('/pharmacy-drug', can('pharmacy-drug', 'manage'), rel.linkPharmacyDrug);
router.delete('/pharmacy-drug', can('pharmacy-drug', 'manage'), rel.unlinkPharmacyDrug);

module.exports = router;
