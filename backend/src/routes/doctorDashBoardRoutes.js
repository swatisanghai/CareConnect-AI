// ==================================================
// DOCTOR DASHBOARD ROUTES
// ==================================================

const express = require("express");

const router = express.Router();

// ==================================================
// AUTHENTICATION MIDDLEWARE
// ==================================================

const authMiddleware =
    require("../middleware/authMiddleware");

// ==================================================
// CONTROLLER
// ==================================================

const {
    getDoctorDashboard
} = require("../controller/doctorDashBoardController");

// ==================================================
// GET DOCTOR DASHBOARD
// ==================================================
//
// GET /api/doctor/dashboard
//
// Only authenticated doctors can access this.
// ==================================================

router.get(
    "/dashboard",
    authMiddleware,
    getDoctorDashboard
);

// ==================================================
// EXPORT ROUTER
// ==================================================

module.exports = router;