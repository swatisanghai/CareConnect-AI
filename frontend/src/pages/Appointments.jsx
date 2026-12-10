import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

// ==================================================
// MATERIAL UI ICONS
// ==================================================

import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PersonIcon from "@mui/icons-material/Person";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import VisibilityIcon from "@mui/icons-material/Visibility";
import AddIcon from "@mui/icons-material/Add";
import CancelIcon from "@mui/icons-material/Cancel";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import MedicalInformationIcon from "@mui/icons-material/MedicalInformation";


// ==================================================
// APPOINTMENTS COMPONENT
// ==================================================

function Appointments() {

    // ==================================================
    // AUTHENTICATION
    // ==================================================

    const { token, user } = useAuth();


    // ==================================================
    // NAVIGATION
    // ==================================================

    const navigate = useNavigate();


    // ==================================================
    // STATE
    // ==================================================

    const [appointments, setAppointments] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [actionLoading, setActionLoading] = useState(null);


    // ==================================================
    // GET APPOINTMENTS
    // ==================================================

    useEffect(() => {

        const fetchAppointments = async () => {

            try {

                setLoading(true);

                setError("");


                const response = await api.get(
                    "/appointments",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );


                // --------------------------------------------------
                // DEBUG - CHECK API RESPONSE
                // --------------------------------------------------

                console.log(
                    "Appointments received from API:",
                    response.data.appointments
                );


                setAppointments(
                    response.data.appointments || []
                );


            } catch (error) {

                console.error(
                    "Error fetching appointments:",
                    error
                );


                setError(
                    error.response?.data?.message ||
                    "Unable to load appointments."
                );


            } finally {

                setLoading(false);

            }

        };


        if (token && user) {

            fetchAppointments();

        }

    }, [token, user]);


    // ==================================================
    // FORMAT DATE
    // ==================================================

    const formatDate = (date) => {

        if (!date) {

            return "Not available";

        }


        return new Date(date).toLocaleDateString(
            "en-CA",
            {
                year: "numeric",
                month: "long",
                day: "numeric"
            }
        );

    };


    // ==================================================
    // FORMAT TIME
    // ==================================================

    const formatTime = (date) => {

        if (!date) {

            return "Not available";

        }


        return new Date(date).toLocaleTimeString(
            "en-CA",
            {
                hour: "numeric",
                minute: "2-digit"
            }
        );

    };


    // ==================================================
    // STATUS STYLE
    // ==================================================

    const getStatusStyle = (status) => {

        switch (status) {

            case "CONFIRMED":

                return "bg-green-100 text-green-700 border border-green-200";


            case "COMPLETED":

                return "bg-blue-100 text-blue-700 border border-blue-200";


            case "CANCELLED":

                return "bg-red-100 text-red-700 border border-red-200";


            case "PENDING":

                return "bg-yellow-100 text-yellow-700 border border-yellow-200";


            default:

                return "bg-gray-100 text-gray-700 border border-gray-200";

        }

    };


    // ==================================================
    // STATUS LABEL
    // ==================================================

    const getStatusLabel = (status) => {

        switch (status) {

            case "CONFIRMED":

                return "Confirmed";


            case "COMPLETED":

                return "Completed";


            case "CANCELLED":

                return "Cancelled";


            case "PENDING":

                return "Pending";


            default:

                return status || "Pending";

        }

    };


    // ==================================================
    // VIEW APPOINTMENT
    // ==================================================

    const handleViewAppointment = (appointmentId) => {

        navigate(
            `/appointments/${appointmentId}`
        );

    };


    // ==================================================
    // CREATE NEW APPOINTMENT
    // ==================================================

    const handleNewAppointment = () => {

        navigate("/appointments/new");

    };


    // ==================================================
    // CREATE MEDICAL RECORD
    // ==================================================

    const handleCreateMedicalRecord = (appointmentId) => {

        navigate(
            `/medical-records/create/${appointmentId}`
        );

    };


    // ==================================================
    // CANCEL APPOINTMENT - PATIENT
    // ==================================================

    const handleCancelAppointment = async (appointmentId) => {

        const confirmed =
            window.confirm(
                "Are you sure you want to cancel this appointment?"
            );


        if (!confirmed) {

            return;

        }


        try {

            setActionLoading(appointmentId);

            setError("");


            await api.patch(
                `/appointments/${appointmentId}/cancel`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );


            // ------------------------------------------
            // REFRESH APPOINTMENTS
            // ------------------------------------------

            const response = await api.get(
                "/appointments",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );


            console.log(
                "Appointments after cancellation:",
                response.data.appointments
            );


            setAppointments(
                response.data.appointments || []
            );


        } catch (error) {

            console.error(
                "Error cancelling appointment:",
                error
            );


            setError(
                error.response?.data?.message ||
                "Unable to cancel appointment."
            );


        } finally {

            setActionLoading(null);

        }

    };


    // ==================================================
    // UPDATE APPOINTMENT STATUS - DOCTOR
    // ==================================================

    const handleUpdateStatus = async (
        appointmentId,
        status
    ) => {

        try {

            setActionLoading(appointmentId);

            setError("");


            await api.patch(
                `/appointments/${appointmentId}/status`,
                {
                    status: status
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );


            // ------------------------------------------
            // REFRESH APPOINTMENTS
            // ------------------------------------------

            const response = await api.get(
                "/appointments",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );


            console.log(
                "Appointments after status update:",
                response.data.appointments
            );


            setAppointments(
                response.data.appointments || []
            );


        } catch (error) {

            console.error(
                "Error updating appointment:",
                error
            );


            setError(
                error.response?.data?.message ||
                "Unable to update appointment."
            );


        } finally {

            setActionLoading(null);

        }

    };


    // ==================================================
    // LOADING
    // ==================================================

    if (loading) {

        return (

            <div className="min-h-screen bg-gray-100 flex items-center justify-center">

                <div className="bg-white rounded-2xl shadow-sm p-10 text-center">

                    <div className="flex justify-center mb-4">

                        <div className="bg-blue-100 text-blue-600 p-4 rounded-full">

                            <CalendarMonthIcon
                                sx={{ fontSize: 40 }}
                            />

                        </div>

                    </div>


                    <p className="text-gray-500">

                        Loading appointments...

                    </p>

                </div>

            </div>

        );

    }


    // ==================================================
    // MAIN UI
    // ==================================================

    return (

        <div className="min-h-screen bg-gray-100">


            {/* ==================================================
                HEADER
            ================================================== */}

            <header className="bg-white shadow-sm">

                <div className="max-w-7xl mx-auto px-6 py-4">

                    <div className="flex items-center justify-between">


                        {/* ------------------------------------------
                            TITLE
                        ------------------------------------------- */}

                        <div className="flex items-center gap-3">

                            <div className="bg-blue-600 text-white p-2 rounded-lg">

                                <CalendarMonthIcon />

                            </div>


                            <div>

                                <h1 className="text-xl font-bold text-gray-800">

                                    Appointments

                                </h1>


                                <p className="text-xs text-gray-500">

                                    {user?.role === "DOCTOR"
                                        ? "Manage your patient appointments"
                                        : "View and manage your appointments"
                                    }

                                </p>

                            </div>

                        </div>


                        {/* ------------------------------------------
                            DASHBOARD BUTTON
                        ------------------------------------------- */}

                        <button

                            onClick={() =>
                                navigate("/dashboard")
                            }

                            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"

                        >

                            <ArrowBackIcon
                                fontSize="small"
                            />

                            <span className="hidden sm:inline">

                                Dashboard

                            </span>

                        </button>

                    </div>

                </div>

            </header>


            {/* ==================================================
                MAIN CONTENT
            ================================================== */}

            <main className="max-w-7xl mx-auto px-6 py-10">


                {/* ==================================================
                    PAGE TITLE + ACTION
                ================================================== */}

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">


                    <div>

                        <h2 className="text-3xl font-bold text-gray-800">

                            {user?.role === "DOCTOR"
                                ? "Patient Appointments"
                                : "My Appointments"
                            }

                        </h2>


                        <p className="text-gray-500 mt-2">

                            {user?.role === "DOCTOR"
                                ? "View and manage appointments scheduled with you."
                                : "View your upcoming and previous appointments."
                            }

                        </p>

                    </div>


                    {/* ------------------------------------------
                        NEW APPOINTMENT - PATIENT ONLY
                    ------------------------------------------- */}

                    {user?.role === "PATIENT" && (

                        <button

                            onClick={handleNewAppointment}

                            className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"

                        >

                            <AddIcon
                                fontSize="small"
                            />

                            Book New Appointment

                        </button>

                    )}

                </div>


                {/* ==================================================
                    ERROR
                ================================================== */}

                {error && (

                    <div className="mb-6 p-4 bg-red-100 border border-red-300 text-red-700 rounded-lg">

                        {error}

                    </div>

                )}


                {/* ==================================================
                    NO APPOINTMENTS
                ================================================== */}

                {appointments.length === 0 && (

                    <div className="bg-white rounded-2xl shadow-sm p-12 text-center">

                        <div className="flex justify-center mb-5">

                            <div className="bg-blue-100 text-blue-600 p-5 rounded-full">

                                <EventAvailableIcon
                                    sx={{ fontSize: 45 }}
                                />

                            </div>

                        </div>


                        <h3 className="text-xl font-semibold text-gray-800">

                            No appointments found

                        </h3>


                        <p className="text-gray-500 mt-2">

                            {user?.role === "PATIENT"
                                ? "You do not have any appointments yet."
                                : "You do not have any patient appointments yet."
                            }

                        </p>


                        {user?.role === "PATIENT" && (

                            <button

                                onClick={handleNewAppointment}

                                className="mt-6 inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"

                            >

                                <AddIcon
                                    fontSize="small"
                                />

                                Book New Appointment

                            </button>

                        )}

                    </div>

                )}


                {/* ==================================================
                    APPOINTMENT LIST
                ================================================== */}

                {appointments.length > 0 && (

                    <div className="space-y-5">

                        {appointments.map(
                            (appointment) => (

                                <div

                                    key={appointment.id}

                                    className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 hover:border-blue-200 transition"

                                >

                                    {/* ==================================================
                                        APPOINTMENT INFORMATION GRID
                                    ================================================== */}

                                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-6">


                                        {/* ==================================================
                                            PERSON INFORMATION
                                        ================================================== */}

                                        <div className="flex items-start gap-4 xl:col-span-1">

                                            <div className="bg-blue-100 text-blue-600 p-3 rounded-xl shrink-0">

                                                <PersonIcon />

                                            </div>


                                            <div className="min-w-0">

                                                <p className="text-xs text-gray-500">

                                                    {user?.role === "DOCTOR"
                                                        ? "Patient"
                                                        : "Doctor"
                                                    }

                                                </p>


                                                <p className="font-semibold text-gray-800 text-lg wrap-break-words">

                                                    {user?.role === "DOCTOR"
                                                        ? appointment.patient?.name || "Unknown Patient"
                                                        : appointment.doctor?.name || "Unknown Doctor"
                                                    }

                                                </p>


                                                <p className="text-sm text-gray-500 break-all">

                                                    {user?.role === "DOCTOR"
                                                        ? appointment.patient?.email || "No email available"
                                                        : appointment.doctor?.email || "No email available"
                                                    }

                                                </p>

                                            </div>

                                        </div>


                                        {/* ==================================================
                                            DATE
                                        ================================================== */}

                                        <div className="flex items-start gap-3">

                                            <CalendarMonthIcon
                                                className="text-gray-400 shrink-0"
                                            />

                                            <div>

                                                <p className="text-xs text-gray-500">

                                                    Date

                                                </p>


                                                <p className="font-medium text-gray-800">

                                                    {formatDate(
                                                        appointment.appointmentDate
                                                    )}

                                                </p>

                                            </div>

                                        </div>


                                        {/* ==================================================
                                            TIME
                                        ================================================== */}

                                        <div className="flex items-start gap-3">

                                            <AccessTimeIcon
                                                className="text-gray-400 shrink-0"
                                            />

                                            <div>

                                                <p className="text-xs text-gray-500">

                                                    Time

                                                </p>


                                                <p className="font-medium text-gray-800">

                                                    {formatTime(
                                                        appointment.appointmentDate
                                                    )}

                                                </p>

                                            </div>

                                        </div>


                                        {/* ==================================================
                                            STATUS
                                        ================================================== */}

                                        <div>

                                            <p className="text-xs text-gray-500 mb-2">

                                                Appointment Status

                                            </p>


                                            <span

                                                className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap ${getStatusStyle(
                                                    appointment.status
                                                )}`}

                                            >

                                                {getStatusLabel(
                                                    appointment.status
                                                )}

                                            </span>

                                        </div>


                                        {/* ==================================================
                                            ACTIONS
                                        ================================================== */}

                                        <div className="flex flex-wrap items-center gap-2 md:col-span-2 xl:col-span-1 xl:justify-end">


                                            {/* ------------------------------------------
                                                VIEW
                                            ------------------------------------------- */}

                                            <button

                                                onClick={() =>
                                                    handleViewAppointment(
                                                        appointment.id
                                                    )
                                                }

                                                className="inline-flex items-center gap-2 px-4 py-2 border border-blue-600 text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition"

                                            >

                                                <VisibilityIcon
                                                    fontSize="small"
                                                />

                                                View

                                            </button>


                                            {/* ==================================================
                                                PATIENT ACTIONS
                                            ================================================== */}

                                            {user?.role === "PATIENT" && (

                                                <>

                                                    {(appointment.status === "PENDING" ||
                                                      appointment.status === "CONFIRMED") && (

                                                        <button

                                                            onClick={() =>
                                                                handleCancelAppointment(
                                                                    appointment.id
                                                                )
                                                            }

                                                            disabled={
                                                                actionLoading === appointment.id
                                                            }

                                                            className="inline-flex items-center gap-2 px-4 py-2 border border-red-500 text-red-600 rounded-lg font-semibold hover:bg-red-50 transition disabled:opacity-50"

                                                        >

                                                            <CancelIcon
                                                                fontSize="small"
                                                            />

                                                            {actionLoading === appointment.id
                                                                ? "Cancelling..."
                                                                : "Cancel"
                                                            }

                                                        </button>

                                                    )}

                                                </>

                                            )}


                                            {/* ==================================================
                                                DOCTOR ACTIONS
                                            ================================================== */}

                                            {user?.role === "DOCTOR" && (

                                                <>

                                                    {/* ------------------------------------------
                                                        CONFIRM
                                                    ------------------------------------------- */}

                                                    {appointment.status === "PENDING" && (

                                                        <button

                                                            onClick={() =>
                                                                handleUpdateStatus(
                                                                    appointment.id,
                                                                    "CONFIRMED"
                                                                )
                                                            }

                                                            disabled={
                                                                actionLoading === appointment.id
                                                            }

                                                            className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition disabled:opacity-50"

                                                        >

                                                            <CheckCircleIcon
                                                                fontSize="small"
                                                            />

                                                            {actionLoading === appointment.id
                                                                ? "Updating..."
                                                                : "Confirm"
                                                            }

                                                        </button>

                                                    )}


                                                    {/* ------------------------------------------
                                                        COMPLETE
                                                    ------------------------------------------- */}

                                                    {appointment.status === "CONFIRMED" && (

                                                        <button

                                                            onClick={() =>
                                                                handleUpdateStatus(
                                                                    appointment.id,
                                                                    "COMPLETED"
                                                                )
                                                            }

                                                            disabled={
                                                                actionLoading === appointment.id
                                                            }

                                                            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50"

                                                        >

                                                            <CheckCircleIcon
                                                                fontSize="small"
                                                            />

                                                            {actionLoading === appointment.id
                                                                ? "Updating..."
                                                                : "Complete"
                                                            }

                                                        </button>

                                                    )}


                                                    {/* ------------------------------------------
                                                        CANCEL
                                                    ------------------------------------------- */}

                                                    {(appointment.status === "PENDING" ||
                                                      appointment.status === "CONFIRMED") && (

                                                        <button

                                                            onClick={() =>
                                                                handleUpdateStatus(
                                                                    appointment.id,
                                                                    "CANCELLED"
                                                                )
                                                            }

                                                            disabled={
                                                                actionLoading === appointment.id
                                                            }

                                                            className="inline-flex items-center gap-2 px-4 py-2 border border-red-500 text-red-600 rounded-lg font-semibold hover:bg-red-50 transition disabled:opacity-50"

                                                        >

                                                            <CancelIcon
                                                                fontSize="small"
                                                            />

                                                            Cancel

                                                        </button>

                                                    )}


                                                    {/* ------------------------------------------
                                                        CREATE MEDICAL RECORD
                                                    ------------------------------------------- */}

                                                    {appointment.status === "COMPLETED" &&
                                                     !appointment.medicalRecord && (

                                                        <button

                                                            onClick={() =>
                                                                handleCreateMedicalRecord(
                                                                    appointment.id
                                                                )
                                                            }

                                                            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition"

                                                        >

                                                            <MedicalInformationIcon
                                                                fontSize="small"
                                                            />

                                                            Create Medical Record

                                                        </button>

                                                    )}

                                                </>

                                            )}

                                        </div>

                                    </div>


                                    {/* ==================================================
                                        APPOINTMENT ID
                                    ================================================== */}

                                    <div className="mt-5 pt-4 border-t border-gray-100">

                                        <p className="text-xs text-gray-400">

                                            Appointment #{appointment.id}

                                        </p>

                                    </div>

                                </div>

                            )
                        )}

                    </div>

                )}

            </main>

        </div>

    );

}


export default Appointments;