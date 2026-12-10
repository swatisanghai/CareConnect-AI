// =========================================================
// ADMIN ROUTES
// =========================================================
//
// These routes handle normal administrator operations.
//
// IMPORTANT:
//
// These routes are different from adminSetupRoutes.js.
//
// adminSetupRoutes.js
// → Creates the FIRST administrator.
//
// adminRoutes.js
// → Handles operations performed by an existing Admin.
//
// Every route here requires:
//
// 1. A valid JWT
// 2. ADMIN role
//
// =========================================================


// =========================================================
// IMPORT EXPRESS
// =========================================================

const express = require("express");

const router = express.Router();


// =========================================================
// IMPORT MIDDLEWARE
// =========================================================

const authMiddleware =
    require("../middleware/authMiddleware");

const adminMiddleware =
    require("../middleware/adminMiddleware");

const uploadMiddleware = 
    require("../middleware/uploadMiddleware");


// =========================================================
// IMPORT CONTROLLER
// =========================================================

const {

    getUsers,

    getPendingDoctors,

    approveDoctor,

    rejectDoctor,

    deactivateUser,

    reactivateUser,

    getImportHistory


} = require("../controller/adminController");

const {
    previewPatientImport,
    commitPatientImport
} = require("../controller/patientImportController");

const {
    previewDoctorImport,
    commitDoctorImport
} = require("../controller/doctorImportController");

// =========================================================
// GET ALL USERS
// =========================================================
//
// GET /api/admin/users
//
// Returns all users.
//
// Optional:
//
// /api/admin/users?role=PATIENT
//
// /api/admin/users?role=DOCTOR
//
// /api/admin/users?role=ADMIN
//
// =========================================================

router.get(

    "/users",

    authMiddleware,

    adminMiddleware,

    getUsers

);


// =========================================================
// PENDING DOCTORS
// =========================================================
//
// GET /api/admin/doctors/pending
//
// Returns doctors waiting for administrator approval.
//
// =========================================================

router.get(

    "/doctors/pending",

    authMiddleware,

    adminMiddleware,

    getPendingDoctors

);


// =========================================================
// APPROVE DOCTOR
// =========================================================
//
// PATCH /api/admin/doctors/:id/approve
//
// Approves a pending doctor.
//
// =========================================================

router.patch(

    "/doctors/:id/approve",

    authMiddleware,

    adminMiddleware,

    approveDoctor

);


// =========================================================
// REJECT DOCTOR
// =========================================================
//
// PATCH /api/admin/doctors/:id/reject
//
// Rejects a pending doctor.
//
// =========================================================

router.patch(

    "/doctors/:id/reject",

    authMiddleware,

    adminMiddleware,

    rejectDoctor

);

// =========================================================
// DEACTIVATE USER
// =========================================================
//
// PATCH /api/admin/users/:id/deactivate
//
// Deactivates a user.
//
// Requires:
//
// 1. Valid JWT
// 2. ADMIN role
//
// =========================================================

router.patch(

    "/users/:id/deactivate",

    authMiddleware,

    adminMiddleware,

    deactivateUser

);


// =========================================================
// REACTIVATE USER
// =========================================================
//
// PATCH /api/admin/users/:id/reactivate
//
// Reactivates an inactive user.
//
// Requires:
//
// 1. Valid JWT
// 2. ADMIN role
//
// =========================================================

router.patch(

    "/users/:id/reactivate",

    authMiddleware,

    adminMiddleware,

    reactivateUser

);

// ==================================================
// PATIENT CSV IMPORT - PREVIEW
// ==================================================

router.post(
    "/import/patients/preview",
    authMiddleware,
    adminMiddleware,
    uploadMiddleware.single("file"),
    previewPatientImport
);
// ==================================================
// PATIENT CSV IMPORT - COMMIT
// ==================================================

router.post(
    "/import/patients/commit",
    authMiddleware,
    adminMiddleware,
    uploadMiddleware.single("file"),
    commitPatientImport
);


// =========================================================
// GET IMPORT HISTORY
// =========================================================
//
// GET /api/admin/import-history
//
// Returns previous bulk imports.
//
// Requires:
//
// 1. Valid JWT
// 2. ADMIN role
//
// =========================================================

router.get(

    "/import-history",

    authMiddleware,

    adminMiddleware,

    getImportHistory

);

// ==================================================
// DOCTOR IMPORT
// ==================================================

router.post(
    "/import/doctors/preview",
    authMiddleware,
    adminMiddleware,
    uploadMiddleware.single("file"),
    previewDoctorImport
);


router.post(
    "/import/doctors/commit",
    authMiddleware,
    adminMiddleware,
    uploadMiddleware.single("file"),
    commitDoctorImport
);

// =========================================================
// EXPORT ROUTER
// =========================================================

module.exports = router;