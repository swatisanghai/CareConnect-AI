// =========================================================
// ADMIN CONTROLLER
// =========================================================
//
// This controller handles normal administrator operations
// after an administrator has successfully logged in.
//
// IMPORTANT:
//
// This controller is different from adminSetupController.js.
//
// adminSetupController.js
// → Creates the FIRST administrator only.
//
// adminController.js
// → Handles normal administrator operations.
//
// All routes using this controller must be protected by:
//
// authMiddleware
// +
// adminMiddleware
//
// =========================================================


// =========================================================
// IMPORT DEPENDENCIES
// =========================================================

const prisma = require("../prisma");


// =========================================================
// GET ALL USERS
// =========================================================
//
// GET /api/admin/users
//
// Returns users that can be reviewed by an administrator.
//
// The password is NEVER returned.
//
// Optional query parameters:
//
// ?role=PATIENT
// ?role=DOCTOR
// ?role=ADMIN
//
// Example:
//
// GET /api/admin/users
//
// GET /api/admin/users?role=DOCTOR
//
// =========================================================

const getUsers = async (req, res) => {

    try {

        // -------------------------------------------------
        // GET OPTIONAL ROLE FILTER
        // -------------------------------------------------

        const { role } = req.query;


        // -------------------------------------------------
        // BUILD QUERY
        // -------------------------------------------------

        const where = {};


        if (role) {

            const allowedRoles = [
                "PATIENT",
                "DOCTOR",
                "ADMIN"
            ];


            if (!allowedRoles.includes(role)) {

                return res.status(400).json({

                    message:
                        "Invalid role filter."

                });

            }


            where.role = role;

        }


        // -------------------------------------------------
        // GET USERS
        // -------------------------------------------------

        const users =
            await prisma.user.findMany({

                where,

                select: {

                    id: true,

                    name: true,

                    email: true,

                    role: true,

                    status: true,

                    createdAt: true

                },

                orderBy: {

                    createdAt: "desc"

                }

            });


        // -------------------------------------------------
        // SEND RESPONSE
        // -------------------------------------------------

        return res.status(200).json({

            users

        });

    } catch (error) {

        console.error(
            "Get users error:",
            error
        );


        return res.status(500).json({

            message:
                "Unable to retrieve users."

        });

    }

};


// =========================================================
// GET PENDING DOCTORS
// =========================================================
//
// GET /api/admin/doctors/pending
//
// Returns all doctors who are waiting for administrator
// approval.
//
// Only users with:
//
// role = DOCTOR
// status = PENDING
//
// are returned.
//
// =========================================================

const getPendingDoctors = async (req, res) => {

    try {

        const doctors =
            await prisma.user.findMany({

                where: {

                    role: "DOCTOR",

                    status: "PENDING"

                },

                select: {

                    id: true,

                    name: true,

                    email: true,

                    role: true,

                    status: true,

                    createdAt: true

                },

                orderBy: {

                    createdAt: "asc"

                }

            });


        return res.status(200).json({

            doctors

        });

    } catch (error) {

        console.error(
            "Get pending doctors error:",
            error
        );


        return res.status(500).json({

            message:
                "Unable to retrieve pending doctors."

        });

    }

};


// =========================================================
// APPROVE DOCTOR
// =========================================================
//
// PATCH /api/admin/doctors/:id/approve
//
// Approves a pending doctor.
//
// Only a doctor with status PENDING can be approved.
//
// =========================================================

const approveDoctor = async (req, res) => {

    try {

        const doctorId =
            Number(req.params.id);


        if (!Number.isInteger(doctorId)) {

            return res.status(400).json({

                message:
                    "Invalid doctor ID."

            });

        }


        const doctor =
            await prisma.user.findFirst({

                where: {

                    id: doctorId,

                    role: "DOCTOR"

                }

            });


        if (!doctor) {

            return res.status(404).json({

                message:
                    "Doctor not found."

            });

        }


        if (doctor.status !== "PENDING") {

            return res.status(400).json({

                message:
                    "Only pending doctors can be approved."

            });

        }


        const updatedDoctor =
            await prisma.user.update({

                where: {

                    id: doctorId

                },

                data: {

                    status: "ACTIVE"

                },

                select: {

                    id: true,

                    name: true,

                    email: true,

                    role: true,

                    status: true,

                    createdAt: true

                }

            });


        return res.status(200).json({

            message:
                "Doctor approved successfully.",

            doctor:
                updatedDoctor

        });

    } catch (error) {

        console.error(
            "Approve doctor error:",
            error
        );


        return res.status(500).json({

            message:
                "Unable to approve doctor."

        });

    }

};


// =========================================================
// REJECT DOCTOR
// =========================================================
//
// PATCH /api/admin/doctors/:id/reject
//
// Rejects a pending doctor.
//
// Only a doctor with status PENDING can be rejected.
//
// =========================================================

const rejectDoctor = async (req, res) => {

    try {

        const doctorId =
            Number(req.params.id);


        if (!Number.isInteger(doctorId)) {

            return res.status(400).json({

                message:
                    "Invalid doctor ID."

            });

        }


        const doctor =
            await prisma.user.findFirst({

                where: {

                    id: doctorId,

                    role: "DOCTOR"

                }

            });


        if (!doctor) {

            return res.status(404).json({

                message:
                    "Doctor not found."

            });

        }


        if (doctor.status !== "PENDING") {

            return res.status(400).json({

                message:
                    "Only pending doctors can be rejected."

            });

        }


        const updatedDoctor =
            await prisma.user.update({

                where: {

                    id: doctorId

                },

                data: {

                    status: "REJECTED"

                },

                select: {

                    id: true,

                    name: true,

                    email: true,

                    role: true,

                    status: true,

                    createdAt: true

                }

            });


        return res.status(200).json({

            message:
                "Doctor rejected successfully.",

            doctor:
                updatedDoctor

        });

    } catch (error) {

        console.error(
            "Reject doctor error:",
            error
        );


        return res.status(500).json({

            message:
                "Unable to reject doctor."

        });

    }

};


// =========================================================
// DEACTIVATE USER
// =========================================================
//
// PATCH /api/admin/users/:id/deactivate
//
// Deactivates an existing user.
//
// IMPORTANT:
//
// An administrator cannot deactivate the LAST active
// administrator account.
//
// This prevents the system from becoming inaccessible
// to administrators.
//
// =========================================================

const deactivateUser = async (req, res) => {

    try {

        // -------------------------------------------------
        // GET USER ID
        // -------------------------------------------------

        const userId =
            Number(req.params.id);


        if (!Number.isInteger(userId)) {

            return res.status(400).json({

                message:
                    "Invalid user ID."

            });

        }


        // -------------------------------------------------
        // FIND USER
        // -------------------------------------------------

        const user =
            await prisma.user.findUnique({

                where: {

                    id: userId

                }

            });


        if (!user) {

            return res.status(404).json({

                message:
                    "User not found."

            });

        }


        // -------------------------------------------------
        // CHECK WHETHER USER IS ALREADY INACTIVE
        // -------------------------------------------------

        if (user.status === "INACTIVE") {

            return res.status(400).json({

                message:
                    "This user is already inactive."

            });

        }


        // -------------------------------------------------
        // PREVENT DEACTIVATING LAST ACTIVE ADMIN
        // -------------------------------------------------

        if (user.role === "ADMIN") {

            const activeAdminCount =
                await prisma.user.count({

                    where: {

                        role: "ADMIN",

                        status: "ACTIVE"

                    }

                });


            if (activeAdminCount <= 1) {

                return res.status(400).json({

                    message:
                        "The last active administrator cannot be deactivated."

                });

            }

        }


        // -------------------------------------------------
        // DEACTIVATE USER
        // -------------------------------------------------

        const updatedUser =
            await prisma.user.update({

                where: {

                    id: userId

                },

                data: {

                    status: "INACTIVE"

                },

                select: {

                    id: true,

                    name: true,

                    email: true,

                    role: true,

                    status: true,

                    createdAt: true

                }

            });


        // -------------------------------------------------
        // SEND RESPONSE
        // -------------------------------------------------

        return res.status(200).json({

            message:
                "User deactivated successfully.",

            user:
                updatedUser

        });

    } catch (error) {

        console.error(
            "Deactivate user error:",
            error
        );


        return res.status(500).json({

            message:
                "Unable to deactivate user."

        });

    }

};


// =========================================================
// REACTIVATE USER
// =========================================================
//
// PATCH /api/admin/users/:id/reactivate
//
// Reactivates an inactive user.
//
// IMPORTANT:
//
// A rejected doctor should not be reactivated through this
// endpoint because REJECTED has a different meaning from
// INACTIVE.
//
// =========================================================

const reactivateUser = async (req, res) => {

    try {

        // -------------------------------------------------
        // GET USER ID
        // -------------------------------------------------

        const userId =
            Number(req.params.id);


        if (!Number.isInteger(userId)) {

            return res.status(400).json({

                message:
                    "Invalid user ID."

            });

        }


        // -------------------------------------------------
        // FIND USER
        // -------------------------------------------------

        const user =
            await prisma.user.findUnique({

                where: {

                    id: userId

                }

            });


        if (!user) {

            return res.status(404).json({

                message:
                    "User not found."

            });

        }


        // -------------------------------------------------
        // ONLY INACTIVE USERS CAN BE REACTIVATED
        // -------------------------------------------------

        if (user.status !== "INACTIVE") {

            return res.status(400).json({

                message:
                    "Only inactive users can be reactivated."

            });

        }


        // -------------------------------------------------
        // REACTIVATE USER
        // -------------------------------------------------

        const updatedUser =
            await prisma.user.update({

                where: {

                    id: userId

                },

                data: {

                    status: "ACTIVE"

                },

                select: {

                    id: true,

                    name: true,

                    email: true,

                    role: true,

                    status: true,

                    createdAt: true

                }

            });


        // -------------------------------------------------
        // SEND RESPONSE
        // -------------------------------------------------

        return res.status(200).json({

            message:
                "User reactivated successfully.",

            user:
                updatedUser

        });

    } catch (error) {

        console.error(
            "Reactivate user error:",
            error
        );


        return res.status(500).json({

            message:
                "Unable to reactivate user."

        });

    }

};


// =========================================================
// GET IMPORT HISTORY
// =========================================================
//
// GET /api/admin/import-history
//
// Returns previous bulk data imports performed by
// administrators.
//
// The newest imports are returned first.
//
// =========================================================

const getImportHistory = async (req, res) => {

    try {

        // -------------------------------------------------
        // GET IMPORT HISTORY
        // -------------------------------------------------

        const importHistory =
            await prisma.importHistory.findMany({

                orderBy: {

                    createdAt: "desc"

                },

                include: {

                    user: {

                        select: {

                            id: true,

                            name: true,

                            email: true

                        }

                    }

                }

            });


        // -------------------------------------------------
        // SEND RESPONSE
        // -------------------------------------------------

        return res.status(200).json({

            importHistory

        });

    } catch (error) {

        console.error(
            "Get import history error:",
            error
        );


        return res.status(500).json({

            message:
                "Unable to retrieve import history."

        });

    }

};


// =========================================================
// EXPORT
// =========================================================

module.exports = {

    getUsers,

    getPendingDoctors,

    approveDoctor,

    rejectDoctor,

    deactivateUser,

    reactivateUser,

    getImportHistory

};

