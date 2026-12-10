const prisma = require("../prisma");

// ==================================================
// GET MY NOTIFICATIONS
// ==================================================

const getNotifications = async (req, res) => {

    try {

        const notifications = await prisma.notification.findMany({

            where: {
                userId: req.user.id
            },

            orderBy: {
                createdAt: "desc"
            }

        });


        const unreadCount = await prisma.notification.count({

            where: {
                userId: req.user.id,
                isRead: false
            }

        });


        res.status(200).json({

            notifications,

            unreadCount

        });


    } catch (error) {

        console.error(
            "Get notifications error:",
            error
        );

        res.status(500).json({

            message: "Unable to load notifications."

        });

    }

};


// ==================================================
// MARK ONE NOTIFICATION AS READ
// ==================================================

const markNotificationAsRead = async (req, res) => {

    try {

        const notificationId =
            parseInt(req.params.id);


        if (isNaN(notificationId)) {

            return res.status(400).json({

                message: "Invalid notification ID."

            });

        }


        const notification =
            await prisma.notification.findFirst({

                where: {

                    id: notificationId,

                    userId: req.user.id

                }

            });


        if (!notification) {

            return res.status(404).json({

                message: "Notification not found."

            });

        }


        const updatedNotification =
            await prisma.notification.update({

                where: {
                    id: notificationId
                },

                data: {
                    isRead: true
                }

            });


        res.status(200).json({

            message: "Notification marked as read.",

            notification: updatedNotification

        });


    } catch (error) {

        console.error(
            "Mark notification as read error:",
            error
        );

        res.status(500).json({

            message:
                "Unable to update notification."

        });

    }

};


// ==================================================
// MARK ALL NOTIFICATIONS AS READ
// ==================================================

const markAllNotificationsAsRead = async (req, res) => {

    try {

        await prisma.notification.updateMany({

            where: {

                userId: req.user.id,

                isRead: false

            },

            data: {

                isRead: true

            }

        });


        res.status(200).json({

            message:
                "All notifications marked as read."

        });


    } catch (error) {

        console.error(
            "Mark all notifications as read error:",
            error
        );

        res.status(500).json({

            message:
                "Unable to update notifications."

        });

    }

};


// ==================================================
// EXPORT
// ==================================================

module.exports = {

    getNotifications,

    markNotificationAsRead,

    markAllNotificationsAsRead

};