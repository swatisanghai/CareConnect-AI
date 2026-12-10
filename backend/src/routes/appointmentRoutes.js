// ==================================================
// APPOINTMENT ROUTES
// ==================================================

const express = require("express");

const router = express.Router();


// ==================================================
// AUTHENTICATION MIDDLEWARE
// ==================================================

const authMiddleware =
    require("../middleware/authMiddleware");


// ==================================================
// APPOINTMENT CONTROLLER
// ==================================================

const {

    createAppointment,

    getMyAppointments,

    getAppointmentById,

    updateAppointmentStatus,

    cancelAppointment

} = require("../controller/appointmentController");


// ==================================================
// CREATE APPOINTMENT
// ==================================================
//
// POST /api/appointments
//
// Patient creates an appointment.
// ==================================================

router.post(
    "/",
    authMiddleware,
    createAppointment
);


// ==================================================
// GET MY APPOINTMENTS
// ==================================================
//
// GET /api/appointments
//
// Patient → their appointments
// Doctor  → appointments assigned to them
// ==================================================

router.get(
    "/",
    authMiddleware,
    getMyAppointments
);

// ==================================================
// GET APPOINTMENT BY ID
// ==================================================
//
// GET /api/appointments/:id
//
// Patient → can view their own appointment
// Doctor  → can view their assigned appointment
//
// ==================================================

router.get(
    "/:id",
    authMiddleware,
    getAppointmentById
);

// ==================================================
// UPDATE APPOINTMENT STATUS
// ==================================================
//
// PATCH /api/appointments/:id/status
//
// Doctor can:
//
// CONFIRMED
// CANCELLED
// COMPLETED
//
// ==================================================

router.patch(
    "/:id/status",
    authMiddleware,
    updateAppointmentStatus
);

// ==================================================
// CANCEL APPOINTMENT - PATIENT
// ==================================================
//
// PATCH /api/appointments/:id/cancel
//
// Patient can cancel their own appointment.
// ==================================================

router.patch(
    "/:id/cancel",
    authMiddleware,
    cancelAppointment
);

// ==================================================
// EXPORT ROUTER
// ==================================================

module.exports = router;