
// ==================================================
// NOTIFICATION API
// ==================================================

// Get all notifications for the logged-in user
export const getNotifications = async (token) => {
    const response = await fetch(
        "http://localhost:5000/api/notifications",
        {
            method: "GET",

            headers: {
                "Content-Type": "application/json",

                Authorization: `Bearer ${token}`,
            },
        }
    );

    if (!response.ok) {
        throw new Error("Unable to load notifications.");
    }

    return response.json();
};


// ==================================================
// MARK ONE NOTIFICATION AS READ
// ==================================================

export const markNotificationAsRead = async (
    token,
    notificationId
) => {
    const response = await fetch(
        `http://localhost:5000/api/notifications/${notificationId}/read`,
        {
            method: "PUT",

            headers: {
                "Content-Type": "application/json",

                Authorization: `Bearer ${token}`,
            },
        }
    );

    if (!response.ok) {
        throw new Error(
            "Unable to mark notification as read."
        );
    }

    return response.json();
};


// ==================================================
// MARK ALL NOTIFICATIONS AS READ
// ==================================================

export const markAllNotificationsAsRead = async (token) => {
    const response = await fetch(
        "http://localhost:5000/api/notifications/read-all",
        {
            method: "PUT",

            headers: {
                "Content-Type": "application/json",

                Authorization: `Bearer ${token}`,
            },
        }
    );

    if (!response.ok) {
        throw new Error(
            "Unable to mark notifications as read."
        );
    }

    return response.json();
};

