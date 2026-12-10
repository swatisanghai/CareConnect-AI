// ================================================== 
// MEDICAL RECORD ROUTES 
// ================================================== 
 
const express = require("express"); 
 
const router = express.Router(); 
 
 
// ================================================== 
// AUTHENTICATION MIDDLEWARE 
// ================================================== 
 
const authMiddleware = 
    require("../middleware/authMiddleware"); 
 
 
// ================================================== 
// MEDICAL RECORD CONTROLLER 
// ================================================== 
 
const { 
 
    createMedicalRecord, 
 
    getMyMedicalRecords, 
 
    getMedicalRecordById, 
 
    updateMedicalRecord,

    deleteMedicalRecord
 
 
} = require("../controller/medicalController"); 
 
 
// ================================================== 
// CREATE MEDICAL RECORD 
// ================================================== 
// 
// POST /api/medical-records 
// 
// Only authenticated doctors can create 
// medical records. 
// 
// ================================================== 
 
router.post( 
    "/", 
    authMiddleware, 
    createMedicalRecord 
); 
 
 
// ================================================== 
// GET MY MEDICAL RECORDS 
// ================================================== 
// 
// GET /api/medical-records 
// 
// PATIENT: 
// Returns their own medical records. 
// 
// DOCTOR: 
// Returns medical records created by them. 
// 
// ================================================== 
 
router.get( 
    "/", 
    authMiddleware, 
    getMyMedicalRecords 
); 
 
 
// ================================================== 
// GET MEDICAL RECORD BY ID 
// ================================================== 
// 
// GET /api/medical-records/:id 
// 
// Patient: 
// Can view their own record. 
// 
// Doctor: 
// Can view a record they created. 
// 
// ================================================== 
 
router.get( 
    "/:id", 
    authMiddleware, 
    getMedicalRecordById 
); 


// ==================================================
// UPDATE MEDICAL RECORD
// ==================================================
//
// PUT /api/medical-records/:id
//
// Only authenticated doctors can update
// medical records.
//
// ==================================================

router.put( 
    "/:id", 
    authMiddleware, 
    updateMedicalRecord 
);


// ==================================================
// DELETE MEDICAL RECORD
// ==================================================
//
// DELETE /api/medical-records/:id
//
// Only authenticated doctors can delete
// medical records.
//
// The doctor must be the doctor who
// originally created the medical record.
//
// ==================================================

router.delete(
    "/:id",
    authMiddleware,
    deleteMedicalRecord
);


// ================================================== 
// EXPORT ROUTER 
// ================================================== 
 
module.exports = router;
