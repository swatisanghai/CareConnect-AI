// =========================================================
// AUTHENTICATION ROUTES
// =========================================================

const express = require("express");

const router = express.Router();


// =========================================================
// IMPORT CONTROLLER
// =========================================================

const {

    register,

    doctorRegister,

    login,

    getProfile,

    activateAccount

} = require("../controller/authController");


// =========================================================
// IMPORT AUTH MIDDLEWARE
// =========================================================

const authMiddleware =
    require("../middleware/authMiddleware");


// =========================================================
// REGISTER PATIENT
// =========================================================

router.post(

    "/register",

    register

);


// =========================================================
// REGISTER DOCTOR
// =========================================================
//
// Doctor registration is public, but the account is
// created with:
//
// role   = DOCTOR
// status = PENDING
//
// =========================================================

router.post(

    "/doctor-register",

    doctorRegister

);


// =========================================================
// LOGIN
// =========================================================

router.post(

    "/login",

    login

);


// =========================================================
// ACTIVATE PATIENT ACCOUNT
// =========================================================
//
// POST /api/auth/activate-account
//
// Patient activation is public.
//
// The patient does not have a JWT yet.
// The activation token itself authorizes the
// account activation process.
//
// =========================================================

router.post(

    "/activate-account",

    activateAccount

);


// =========================================================
// GET CURRENT USER PROFILE
// =========================================================

router.get(

    "/profile",

    authMiddleware,

    getProfile

);


// =========================================================
// EXPORT
// =========================================================

module.exports = router;

