// =========================================================
// ADMIN SETUP ROUTES
// =========================================================

const express = require("express");

const router = express.Router();


// =========================================================
// IMPORT CONTROLLER
// =========================================================

const {
    createFirstAdmin
} = require("../controller/adminSetupController");


// =========================================================
// CREATE FIRST ADMIN
// =========================================================
//
// This endpoint is only usable while there is no ADMIN
// account in the database.
//
// Once the first ADMIN exists, the controller blocks
// further setup attempts.
//
// =========================================================

router.post(

    "/",

    createFirstAdmin

);


// =========================================================
// EXPORT
// =========================================================

module.exports = router;