// ==================================================
// DOCTOR DASHBOARD CONTROLLER
// ==================================================

const prisma = require("../prisma");

// ==================================================
// GET DOCTOR DASHBOARD
// ==================================================
//
// GET /api/doctor/dashboard
//
// Returns:
//
// - Today's appointments
// - Upcoming appointments
// - Pending appointment requests
// - Total patients
// - Recent medical records
//
// ==================================================

const getDoctorDashboard = async (req, res) => {
    try {

        // --------------------------------------------------
        // Make sure the logged-in user is a doctor
        // --------------------------------------------------

        if (req.user.role !== "DOCTOR") {
            return res.status(403).json({
                message: "Only doctors can access the doctor dashboard."
            });
        }

        // --------------------------------------------------
        // Get today's date
        // --------------------------------------------------

        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);

        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);

        // --------------------------------------------------
        // Get today's appointments
        // --------------------------------------------------

        const todaysAppointments =
            await prisma.appointment.findMany({
                where: {
                    doctorId: req.user.id,

                    appointmentDate: {
                        gte: startOfToday,
                        lte: endOfToday
                    }
                },

                include: {
                    patient: {
                        select: {
                            id: true,
                            name: true,
                            email: true
                        }
                    }
                },

                orderBy: {
                    appointmentDate: "asc"
                }
            });

        // --------------------------------------------------
        // Get upcoming appointments
        // --------------------------------------------------
        //
        // Appointments after today
        //
        // Cancelled appointments are excluded.
        // --------------------------------------------------

        const upcomingAppointments =
            await prisma.appointment.findMany({
                where: {
                    doctorId: req.user.id,

                    appointmentDate: {
                        gt: endOfToday
                    },

                    status: {
                        not: "CANCELLED"
                    }
                },

                include: {
                    patient: {
                        select: {
                            id: true,
                            name: true,
                            email: true
                        }
                    }
                },

                orderBy: {
                    appointmentDate: "asc"
                },

                take: 5
            });

        // --------------------------------------------------
        // Get pending appointment requests
        // --------------------------------------------------

        const pendingAppointments =
            await prisma.appointment.findMany({
                where: {
                    doctorId: req.user.id,
                    status: "PENDING"
                },

                include: {
                    patient: {
                        select: {
                            id: true,
                            name: true,
                            email: true
                        }
                    }
                },

                orderBy: {
                    appointmentDate: "asc"
                },

                take: 5
            });

        // --------------------------------------------------
        // Get unique patients who have appointments
        // --------------------------------------------------

        const patientAppointments =
            await prisma.appointment.findMany({
                where: {
                    doctorId: req.user.id
                },

                select: {
                    patientId: true
                },

                distinct: ["patientId"]
            });

        const patientCount = patientAppointments.length;

        // --------------------------------------------------
        // Get recent medical records
        // --------------------------------------------------

        const recentMedicalRecords =
            await prisma.medicalRecord.findMany({
                where: {
                    doctorId: req.user.id
                },

                include: {
                    patient: {
                        select: {
                            id: true,
                            name: true
                        }
                    }
                },

                orderBy: {
                    createdAt: "desc"
                },

                take: 5
            });

        // --------------------------------------------------
        // Send dashboard data
        // --------------------------------------------------

        return res.status(200).json({

            todaysAppointments,

            upcomingAppointments,

            pendingAppointments,

            patientCount,

            recentMedicalRecords

        });

    } catch (error) {

        console.error(
            "Get doctor dashboard error:",
            error
        );

        return res.status(500).json({
            message: "Failed to load doctor dashboard."
        });
    }
};

// ==================================================
// EXPORT
// ==================================================

module.exports = {
    getDoctorDashboard
};