const express = require("express");

const router = express.Router();

const {
    getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
} = require("../controller/notificationController");

const authMiddleware = require("../middleware/authMiddleware");


// ==================================================
// GET MY NOTIFICATIONS
// ==================================================

router.get(
    "/",
    authMiddleware,
    getNotifications
);


// ==================================================
// MARK ONE NOTIFICATION AS READ
// ==================================================

router.put(
    "/:id/read",
    authMiddleware,
    markNotificationAsRead
);


// ==================================================
// MARK ALL NOTIFICATIONS AS READ
// ==================================================

router.put(
    "/read-all",
    authMiddleware,
    markAllNotificationsAsRead
);


module.exports = router;

