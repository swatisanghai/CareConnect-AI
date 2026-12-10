import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PersonIcon from "@mui/icons-material/Person";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import NotesIcon from "@mui/icons-material/Notes";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";


function NewAppointment() {

    const navigate = useNavigate();

    const { token } = useAuth();


    // --------------------------------------------------
    // STATE
    // --------------------------------------------------

    const [doctors, setDoctors] = useState([]);

    const [doctorId, setDoctorId] = useState("");

    const [appointmentDate, setAppointmentDate] = useState("");

    const [appointmentTime, setAppointmentTime] = useState("");

    const [reason, setReason] = useState("");

    const [doctorAvailability, setDoctorAvailability] =
        useState([]);

    const [slots, setSlots] = useState([]);

    const [loadingDoctors, setLoadingDoctors] =
        useState(true);

    const [loadingAvailability, setLoadingAvailability] =
        useState(false);

    const [loadingSlots, setLoadingSlots] =
        useState(false);

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] = useState("");

    const [success, setSuccess] = useState("");


    // --------------------------------------------------
    // GET DOCTORS
    // --------------------------------------------------

    useEffect(() => {

        const fetchDoctors = async () => {

            try {

                setLoadingDoctors(true);
                setError("");

                const response = await api.get(
                    "/users/doctors",
                    {
                        headers: {
                            Authorization:
                                `Bearer ${token}`
                        }
                    }
                );

                setDoctors(
                    response.data.doctors || []
                );

            } catch (error) {

                console.error(
                    "Error fetching doctors:",
                    error
                );

                setError(
                    error.response?.data?.message ||
                    "Unable to load doctors."
                );

            } finally {

                setLoadingDoctors(false);

            }

        };


        if (token) {
            fetchDoctors();
        }

    }, [token]);


    // --------------------------------------------------
    // GET SELECTED DOCTOR'S WEEKLY AVAILABILITY
    // --------------------------------------------------
    //
    // This runs whenever the patient selects
    // a doctor.
    //
    // It retrieves the doctor's regular working
    // days and hours.
    //
    // Example:
    //
    // Monday 09:00 - 12:00
    // Monday 13:00 - 16:00
    // Wednesday 10:00 - 15:00
    //
    // --------------------------------------------------

    useEffect(() => {

        const fetchDoctorAvailability = async () => {

            if (!doctorId) {

                setDoctorAvailability([]);
                setAppointmentDate("");
                setAppointmentTime("");
                setSlots([]);

                return;

            }


            try {

                setLoadingAvailability(true);

                setError("");

                // Clear previous date/time when
                // changing doctors.

                setAppointmentDate("");
                setAppointmentTime("");
                setSlots([]);


                const response = await api.get(

                    `/availability/doctor/${doctorId}/weekly`,

                    {
                        headers: {
                            Authorization:
                                `Bearer ${token}`
                        }
                    }

                );


                setDoctorAvailability(
                    response.data.availability || []
                );


            } catch (error) {

                console.error(
                    "Error fetching doctor availability:",
                    error
                );

                setDoctorAvailability([]);

                setError(
                    error.response?.data?.message ||
                    "Unable to load doctor's availability."
                );

            } finally {

                setLoadingAvailability(false);

            }

        };


        if (token) {
            fetchDoctorAvailability();
        }

    }, [doctorId, token]);


    // --------------------------------------------------
    // GET TIME SLOTS FOR SELECTED DATE
    // --------------------------------------------------
    //
    // This runs whenever the patient selects a date.
    //
    // Backend returns:
    //
    // 09:00 Available
    // 09:30 Available
    // 10:00 Booked
    // 10:30 Available
    //
    // --------------------------------------------------

    useEffect(() => {

        const fetchSlots = async () => {

            if (!doctorId || !appointmentDate) {

                setSlots([]);
                setAppointmentTime("");

                return;

            }


            try {

                setLoadingSlots(true);

                setError("");

                setAppointmentTime("");


                const response = await api.get(

                    `/availability/doctor/${doctorId}?date=${appointmentDate}`,

                    {
                        headers: {
                            Authorization:
                                `Bearer ${token}`
                        }
                    }

                );


                setSlots(
                    response.data.slots || []
                );


            } catch (error) {

                console.error(
                    "Error fetching time slots:",
                    error
                );

                setSlots([]);

                setError(
                    error.response?.data?.message ||
                    "Unable to load appointment times."
                );

            } finally {

                setLoadingSlots(false);

            }

        };


        if (token) {
            fetchSlots();
        }

    }, [doctorId, appointmentDate, token]);


    // --------------------------------------------------
    // CHECK WHETHER SELECTED DATE IS A WORKING DAY
    // --------------------------------------------------

    const isDoctorAvailableOnDate = (date) => {

        if (!date) {
            return false;
        }


        // Add T00:00:00 so JavaScript interprets
        // the date consistently in local time.

        const selectedDate =
            new Date(`${date}T00:00:00`);


        const dayOfWeek =
            selectedDate.getDay();


        return doctorAvailability.some(
            availability =>
                availability.dayOfWeek === dayOfWeek
        );

    };


    // --------------------------------------------------
    // HANDLE DATE CHANGE
    // --------------------------------------------------

    const handleDateChange = (event) => {

        const selectedDate =
            event.target.value;


        setError("");

        setAppointmentTime("");

        setSlots([]);


        if (!selectedDate) {

            setAppointmentDate("");

            return;

        }


        // ----------------------------------------------
        // Check whether doctor works on this weekday
        // ----------------------------------------------

        if (
            !isDoctorAvailableOnDate(selectedDate)
        ) {

            setAppointmentDate("");

            setError(
                "The selected doctor is not available on this day. Please choose another date."
            );

            return;

        }


        setAppointmentDate(selectedDate);

    };


    // --------------------------------------------------
    // HANDLE TIME SLOT SELECTION
    // --------------------------------------------------

    const handleTimeSelection = (time, available) => {

        if (!available || submitting) {
            return;
        }

        setError("");

        setAppointmentTime(time);

    };


    // --------------------------------------------------
    // SUBMIT APPOINTMENT
    // --------------------------------------------------

    const handleSubmit = async (event) => {

        event.preventDefault();

        setError("");
        setSuccess("");


        // ----------------------------------------------
        // VALIDATION
        // ----------------------------------------------

        if (!doctorId) {

            setError("Please select a doctor.");
            return;

        }


        if (!appointmentDate) {

            setError(
                "Please select an appointment date."
            );

            return;

        }


        if (!appointmentTime) {

            setError(
                "Please select an appointment time."
            );

            return;

        }


        // ----------------------------------------------
        // Make sure selected date is still a
        // working day for this doctor.
        // ----------------------------------------------

        if (
            !isDoctorAvailableOnDate(
                appointmentDate
            )
        ) {

            setError(
                "The selected doctor is not available on this day."
            );

            return;

        }


        // ----------------------------------------------
        // Make sure selected time exists in the
        // currently loaded slots.
        // ----------------------------------------------

        const selectedSlot =
            slots.find(
                slot =>
                    slot.time === appointmentTime
            );


        if (!selectedSlot) {

            setError(
                "Please select a valid appointment time."
            );

            return;

        }


        if (!selectedSlot.available) {

            setError(
                "This appointment time is no longer available. Please select another time."
            );

            return;

        }


        // ----------------------------------------------
        // COMBINE DATE + TIME
        // ----------------------------------------------

        const appointmentDateTime =
            `${appointmentDate}T${appointmentTime}`;


        try {

            setSubmitting(true);


            // ------------------------------------------
            // CREATE APPOINTMENT
            // ------------------------------------------

            await api.post(

                "/appointments",

                {
                    doctorId: Number(doctorId),

                    appointmentDate:
                        appointmentDateTime,

                    reason:
                        reason.trim() || null
                },

                {
                    headers: {
                        Authorization:
                            `Bearer ${token}`
                    }
                }

            );


            // ------------------------------------------
            // SUCCESS
            // ------------------------------------------

            setSuccess(
                "Appointment booked successfully."
            );


            // Return to appointments page
            // after a short delay.

            setTimeout(() => {

                navigate("/appointments");

            }, 1000);


        } catch (error) {

            console.error(
                "Error creating appointment:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Unable to book appointment."
            );

        } finally {

            setSubmitting(false);

        }

    };


    // --------------------------------------------------
    // UI
    // --------------------------------------------------

    return (

        <div className="min-h-screen bg-gray-100">


            {/* ==================================================
                HEADER
            ================================================== */}

            <header className="bg-white shadow-sm">

                <div className="max-w-5xl mx-auto px-6 py-4">

                    <div className="flex items-center justify-between">


                        {/* ------------------------------------------
                            TITLE
                        ------------------------------------------ */}

                        <div className="flex items-center gap-3">

                            <div
                                className="
                                    bg-blue-600
                                    text-white
                                    p-2
                                    rounded-lg
                                "
                            >

                                <CalendarMonthIcon />

                            </div>


                            <div>

                                <h1
                                    className="
                                        text-xl
                                        font-bold
                                        text-gray-800
                                    "
                                >

                                    Book an Appointment

                                </h1>

                                <p
                                    className="
                                        text-xs
                                        text-gray-500
                                    "
                                >

                                    Schedule your healthcare visit

                                </p>

                            </div>

                        </div>


                        {/* ------------------------------------------
                            BACK BUTTON
                        ------------------------------------------ */}

                        <button

                            onClick={() =>
                                navigate("/appointments")
                            }

                            className="
                                flex
                                items-center
                                gap-2
                                px-4
                                py-2
                                text-gray-600
                                hover:text-blue-600
                                hover:bg-blue-50
                                rounded-lg
                                transition
                            "

                        >

                            <ArrowBackIcon
                                fontSize="small"
                            />

                            <span className="hidden sm:inline">

                                Appointments

                            </span>

                        </button>

                    </div>

                </div>

            </header>


            {/* ==================================================
                MAIN CONTENT
            ================================================== */}

            <main className="max-w-3xl mx-auto px-6 py-10">


                {/* ------------------------------------------
                    INTRO
                ------------------------------------------ */}

                <div className="mb-8">

                    <h2
                        className="
                            text-3xl
                            font-bold
                            text-gray-800
                        "
                    >

                        Schedule a Visit

                    </h2>

                    <p
                        className="
                            text-gray-500
                            mt-2
                        "
                    >

                        Choose your doctor and preferred
                        appointment time.

                    </p>

                </div>


                {/* ==================================================
                    ERROR
                ================================================== */}

                {error && (

                    <div
                        className="
                            mb-6
                            p-4
                            bg-red-100
                            border
                            border-red-300
                            text-red-700
                            rounded-lg
                        "
                    >

                        {error}

                    </div>

                )}


                {/* ==================================================
                    SUCCESS
                ================================================== */}

                {success && (

                    <div
                        className="
                            mb-6
                            p-4
                            bg-green-100
                            border
                            border-green-300
                            text-green-700
                            rounded-lg
                        "
                    >

                        {success}

                    </div>

                )}


                {/* ==================================================
                    FORM CARD
                ================================================== */}

                <form

                    onSubmit={handleSubmit}

                    className="
                        bg-white
                        rounded-2xl
                        shadow-sm
                        border
                        border-gray-100
                        p-8
                    "

                >


                    {/* ==================================================
                        DOCTOR
                    ================================================== */}

                    <div className="mb-6">

                        <label
                            className="
                                flex
                                items-center
                                gap-2
                                text-sm
                                font-semibold
                                text-gray-700
                                mb-2
                            "
                        >

                            <PersonIcon
                                fontSize="small"
                                className="text-gray-400"
                            />

                            Doctor

                        </label>


                        <select

                            value={doctorId}

                            onChange={(event) =>
                                setDoctorId(
                                    event.target.value
                                )
                            }

                            disabled={
                                loadingDoctors ||
                                submitting
                            }

                            className="
                                w-full
                                border
                                border-gray-300
                                rounded-lg
                                px-4
                                py-3
                                text-gray-700
                                focus:outline-none
                                focus:ring-2
                                focus:ring-blue-500
                            "

                        >

                            <option value="">

                                {loadingDoctors
                                    ? "Loading doctors..."
                                    : "Select a doctor"
                                }

                            </option>


                            {doctors.map((doctor) => (

                                <option
                                    key={doctor.id}
                                    value={doctor.id}
                                >

                                    {doctor.name}

                                </option>

                            ))}

                        </select>

                    </div>


                    {/* ==================================================
                        DATE
                    ================================================== */}

                    <div className="mb-6">

                        <label
                            className="
                                flex
                                items-center
                                gap-2
                                text-sm
                                font-semibold
                                text-gray-700
                                mb-2
                            "
                        >

                            <CalendarMonthIcon
                                fontSize="small"
                                className="text-gray-400"
                            />

                            Appointment Date

                        </label>


                        <input

                            type="date"

                            value={appointmentDate}

                            min={
                                new Date()
                                    .toISOString()
                                    .split("T")[0]
                            }

                            onChange={
                                handleDateChange
                            }

                            disabled={
                                submitting ||
                                !doctorId ||
                                loadingAvailability
                            }

                            className="
                                w-full
                                border
                                border-gray-300
                                rounded-lg
                                px-4
                                py-3
                                text-gray-700
                                focus:outline-none
                                focus:ring-2
                                focus:ring-blue-500
                                disabled:bg-gray-100
                                disabled:cursor-not-allowed
                            "

                        />


                        {/* ------------------------------------------
                            DATE HELPER MESSAGE
                        ------------------------------------------ */}

                        {!doctorId && (

                            <p
                                className="
                                    text-xs
                                    text-gray-500
                                    mt-2
                                "
                            >

                                Please select a doctor first.

                            </p>

                        )}


                        {doctorId &&
                            !loadingAvailability &&
                            doctorAvailability.length === 0 && (

                                <p
                                    className="
                                        text-xs
                                        text-red-600
                                        mt-2
                                    "
                                >

                                    This doctor currently has
                                    no availability set.

                                </p>

                            )}


                        {doctorId &&
                            loadingAvailability && (

                                <p
                                    className="
                                        text-xs
                                        text-gray-500
                                        mt-2
                                    "
                                >

                                    Loading doctor's availability...

                                </p>

                            )}

                    </div>


                    {/* ==================================================
                        TIME SLOTS
                    ================================================== */}

                    <div className="mb-6">

                        <label
                            className="
                                flex
                                items-center
                                gap-2
                                text-sm
                                font-semibold
                                text-gray-700
                                mb-2
                            "
                        >

                            <AccessTimeIcon
                                fontSize="small"
                                className="text-gray-400"
                            />

                            Appointment Time

                        </label>


                        {/* ------------------------------------------
                            No doctor selected
                        ------------------------------------------ */}

                        {!doctorId && (

                            <div
                                className="
                                    border
                                    border-gray-200
                                    rounded-lg
                                    p-4
                                    text-sm
                                    text-gray-500
                                    bg-gray-50
                                "
                            >

                                Select a doctor first.

                            </div>

                        )}


                        {/* ------------------------------------------
                            Doctor selected but no date
                        ------------------------------------------ */}

                        {doctorId &&
                            !appointmentDate &&
                            !loadingAvailability && (

                                <div
                                    className="
                                        border
                                        border-gray-200
                                        rounded-lg
                                        p-4
                                        text-sm
                                        text-gray-500
                                        bg-gray-50
                                    "
                                >

                                    Select an available date
                                    to see appointment times.

                                </div>

                            )}


                        {/* ------------------------------------------
                            Loading slots
                        ------------------------------------------ */}

                        {appointmentDate &&
                            loadingSlots && (

                                <div
                                    className="
                                        border
                                        border-gray-200
                                        rounded-lg
                                        p-4
                                        text-sm
                                        text-gray-500
                                        bg-gray-50
                                    "
                                >

                                    Loading available times...

                                </div>

                            )}


                        {/* ------------------------------------------
                            No slots
                        ------------------------------------------ */}

                        {appointmentDate &&
                            !loadingSlots &&
                            slots.length === 0 && (

                                <div
                                    className="
                                        border
                                        border-yellow-200
                                        rounded-lg
                                        p-4
                                        text-sm
                                        text-yellow-700
                                        bg-yellow-50
                                    "
                                >

                                    No appointment times are
                                    available for this date.

                                </div>

                            )}


                        {/* ------------------------------------------
                            TIME SLOT BUTTONS
                        ------------------------------------------ */}

                        {appointmentDate &&
                            !loadingSlots &&
                            slots.length > 0 && (

                                <div>

                                    <div
                                        className="
                                            grid
                                            grid-cols-2
                                            sm:grid-cols-3
                                            gap-3
                                        "
                                    >

                                        {slots.map((slot) => (

                                            <button

                                                key={slot.time}

                                                type="button"

                                                disabled={
                                                    !slot.available ||
                                                    submitting
                                                }

                                                onClick={() =>
                                                    handleTimeSelection(
                                                        slot.time,
                                                        slot.available
                                                    )
                                                }

                                                className={`
                                                    px-4
                                                    py-3
                                                    rounded-lg
                                                    border
                                                    font-semibold
                                                    text-sm
                                                    transition

                                                    ${
                                                        !slot.available
                                                            ? `
                                                                bg-gray-100
                                                                border-gray-200
                                                                text-gray-400
                                                                cursor-not-allowed
                                                              `
                                                            : appointmentTime ===
                                                              slot.time
                                                            ? `
                                                                bg-blue-600
                                                                border-blue-600
                                                                text-white
                                                                shadow-sm
                                                              `
                                                            : `
                                                                bg-white
                                                                border-blue-200
                                                                text-blue-700
                                                                hover:bg-blue-50
                                                                hover:border-blue-400
                                                              `
                                                    }
                                                `}

                                            >

                                                {slot.available
                                                    ? slot.time
                                                    : `${slot.time} - Booked`
                                                }

                                            </button>

                                        ))}

                                    </div>


                                    {/* --------------------------------------
                                        SELECTED TIME
                                    -------------------------------------- */}

                                    {appointmentTime && (

                                        <p
                                            className="
                                                text-sm
                                                text-blue-600
                                                mt-3
                                                font-medium
                                            "
                                        >

                                            Selected time:
                                            {" "}
                                            {appointmentTime}

                                        </p>

                                    )}

                                </div>

                            )}

                    </div>


                    {/* ==================================================
                        REASON
                    ================================================== */}

                    <div className="mb-8">

                        <label
                            className="
                                flex
                                items-center
                                gap-2
                                text-sm
                                font-semibold
                                text-gray-700
                                mb-2
                            "
                        >

                            <NotesIcon
                                fontSize="small"
                                className="text-gray-400"
                            />

                            Reason for Visit

                        </label>


                        <textarea

                            value={reason}

                            onChange={(event) =>
                                setReason(
                                    event.target.value
                                )
                            }

                            disabled={submitting}

                            rows="4"

                            placeholder="
                                Briefly describe the reason
                                for your appointment...
                            "

                            className="
                                w-full
                                border
                                border-gray-300
                                rounded-lg
                                px-4
                                py-3
                                text-gray-700
                                resize-none
                                focus:outline-none
                                focus:ring-2
                                focus:ring-blue-500
                            "

                        />

                    </div>


                    {/* ==================================================
                        BUTTONS
                    ================================================== */}

                    <div
                        className="
                            flex
                            flex-col-reverse
                            sm:flex-row
                            sm:justify-end
                            gap-3
                        "
                    >

                        <button

                            type="button"

                            onClick={() =>
                                navigate("/appointments")
                            }

                            disabled={submitting}

                            className="
                                px-5
                                py-3
                                rounded-lg
                                border
                                border-gray-300
                                text-gray-700
                                font-semibold
                                hover:bg-gray-50
                                transition
                            "

                        >

                            Cancel

                        </button>


                        <button

                            type="submit"

                            disabled={
                                submitting ||
                                loadingDoctors ||
                                loadingAvailability ||
                                loadingSlots ||
                                !appointmentTime
                            }

                            className="
                                px-6
                                py-3
                                rounded-lg
                                bg-blue-600
                                text-white
                                font-semibold
                                hover:bg-blue-700
                                disabled:opacity-50
                                disabled:cursor-not-allowed
                                transition
                            "

                        >

                            {submitting
                                ? "Booking..."
                                : "Book Appointment"
                            }

                        </button>

                    </div>

                </form>

            </main>

        </div>

    );

}


export default NewAppointment;
