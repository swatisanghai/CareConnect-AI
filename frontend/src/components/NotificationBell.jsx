import React, { useEffect, useState } from "react";

import {
    Badge,
    Box,
    Divider,
    IconButton,
    List,
    ListItem,
    ListItemButton,
    ListItemText,
    Menu,
    Typography,
    Button,
} from "@mui/material";

import NotificationsIcon from "@mui/icons-material/Notifications";

import {
    getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
} from "../api/notificationApi";


const NotificationBell = () => {

    // ==========================================
    // STATE
    // ==========================================

    const [notifications, setNotifications] = useState([]);

    const [unreadCount, setUnreadCount] = useState(0);

    const [anchorEl, setAnchorEl] = useState(null);


    // ==========================================
    // CHECK IF MENU IS OPEN
    // ==========================================

    const open = Boolean(anchorEl);


    // ==========================================
    // GET TOKEN
    // ==========================================

    const getToken = () => {
        return localStorage.getItem("token");
    };


    // ==========================================
    // LOAD NOTIFICATIONS
    // ==========================================

    const loadNotifications = async () => {

        try {

            const token = getToken();

            if (!token) {
                return;
            }

            const data = await getNotifications(token);

            setNotifications(data.notifications || []);

            setUnreadCount(data.unreadCount || 0);

        } catch (error) {

            console.error(
                "Error loading notifications:",
                error
            );

        }

    };


    // ==========================================
    // LOAD NOTIFICATIONS WHEN COMPONENT LOADS
    // ==========================================

    useEffect(() => {

        loadNotifications();

    }, []);


    // ==========================================
    // OPEN NOTIFICATION MENU
    // ==========================================

    const handleOpen = (event) => {

        setAnchorEl(event.currentTarget);

        // Refresh notifications when bell is opened
        loadNotifications();

    };


    // ==========================================
    // CLOSE NOTIFICATION MENU
    // ==========================================

    const handleClose = () => {

        setAnchorEl(null);

    };


    // ==========================================
    // MARK ONE NOTIFICATION AS READ
    // ==========================================

    const handleNotificationClick = async (notification) => {

        try {

            const token = getToken();

            if (!token) {
                return;
            }


            // Only update if notification is currently unread
            if (!notification.isRead) {

                await markNotificationAsRead(
                    token,
                    notification.id
                );

                // Update notification in the screen
                setNotifications((previousNotifications) =>
                    previousNotifications.map((item) =>
                        item.id === notification.id
                            ? {
                                ...item,
                                isRead: true,
                            }
                            : item
                    )
                );


                // Reduce unread count
                setUnreadCount((previousCount) =>
                    Math.max(previousCount - 1, 0)
                );

            }

        } catch (error) {

            console.error(
                "Error marking notification as read:",
                error
            );

        }

    };


    // ==========================================
    // MARK ALL AS READ
    // ==========================================

    const handleMarkAllAsRead = async () => {

        try {

            const token = getToken();

            if (!token) {
                return;
            }


            await markAllNotificationsAsRead(token);


            // Update all notifications on screen
            setNotifications((previousNotifications) =>
                previousNotifications.map((notification) => ({
                    ...notification,
                    isRead: true,
                }))
            );


            // No unread notifications remaining
            setUnreadCount(0);

        } catch (error) {

            console.error(
                "Error marking all notifications as read:",
                error
            );

        }

    };


    // ==========================================
    // FORMAT DATE
    // ==========================================

    const formatDate = (date) => {

        if (!date) {
            return "";
        }

        return new Date(date).toLocaleString();

    };


    // ==========================================
    // UI
    // ==========================================

    return (

        <Box>

            {/* ==================================
                NOTIFICATION BELL
            ================================== */}

            <IconButton
                color="inherit"
                onClick={handleOpen}
                aria-label="notifications"
            >

                <Badge
                    badgeContent={unreadCount}
                    color="error"
                    max={99}
                >

                    <NotificationsIcon />

                </Badge>

            </IconButton>


            {/* ==================================
                NOTIFICATION DROPDOWN
            ================================== */}

            <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "right",
                }}
                transformOrigin={{
                    vertical: "top",
                    horizontal: "right",
                }}
                slotProps={{
                    paper: {
                        sx: {
                            width: 380,
                            maxHeight: 500,
                            mt: 1,
                        },
                    },
                }}
            >

                {/* ==============================
                    HEADER
                ============================== */}

                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        px: 2,
                        py: 1.5,
                    }}
                >

                    <Typography
                        variant="h6"
                        fontWeight="600"
                    >
                        Notifications
                    </Typography>


                    {unreadCount > 0 && (

                        <Button
                            size="small"
                            onClick={handleMarkAllAsRead}
                        >
                            Mark all as read
                        </Button>

                    )}

                </Box>


                <Divider />


                {/* ==============================
                    NO NOTIFICATIONS
                ============================== */}

                {notifications.length === 0 ? (

                    <Box
                        sx={{
                            px: 3,
                            py: 4,
                            textAlign: "center",
                        }}
                    >

                        <NotificationsIcon
                            sx={{
                                fontSize: 40,
                                color: "text.secondary",
                                mb: 1,
                            }}
                        />

                        <Typography
                            variant="body2"
                            color="text.secondary"
                        >
                            No notifications
                        </Typography>

                    </Box>

                ) : (


                    /* ============================
                       NOTIFICATION LIST
                    ============================ */

                    <List
                        disablePadding
                    >

                        {notifications.map((notification) => (

                            <ListItem
                                key={notification.id}
                                disablePadding
                            >

                                <ListItemButton
                                    onClick={() =>
                                        handleNotificationClick(
                                            notification
                                        )
                                    }
                                    sx={{
                                        px: 2,
                                        py: 1.5,

                                        backgroundColor:
                                            notification.isRead
                                                ? "transparent"
                                                : "action.hover",

                                        alignItems: "flex-start",
                                    }}
                                >

                                    <ListItemText

                                        primary={

                                            <Typography
                                                variant="body1"
                                                fontWeight={
                                                    notification.isRead
                                                        ? "400"
                                                        : "600"
                                                }
                                            >
                                                {notification.title ||
                                                    "Notification"}
                                            </Typography>

                                        }


                                       secondary={
    <>
        <Typography
            component="span"
            variant="body2"
            color="text.secondary"
            sx={{
                display: "block",
                mt: 0.5,
            }}
        >
            {notification.message || ""}
        </Typography>

        <Typography
            component="span"
            variant="caption"
            color="text.secondary"
            sx={{
                display: "block",
                mt: 0.5,
            }}
        >
            {formatDate(notification.createdAt)}
        </Typography>
    </>
}

                                    />

                                </ListItemButton>

                            </ListItem>

                        ))}

                    </List>

                )}

            </Menu>

        </Box>

    );

};


export default NotificationBell;