// ==================================================
// DOCTOR AVAILABILITY CONTROLLER
// ==================================================

const prisma = require("../prisma");


// ==================================================
// GET MY AVAILABILITY
// ==================================================
//
// GET /api/availability
//
// Returns the logged-in doctor's availability.
// ==================================================

const getMyAvailability = async (req, res) => {

    try {

        if (req.user.role !== "DOCTOR") {

            return res.status(403).json({
                message: "Only doctors can manage availability."
            });

        }

        const availability =
            await prisma.doctorAvailability.findMany({

                where: {
                    doctorId: req.user.id
                },

                orderBy: [
                    {
                        dayOfWeek: "asc"
                    },
                    {
                        startTime: "asc"
                    }
                ]

            });

        return res.status(200).json({
            availability
        });

    } catch (error) {

        console.error(
            "Get availability error:",
            error
        );

        return res.status(500).json({
            message: "Failed to retrieve availability."
        });

    }

};


// ==================================================
// GET DOCTOR WEEKLY AVAILABILITY
// ==================================================
//
// GET /api/availability/doctor/:doctorId
//
// Used by patients when booking an appointment.
//
// Returns the doctor's regular weekly working hours.
//
// Example response:
//
// {
//     doctorId: 5,
//     availability: [
//         {
//             dayOfWeek: 1,
//             startTime: "09:00",
//             endTime: "12:00"
//         },
//         {
//             dayOfWeek: 1,
//             startTime: "13:00",
//             endTime: "16:00"
//         }
//     ]
// }
//
// dayOfWeek:
// 0 = Sunday
// 1 = Monday
// 2 = Tuesday
// 3 = Wednesday
// 4 = Thursday
// 5 = Friday
// 6 = Saturday
//
// ==================================================

const getDoctorWeeklyAvailability = async (req, res) => {

    try {

        const doctorId =
            Number(req.params.doctorId);


        // ------------------------------------------
        // Validate doctor ID
        // ------------------------------------------

        if (!Number.isInteger(doctorId)) {

            return res.status(400).json({
                message: "Invalid doctor ID."
            });

        }


        // ------------------------------------------
        // Check that the doctor exists
        // ------------------------------------------

        const doctor =
            await prisma.user.findUnique({

                where: {
                    id: doctorId
                },

                select: {
                    id: true,
                    role: true,
                    status: true
                }

            });


        if (!doctor) {

            return res.status(404).json({
                message: "Doctor not found."
            });

        }


        // ------------------------------------------
        // Make sure selected user is a doctor
        // ------------------------------------------

        if (doctor.role !== "DOCTOR") {

            return res.status(400).json({
                message: "Selected user is not a doctor."
            });

        }


        // ------------------------------------------
        // Get doctor's weekly availability
        // ------------------------------------------

        const availability =
            await prisma.doctorAvailability.findMany({

                where: {

                    doctorId,

                    isActive: true

                },

                select: {

                    id: true,
                    dayOfWeek: true,
                    startTime: true,
                    endTime: true

                },

                orderBy: [

                    {
                        dayOfWeek: "asc"
                    },

                    {
                        startTime: "asc"
                    }

                ]

            });


        // ------------------------------------------
        // Return availability
        // ------------------------------------------

        return res.status(200).json({

            doctorId,

            availability

        });


    } catch (error) {

        console.error(
            "Get doctor weekly availability error:",
            error
        );

        return res.status(500).json({

            message:
                "Failed to retrieve doctor's availability."

        });

    }

};


// ==================================================
// ADD AVAILABILITY
// ==================================================
//
// POST /api/availability
//
// Doctor adds a working period.
//
// Example:
// Monday 09:00 - 12:00
// ==================================================

const addAvailability = async (req, res) => {

    try {

        if (req.user.role !== "DOCTOR") {

            return res.status(403).json({
                message: "Only doctors can manage availability."
            });

        }

        const {
            dayOfWeek,
            startTime,
            endTime
        } = req.body;

        if (
            dayOfWeek === undefined ||
            !startTime ||
            !endTime
        ) {

            return res.status(400).json({
                message:
                    "Day, start time and end time are required."
            });

        }

        const selectedDay = Number(dayOfWeek);

        if (
            !Number.isInteger(selectedDay) ||
            selectedDay < 0 ||
            selectedDay > 6
        ) {

            return res.status(400).json({
                message: "Invalid day of week."
            });

        }

        const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

        if (
            !timePattern.test(startTime) ||
            !timePattern.test(endTime)
        ) {

            return res.status(400).json({
                message:
                    "Time must be in HH:mm format."
            });

        }

        if (startTime >= endTime) {

            return res.status(400).json({
                message:
                    "Start time must be earlier than end time."
            });

        }

        const existingAvailability =
            await prisma.doctorAvailability.findMany({

                where: {

                    doctorId: req.user.id,

                    dayOfWeek: selectedDay,

                    isActive: true

                }

            });

        const newStart = startTime;
        const newEnd = endTime;

        const overlaps =
            existingAvailability.some(slot => {

                return (
                    newStart < slot.endTime &&
                    newEnd > slot.startTime
                );

            });

        if (overlaps) {

            return res.status(409).json({

                message:
                    "This availability overlaps with an existing time period."

            });

        }

        const availability =
            await prisma.doctorAvailability.create({

                data: {

                    doctorId: req.user.id,

                    dayOfWeek: selectedDay,

                    startTime,

                    endTime,

                    isActive: true

                }

            });

        return res.status(201).json({

            message:
                "Availability added successfully.",

            availability

        });

    } catch (error) {

        console.error(
            "Add availability error:",
            error
        );

        return res.status(500).json({

            message:
                "Failed to add availability."

        });

    }

};


// ==================================================
// DELETE AVAILABILITY
// ==================================================
//
// DELETE /api/availability/:id
//
// Doctor can delete their own availability.
// ==================================================

const deleteAvailability = async (req, res) => {

    try {

        if (req.user.role !== "DOCTOR") {

            return res.status(403).json({
                message: "Only doctors can manage availability."
            });

        }

        const availabilityId =
            Number(req.params.id);

        if (!Number.isInteger(availabilityId)) {

            return res.status(400).json({
                message: "Invalid availability ID."
            });

        }

        const availability =
            await prisma.doctorAvailability.findUnique({

                where: {
                    id: availabilityId
                }

            });

        if (!availability) {

            return res.status(404).json({
                message: "Availability not found."
            });

        }

        if (
            availability.doctorId !==
            req.user.id
        ) {

            return res.status(403).json({

                message:
                    "You are not authorized to delete this availability."

            });

        }

        await prisma.doctorAvailability.delete({

            where: {
                id: availabilityId
            }

        });

        return res.status(200).json({

            message:
                "Availability deleted successfully."

        });

    } catch (error) {

        console.error(
            "Delete availability error:",
            error
        );

        return res.status(500).json({

            message:
                "Failed to delete availability."

        });

    }

};


// ==================================================
// GET DOCTOR'S AVAILABLE TIME SLOTS
// ==================================================
//
// GET /api/availability/doctor/:doctorId?date=YYYY-MM-DD
//
// Used by patients when booking an appointment.
//
// It:
// 1. Finds the doctor's availability for that weekday.
// 2. Generates 30-minute appointment slots.
// 3. Checks which slots are already booked.
// 4. Returns both available and booked slots.
//
// Example:
//
// Monday availability:
// 09:00 - 12:00
//
// Generated slots:
//
// 09:00  Available
// 09:30  Available
// 10:00  Booked
// 10:30  Available
// 11:00  Available
// 11:30  Available
//
// ==================================================

const getDoctorSlots = async (req, res) => {

    try {

        const doctorId =
            Number(req.params.doctorId);

        const { date } = req.query;


        // ------------------------------------------
        // Validate doctor ID
        // ------------------------------------------

        if (!Number.isInteger(doctorId)) {

            return res.status(400).json({
                message: "Invalid doctor ID."
            });

        }


        // ------------------------------------------
        // Validate date
        // ------------------------------------------

        if (!date) {

            return res.status(400).json({
                message: "Date is required."
            });

        }


        // ------------------------------------------
        // Make sure date follows YYYY-MM-DD
        // ------------------------------------------

        const datePattern =
            /^\d{4}-\d{2}-\d{2}$/;

        if (!datePattern.test(date)) {

            return res.status(400).json({
                message:
                    "Date must be in YYYY-MM-DD format."
            });

        }


        // ------------------------------------------
        // Check that the doctor exists
        // ------------------------------------------

        const doctor =
            await prisma.user.findUnique({

                where: {
                    id: doctorId
                },

                select: {
                    id: true,
                    role: true,
                    status: true
                }

            });


        if (!doctor) {

            return res.status(404).json({
                message: "Doctor not found."
            });

        }


        if (doctor.role !== "DOCTOR") {

            return res.status(400).json({
                message: "Selected user is not a doctor."
            });

        }


        // ------------------------------------------
        // Get weekday
        // ------------------------------------------
        //
        // JavaScript:
        //
        // Sunday    = 0
        // Monday    = 1
        // Tuesday   = 2
        // Wednesday = 3
        // Thursday  = 4
        // Friday    = 5
        // Saturday  = 6
        //
        // This matches our Prisma model.
        // ------------------------------------------

        const selectedDate =
            new Date(`${date}T00:00:00`);

        if (Number.isNaN(selectedDate.getTime())) {

            return res.status(400).json({
                message: "Invalid date."
            });

        }

        const dayOfWeek =
            selectedDate.getDay();


        // ------------------------------------------
        // Get doctor's availability for this day
        // ------------------------------------------

        const availability =
            await prisma.doctorAvailability.findMany({

                where: {

                    doctorId,

                    dayOfWeek,

                    isActive: true

                },

                orderBy: {
                    startTime: "asc"
                }

            });


        // ------------------------------------------
        // If doctor doesn't work on this day
        // ------------------------------------------

        if (availability.length === 0) {

            return res.status(200).json({

                date,

                dayOfWeek,

                slots: []

            });

        }


        // ------------------------------------------
        // Get existing appointments for this doctor
        // on this date.
        // ------------------------------------------

        const startOfDay =
            new Date(`${date}T00:00:00`);

        const endOfDay =
            new Date(`${date}T23:59:59.999`);


        const appointments =
            await prisma.appointment.findMany({

                where: {

                    doctorId,

                    appointmentDate: {

                        gte: startOfDay,

                        lte: endOfDay

                    },

                    // Cancelled appointments should
                    // not block a time slot.

                    status: {
                        not: "CANCELLED"
                    }

                },

                select: {

                    appointmentDate: true

                }

            });


        // ------------------------------------------
        // Convert booked appointments to HH:mm
        // ------------------------------------------

        const bookedTimes =
            new Set(

                appointments.map(appointment => {

                    const appointmentDate =
                        new Date(
                            appointment.appointmentDate
                        );

                    const hours =
                        String(
                            appointmentDate.getHours()
                        ).padStart(2, "0");

                    const minutes =
                        String(
                            appointmentDate.getMinutes()
                        ).padStart(2, "0");

                    return `${hours}:${minutes}`;

                })

            );


        // ------------------------------------------
        // Generate 30-minute slots
        // ------------------------------------------

        const slots = [];


        availability.forEach(period => {

            let currentMinutes =
                timeToMinutes(period.startTime);

            const endMinutes =
                timeToMinutes(period.endTime);


            while (
                currentMinutes + 30 <=
                endMinutes
            ) {

                const time =
                    minutesToTime(currentMinutes);


                slots.push({

                    time,

                    available:
                        !bookedTimes.has(time)

                });


                currentMinutes += 30;

            }

        });


        // ------------------------------------------
        // Return slots
        // ------------------------------------------

        return res.status(200).json({

            date,

            dayOfWeek,

            slots

        });


    } catch (error) {

        console.error(
            "Get doctor slots error:",
            error
        );

        return res.status(500).json({

            message:
                "Failed to retrieve available time slots."

        });

    }

};


// ==================================================
// HELPER: HH:mm → minutes
// ==================================================

const timeToMinutes = (time) => {

    const [hours, minutes] =
        time.split(":").map(Number);

    return (
        hours * 60 +
        minutes
    );

};


// ==================================================
// HELPER: minutes → HH:mm
// ==================================================

const minutesToTime = (minutes) => {

    const hours =
        Math.floor(minutes / 60);

    const remainingMinutes =
        minutes % 60;

    return (
        String(hours).padStart(2, "0") +
        ":" +
        String(remainingMinutes).padStart(2, "0")
    );

};


// ==================================================
// EXPORT CONTROLLER FUNCTIONS
// ==================================================

module.exports = {

    getMyAvailability,

    getDoctorWeeklyAvailability,

    addAvailability,

    deleteAvailability,

    getDoctorSlots

};