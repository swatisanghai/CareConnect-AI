const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    getDoctors,
    updateProfile
} = require("../controller/userController");


// =========================================================
// GET ALL DOCTORS
// GET /api/users/doctors
// =========================================================

router.get(
    "/doctors",
    authMiddleware,
    getDoctors
);


// =========================================================
// UPDATE MY PROFILE
// PUT /api/users/profile
// =========================================================

router.put(
    "/profile",
    authMiddleware,
    updateProfile
);


module.exports = router;