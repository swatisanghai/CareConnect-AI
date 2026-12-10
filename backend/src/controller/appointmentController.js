// ==================================================
// APPOINTMENT CONTROLLER
// ==================================================

const prisma = require("../prisma");
require("dotenv").config();


// ==================================================
// CREATE APPOINTMENT
// ==================================================
//
// POST /api/appointments
//
// Creates a new appointment for the logged-in patient.
// ==================================================

const createAppointment = async (req, res) => {

    try {

        const {
            doctorId,
            appointmentDate,
            reason
        } = req.body;


        // ==================================================
        // VALIDATION
        // ==================================================

        if (!doctorId || !appointmentDate) {

            return res.status(400).json({
                message: "Doctor and appointment date are required."
            });

        }


        // ==================================================
        // ONLY PATIENTS CAN CREATE APPOINTMENTS
        // ==================================================

        if (req.user.role !== "PATIENT") {

            return res.status(403).json({

                message:
                    "Only patients can create appointments."

            });

        }


        // ==================================================
        // VALIDATE DOCTOR ID
        // ==================================================

        const selectedDoctorId = Number(doctorId);

        if (!Number.isFinite(selectedDoctorId)) {

            return res.status(400).json({
                message: "Invalid doctor ID."
            });

        }


        // ==================================================
        // CHECK THAT SELECTED USER IS AN ACTIVE DOCTOR
        // ==================================================

        const doctor = await prisma.user.findUnique({

            where: {
                id: selectedDoctorId
            },

            select: {
                id: true,
                role: true,
                status: true,
                name: true
            }

        });


        if (
            !doctor ||
            doctor.role !== "DOCTOR" ||
            doctor.status !== "ACTIVE"
        ) {

            return res.status(400).json({

                message:
                    "Selected doctor is not currently available for appointments."

            });

        }


        // ==================================================
        // VALIDATE APPOINTMENT DATE
        // ==================================================

        const requestedDate = new Date(appointmentDate);


        if (Number.isNaN(requestedDate.getTime())) {

            return res.status(400).json({
                message: "Invalid appointment date."
            });

        }


        // ==================================================
        // DO NOT ALLOW PAST APPOINTMENTS
        // ==================================================

        if (requestedDate <= new Date()) {

            return res.status(400).json({
                message: "Appointment date must be in the future."
            });

        }


        // ==================================================
        // CHECK FOR CONFLICTING APPOINTMENT
        // ==================================================
        //
        // A doctor cannot have two appointments at
        // the same time.
        //
        // A patient cannot have two appointments at
        // the same time.
        //
        // CANCELLED appointments do not block the time.
        // ==================================================

        const conflictingAppointment =
            await prisma.appointment.findFirst({

                where: {

                    appointmentDate: requestedDate,

                    status: {
                        not: "CANCELLED"
                    },

                    OR: [

                        // ----------------------------------
                        // SAME DOCTOR
                        // ----------------------------------

                        {
                            doctorId: selectedDoctorId
                        },

                        // ----------------------------------
                        // SAME PATIENT
                        // ----------------------------------

                        {
                            patientId: req.user.id
                        }

                    ]

                }

            });


        if (conflictingAppointment) {

            return res.status(409).json({

                message:
                    "This appointment time is already booked. Please select another time."

            });

        }


        // ==================================================
        // CREATE APPOINTMENT
        // ==================================================

        const appointment = await prisma.appointment.create({

            data: {

                patientId: req.user.id,

                doctorId: selectedDoctorId,

                appointmentDate: requestedDate,

                reason: reason || null,

                status: "PENDING"

            }

        });


        // ==================================================
        // CREATE PATIENT NOTIFICATION
        // ==================================================
        //
        // Notify the patient that the appointment was booked.
        //
        // IMPORTANT:
        // userId = req.user.id
        // because req.user is the logged-in patient.
        // ==================================================

        try {

            const existingNotification =
                await prisma.notification.findFirst({

                    where: {

                        userId: req.user.id,

                        title: "Appointment Booked",

                        message: {
                            contains: String(appointment.id)
                        }

                    }

                });


            if (!existingNotification) {

                await prisma.notification.create({

                    data: {

                        userId: req.user.id,

                        title: "Appointment Booked",

                        message:
                            `Your appointment with Dr. ${doctor.name} has been booked successfully for ${requestedDate.toLocaleString()}. Appointment ID: ${appointment.id}`,

                        type: "APPOINTMENT",

                        isRead: false

                    }

                });

            }

        } catch (notificationError) {

            console.error(
                "Patient notification error:",
                notificationError
            );

        }


        // ==================================================
        // CREATE DOCTOR NOTIFICATION
        // ==================================================
        //
        // Notify the doctor that a new appointment request
        // has been created.
        //
        // IMPORTANT:
        // userId = selectedDoctorId
        // because the doctor is a User.
        // ==================================================

        try {

            const existingDoctorNotification =
                await prisma.notification.findFirst({

                    where: {

                        userId: selectedDoctorId,

                        title: "New Appointment",

                        message: {
                            contains: String(appointment.id)
                        }

                    }

                });


            if (!existingDoctorNotification) {

                await prisma.notification.create({

                    data: {

                        userId: selectedDoctorId,

                        title: "New Appointment",

                        message:
                            `You have a new appointment request from ${req.user.name || "a patient"} for ${requestedDate.toLocaleString()}. Appointment ID: ${appointment.id}`,

                        type: "APPOINTMENT",

                        isRead: false

                    }

                });

            }

        } catch (notificationError) {

            console.error(
                "Doctor notification error:",
                notificationError
            );

        }


        // ==================================================
        // RESPONSE
        // ==================================================

        return res.status(201).json({

            message:
                "Appointment created successfully.",

            appointment

        });


    } catch (error) {

        console.error(
            "Create appointment error:",
            error
        );

        return res.status(500).json({

            message:
                "Failed to create appointment."

        });

    }

};


// ==================================================
// GET MY APPOINTMENTS
// ==================================================
//
// GET /api/appointments
//
// PATIENT:
// Returns appointments belonging to the patient.
//
// DOCTOR:
// Returns appointments assigned to the doctor.
//
// Includes medical record information so the frontend
// can determine whether a record already exists.
// ==================================================

const getMyAppointments = async (req, res) => {

    try {

        let whereCondition;


        // ==================================================
        // PATIENT
        // ==================================================

        if (req.user.role === "PATIENT") {

            whereCondition = {

                patientId: req.user.id

            };

        }


        // ==================================================
        // DOCTOR
        // ==================================================

        else if (req.user.role === "DOCTOR") {

            whereCondition = {

                doctorId: req.user.id

            };

        }


        // ==================================================
        // OTHER ROLES
        // ==================================================

        else {

            return res.status(403).json({

                message:
                    "You are not authorized to view appointments."

            });

        }


        // ==================================================
        // GET APPOINTMENTS
        // ==================================================

        const appointments =
            await prisma.appointment.findMany({

                where: whereCondition,

                orderBy: {

                    appointmentDate: "asc"

                },

                include: {

                    doctor: {

                        select: {

                            id: true,
                            name: true,
                            email: true

                        }

                    },

                    patient: {

                        select: {

                            id: true,
                            name: true,
                            email: true

                        }

                    },

                    medicalRecord: {

                        select: {

                            id: true,
                            diagnosis: true,
                            createdAt: true

                        }

                    }

                }

            });


        return res.status(200).json({

            appointments

        });


    } catch (error) {

        console.error(
            "Get appointments error:",
            error
        );

        return res.status(500).json({

            message:
                "Failed to retrieve appointments."

        });

    }

};


// ==================================================
// GET APPOINTMENT BY ID
// ==================================================
//
// GET /api/appointments/:id
//
// PATIENT:
// Can view their own appointment.
//
// DOCTOR:
// Can view appointments assigned to them.
//
// Includes medical record information.
// ==================================================

const getAppointmentById = async (req, res) => {

    try {

        const appointmentId =
            Number(req.params.id);


        if (!Number.isFinite(appointmentId)) {

            return res.status(400).json({

                message:
                    "Invalid appointment ID."

            });

        }


        const appointment =
            await prisma.appointment.findUnique({

                where: {

                    id: appointmentId

                },

                include: {

                    doctor: {

                        select: {

                            id: true,
                            name: true,
                            email: true

                        }

                    },

                    patient: {

                        select: {

                            id: true,
                            name: true,
                            email: true

                        }

                    },

                    medicalRecord: {

                        select: {

                            id: true,
                            diagnosis: true,
                            symptoms: true,
                            treatment: true,
                            medications: true,
                            notes: true,
                            createdAt: true

                        }

                    }

                }

            });


        if (!appointment) {

            return res.status(404).json({

                message:
                    "Appointment not found."

            });

        }


        // ==================================================
        // PATIENT AUTHORIZATION
        // ==================================================

        if (req.user.role === "PATIENT") {

            if (
                appointment.patientId !==
                req.user.id
            ) {

                return res.status(403).json({

                    message:
                        "You are not authorized to view this appointment."

                });

            }

        }


        // ==================================================
        // DOCTOR AUTHORIZATION
        // ==================================================

        else if (req.user.role === "DOCTOR") {

            if (
                appointment.doctorId !==
                req.user.id
            ) {

                return res.status(403).json({

                    message:
                        "You are not authorized to view this appointment."

                });

            }

        }


        // ==================================================
        // OTHER ROLES
        // ==================================================

        else {

            return res.status(403).json({

                message:
                    "You are not authorized to view appointments."

            });

        }


        return res.status(200).json({

            appointment

        });


    } catch (error) {

        console.error(
            "Get appointment by ID error:",
            error
        );

        return res.status(500).json({

            message:
                "Failed to retrieve appointment."

        });

    }

};


// ==================================================
// UPDATE APPOINTMENT STATUS - DOCTOR
// ==================================================
//
// PATCH /api/appointments/:id/status
//
// Doctor can:
//
// PENDING → CONFIRMED
// PENDING → CANCELLED
// CONFIRMED → COMPLETED
// CONFIRMED → CANCELLED
//
// Only the doctor assigned to the appointment can
// change its status.
// ==================================================

const updateAppointmentStatus = async (req, res) => {

    try {

        const appointmentId =
            Number(req.params.id);

        const { status } = req.body;


        if (!Number.isFinite(appointmentId)) {

            return res.status(400).json({

                message:
                    "Invalid appointment ID."

            });

        }


        const allowedStatuses = [

            "CONFIRMED",
            "CANCELLED",
            "COMPLETED"

        ];


        if (!allowedStatuses.includes(status)) {

            return res.status(400).json({

                message:
                    "Invalid appointment status."

            });

        }


        if (req.user.role !== "DOCTOR") {

            return res.status(403).json({

                message:
                    "Only doctors can update appointment status."

            });

        }


        const appointment =
            await prisma.appointment.findUnique({

                where: {

                    id: appointmentId

                }

            });


        if (!appointment) {

            return res.status(404).json({

                message:
                    "Appointment not found."

            });

        }


        if (
            appointment.doctorId !==
            req.user.id
        ) {

            return res.status(403).json({

                message:
                    "You are not authorized to update this appointment."

            });

        }


        const validTransitions = {

            PENDING: [
                "CONFIRMED",
                "CANCELLED"
            ],

            CONFIRMED: [
                "COMPLETED",
                "CANCELLED"
            ],

            COMPLETED: [],

            CANCELLED: []

        };


        const currentStatus =
            appointment.status;


        if (
            !validTransitions[currentStatus] ||
            !validTransitions[currentStatus].includes(status)
        ) {

            return res.status(400).json({

                message:
                    `Appointment cannot be changed from ${currentStatus} to ${status}.`

            });

        }


        // ==================================================
        // UPDATE STATUS
        // ==================================================

        const updatedAppointment =
            await prisma.appointment.update({

                where: {

                    id: appointmentId

                },

                data: {

                    status: status

                },

                include: {

                    doctor: {

                        select: {

                            id: true,
                            name: true,
                            email: true

                        }

                    },

                    patient: {

                        select: {

                            id: true,
                            name: true,
                            email: true

                        }

                    },

                    medicalRecord: {

                        select: {

                            id: true,
                            diagnosis: true,
                            createdAt: true

                        }

                    }

                }

            });


        // ==================================================
        // NEW:
        // CREATE PATIENT NOTIFICATION
        // ==================================================
        //
        // Notify the patient when the doctor changes
        // the appointment status.
        // ==================================================

        try {

            let notificationTitle =
                "Appointment Updated";

            let notificationMessage =
                `Your appointment with Dr. ${updatedAppointment.doctor.name} has been updated to ${status}. Appointment ID: ${appointment.id}`;


            if (status === "CONFIRMED") {

                notificationTitle =
                    "Appointment Confirmed";

                notificationMessage =
                    `Your appointment with Dr. ${updatedAppointment.doctor.name} has been confirmed. Appointment ID: ${appointment.id}`;

            }


            if (status === "CANCELLED") {

                notificationTitle =
                    "Appointment Cancelled";

                notificationMessage =
                    `Your appointment with Dr. ${updatedAppointment.doctor.name} has been cancelled. Appointment ID: ${appointment.id}`;

            }


            if (status === "COMPLETED") {

                notificationTitle =
                    "Appointment Completed";

                notificationMessage =
                    `Your appointment with Dr. ${updatedAppointment.doctor.name} has been completed. Appointment ID: ${appointment.id}`;

            }


            await prisma.notification.create({

                data: {

                    userId: appointment.patientId,

                    title: notificationTitle,

                    message: notificationMessage,

                    type: "APPOINTMENT",

                    isRead: false

                }

            });

        } catch (notificationError) {

            console.error(
                "Patient status notification error:",
                notificationError
            );

        }


        // ==================================================
        // RESPONSE
        // ==================================================

        return res.status(200).json({

            message:
                "Appointment status updated successfully.",

            appointment:
                updatedAppointment

        });


    } catch (error) {

        console.error(
            "Update appointment status error:",
            error
        );

        return res.status(500).json({

            message:
                "Failed to update appointment status."

        });

    }

};


// ==================================================
// CANCEL APPOINTMENT - PATIENT
// ==================================================
//
// PATCH /api/appointments/:id/cancel
//
// Patient can cancel their own:
//
// PENDING
// CONFIRMED
//
// Patient cannot cancel another patient's appointment.
// ==================================================

const cancelAppointment = async (req, res) => {

    try {

        const appointmentId =
            Number(req.params.id);


        if (!Number.isFinite(appointmentId)) {

            return res.status(400).json({

                message:
                    "Invalid appointment ID."

            });

        }


        if (req.user.role !== "PATIENT") {

            return res.status(403).json({

                message:
                    "Only patients can cancel their appointments."

            });

        }


        const appointment =
            await prisma.appointment.findUnique({

                where: {

                    id: appointmentId

                }

            });


        if (!appointment) {

            return res.status(404).json({

                message:
                    "Appointment not found."

            });

        }


        if (
            appointment.patientId !==
            req.user.id
        ) {

            return res.status(403).json({

                message:
                    "You are not authorized to cancel this appointment."

            });

        }


        if (

            appointment.status !== "PENDING" &&

            appointment.status !== "CONFIRMED"

        ) {

            return res.status(400).json({

                message:
                    "This appointment cannot be cancelled."

            });

        }


        // ==================================================
        // CANCEL APPOINTMENT
        // ==================================================

        const cancelledAppointment =
            await prisma.appointment.update({

                where: {

                    id: appointmentId

                },

                data: {

                    status: "CANCELLED"

                },

                include: {

                    doctor: {

                        select: {

                            id: true,
                            name: true,
                            email: true

                        }

                    },

                    patient: {

                        select: {

                            id: true,
                            name: true,
                            email: true

                        }

                    },

                    medicalRecord: {

                        select: {

                            id: true,
                            diagnosis: true,
                            createdAt: true

                        }

                    }

                }

            });


        // ==================================================
        // NEW:
        // CREATE DOCTOR NOTIFICATION
        // ==================================================
        //
        // Notify the doctor that the patient cancelled
        // the appointment.
        // ==================================================

        try {

            await prisma.notification.create({

                data: {

                    userId: appointment.doctorId,

                    title: "Appointment Cancelled",

                    message:
                        `${cancelledAppointment.patient.name} has cancelled the appointment scheduled for ${cancelledAppointment.appointmentDate.toLocaleString()}. Appointment ID: ${appointment.id}`,

                    type: "APPOINTMENT",

                    isRead: false

                }

            });

        } catch (notificationError) {

            console.error(
                "Doctor cancellation notification error:",
                notificationError
            );

        }


        // ==================================================
        // RESPONSE
        // ==================================================

        return res.status(200).json({

            message:
                "Appointment cancelled successfully.",

            appointment:
                cancelledAppointment

        });

    } catch (error) {

        console.error(
            "Cancel appointment error:",
            error
        );

        return res.status(500).json({

            message:
                "Failed to cancel appointment."

        });

    }

};


// ==================================================
// EXPORT CONTROLLER FUNCTIONS
// ==================================================

module.exports = {

    createAppointment,

    getMyAppointments,

    getAppointmentById,

    updateAppointmentStatus,

    cancelAppointment

};