// ==================================================
// DOCTOR AVAILABILITY ROUTES
// ==================================================

const express = require("express");

const router = express.Router();


// ==================================================
// AUTHENTICATION MIDDLEWARE
// ==================================================

const authMiddleware =
    require("../middleware/authMiddleware");


// ==================================================
// AVAILABILITY CONTROLLER
// ==================================================

const {

    getMyAvailability,

    getDoctorWeeklyAvailability,

    addAvailability,

    deleteAvailability,

    getDoctorSlots


} = require("../controller/availabilityController");


// ==================================================
// GET MY AVAILABILITY
// ==================================================
//
// GET /api/availability
//
// Doctor gets their own availability.
// ==================================================

router.get(
    "/",
    authMiddleware,
    getMyAvailability
);


// ==================================================
// ADD AVAILABILITY
// ==================================================
//
// POST /api/availability
//
// Doctor adds a new availability period.
// ==================================================

router.post(
    "/",
    authMiddleware,
    addAvailability
);


// ==================================================
// DELETE AVAILABILITY
// ==================================================
//
// DELETE /api/availability/:id
//
// Doctor deletes their own availability period.
// ==================================================

router.delete(
    "/:id",
    authMiddleware,
    deleteAvailability
);

// Patient gets doctor's weekly availability
router.get(
    "/doctor/:doctorId/weekly",
    authMiddleware,
    getDoctorWeeklyAvailability
);

// Patient checks a doctor's slots for a date
router.get(
    "/doctor/:doctorId",
    authMiddleware,
    getDoctorSlots
);
// ==================================================
// EXPORT ROUTER
// ==================================================

module.exports = router;