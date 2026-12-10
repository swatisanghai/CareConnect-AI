import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

// --------------------------------------------------
// MATERIAL UI ICONS
// --------------------------------------------------

import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import MedicalInformationIcon from "@mui/icons-material/MedicalInformation";
import VisibilityIcon from "@mui/icons-material/Visibility";


// ==================================================
// APPOINTMENT DETAILS COMPONENT
// ==================================================

function AppointmentDetails() {

    // --------------------------------------------------
    // AUTHENTICATION
    // --------------------------------------------------

    const { token, user } = useAuth();


    // --------------------------------------------------
    // NAVIGATION
    // --------------------------------------------------

    const navigate = useNavigate();


    // --------------------------------------------------
    // GET APPOINTMENT ID FROM URL
    // --------------------------------------------------

    const { id } = useParams();


    // --------------------------------------------------
    // STATE
    // --------------------------------------------------

    const [appointment, setAppointment] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    // ==================================================
    // GET APPOINTMENT DETAILS
    // ==================================================

    useEffect(() => {

        const fetchAppointment = async () => {

            try {

                setLoading(true);

                setError("");


                const response = await api.get(

                    `/appointments/${id}`,

                    {

                        headers: {

                            Authorization:
                                `Bearer ${token}`

                        }

                    }

                );


                setAppointment(
                    response.data.appointment
                );


            } catch (error) {

                console.error(
                    "Error fetching appointment:",
                    error
                );


                setError(

                    error.response?.data?.message ||

                    "Unable to load appointment."

                );


            } finally {

                setLoading(false);

            }

        };


        if (token && id) {

            fetchAppointment();

        }

    }, [token, id]);


    // ==================================================
    // FORMAT DATE
    // ==================================================

    const formatDate = (date) => {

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

                return "bg-green-100 text-green-700";

            case "CANCELLED":

                return "bg-red-100 text-red-700";

            case "COMPLETED":

                return "bg-blue-100 text-blue-700";

            case "PENDING":

            default:

                return "bg-yellow-100 text-yellow-700";

        }

    };


    // ==================================================
    // STATUS LABEL
    // ==================================================

    const getStatusLabel = (status) => {

        switch (status) {

            case "CONFIRMED":

                return "Confirmed";

            case "CANCELLED":

                return "Cancelled";

            case "COMPLETED":

                return "Completed";

            case "PENDING":

                return "Pending";

            default:

                return status;

        }

    };


    // ==================================================
    // UPDATE MEDICAL RECORD
    // ==================================================

    const handleViewMedicalRecord = () => {

        navigate(

            `/medical-records/create/${appointment.id}`

        );

    };


    // ==================================================
    // LOADING
    // ==================================================

    if (loading) {

        return (

            <div className="min-h-screen bg-gray-100">

                <div className="flex items-center justify-center min-h-screen">

                    <div className="bg-white rounded-2xl shadow-sm p-10 text-center">

                        <p className="text-gray-500">

                            Loading appointment...

                        </p>

                    </div>

                </div>

            </div>

        );

    }


    // ==================================================
    // ERROR
    // ==================================================

    if (error) {

        return (

            <div className="min-h-screen bg-gray-100">

                <div className="max-w-3xl mx-auto px-6 py-10">

                    <button

                        onClick={() =>
                            navigate("/appointments")
                        }

                        className="flex items-center gap-2 
                                text-gray-600 
                                hover:text-blue-600 
                                mb-6"

                    >

                        <ArrowBackIcon fontSize="small" />

                        Back to Appointments

                    </button>


                    <div className="bg-white rounded-2xl shadow-sm p-10 text-center">

                        <h2 className="text-xl font-semibold text-gray-800">

                            Unable to load appointment

                        </h2>

                        <p className="text-red-600 mt-3">

                            {error}

                        </p>

                    </div>

                </div>

            </div>

        );

    }


    // ==================================================
    // NO APPOINTMENT
    // ==================================================

    if (!appointment) {

        return (

            <div className="min-h-screen bg-gray-100">

                <div className="max-w-3xl mx-auto px-6 py-10">

                    <div className="bg-white rounded-2xl shadow-sm p-10 text-center">

                        <h2 className="text-xl font-semibold text-gray-800">

                            Appointment not found

                        </h2>

                    </div>

                </div>

            </div>

        );

    }


    // ==================================================
    // UI
    // ==================================================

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
                        ------------------------------------------- */}

                        <div className="flex items-center gap-3">

                            <div className="bg-blue-600 text-white p-2 rounded-lg">

                                <CalendarMonthIcon />

                            </div>


                            <div>

                                <h1 className="text-xl font-bold text-gray-800">

                                    Appointment Details

                                </h1>

                                <p className="text-xs text-gray-500">

                                    Appointment #{appointment.id}

                                </p>

                            </div>

                        </div>


                        {/* ------------------------------------------
                            BACK
                        ------------------------------------------- */}

                        <button

                            onClick={() =>
                                navigate("/appointments")
                            }

                            className="flex items-center gap-2 
                                    px-4 py-2 
                                    text-gray-600 
                                    hover:text-blue-600 
                                    hover:bg-blue-50 
                                    rounded-lg 
                                    transition"

                        >

                            <ArrowBackIcon fontSize="small" />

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

            <main className="max-w-5xl mx-auto px-6 py-10">


                {/* ==================================================
                    APPOINTMENT SUMMARY
                ================================================== */}

                <div className="bg-white rounded-2xl shadow-sm p-8 mb-6">


                    {/* ------------------------------------------
                        TITLE + STATUS
                    ------------------------------------------- */}

                    <div className="flex flex-col sm:flex-row 
                                    sm:items-center 
                                    sm:justify-between 
                                    gap-4 
                                    pb-6 
                                    border-b 
                                    border-gray-100">


                        <div className="flex items-center gap-4">

                            <div className="bg-blue-100 text-blue-600 p-4 rounded-xl">

                                <EventAvailableIcon
                                    sx={{ fontSize: 32 }}
                                />

                            </div>


                            <div>

                                <h2 className="text-2xl font-bold text-gray-800">

                                    Appointment

                                </h2>

                                <p className="text-gray-500">

                                    Appointment #{appointment.id}

                                </p>

                            </div>

                        </div>


                        {/* STATUS */}

                        <span

                            className={`px-4 py-2 
                                        rounded-full 
                                        text-sm 
                                        font-semibold 
                                        ${getStatusStyle(
                                            appointment.status
                                        )}`}

                        >

                            {getStatusLabel(
                                appointment.status
                            )}

                        </span>

                    </div>


                    {/* ==================================================
                        DATE AND TIME
                    ================================================== */}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">


                        {/* DATE */}

                        <div className="flex items-center gap-4">

                            <div className="bg-gray-100 p-3 rounded-lg">

                                <CalendarMonthIcon
                                    className="text-gray-500"
                                />

                            </div>


                            <div>

                                <p className="text-sm text-gray-500">

                                    Appointment Date

                                </p>

                                <p className="font-semibold text-gray-800">

                                    {formatDate(
                                        appointment.appointmentDate
                                    )}

                                </p>

                            </div>

                        </div>


                        {/* TIME */}

                        <div className="flex items-center gap-4">

                            <div className="bg-gray-100 p-3 rounded-lg">

                                <AccessTimeIcon
                                    className="text-gray-500"
                                />

                            </div>


                            <div>

                                <p className="text-sm text-gray-500">

                                    Appointment Time

                                </p>

                                <p className="font-semibold text-gray-800">

                                    {formatTime(
                                        appointment.appointmentDate
                                    )}

                                </p>

                            </div>

                        </div>

                    </div>

                </div>


                {/* ==================================================
                    PERSON INFORMATION
                ================================================== */}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">


                    {/* ==================================================
                        DOCTOR
                    ================================================== */}

                    <div className="bg-white rounded-2xl shadow-sm p-7">

                        <div className="flex items-center gap-3 mb-6">

                            <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">

                                <PersonIcon />

                            </div>


                            <div>

                                <h3 className="text-lg font-semibold text-gray-800">

                                    Doctor

                                </h3>

                                <p className="text-sm text-gray-500">

                                    Healthcare provider

                                </p>

                            </div>

                        </div>


                        {appointment.doctor && (

                            <div className="space-y-4">

                                <div>

                                    <p className="text-xs text-gray-500">

                                        Name

                                    </p>

                                    <p className="font-medium text-gray-800">

                                        {appointment.doctor.name}

                                    </p>

                                </div>


                                <div className="flex items-center gap-2">

                                    <EmailIcon
                                        className="text-gray-400"
                                        fontSize="small"
                                    />

                                    <p className="text-sm text-gray-600">

                                        {appointment.doctor.email}

                                    </p>

                                </div>

                            </div>

                        )}

                    </div>


                    {/* ==================================================
                        PATIENT
                    ================================================== */}

                    <div className="bg-white rounded-2xl shadow-sm p-7">

                        <div className="flex items-center gap-3 mb-6">

                            <div className="bg-green-100 text-green-600 p-3 rounded-xl">

                                <PersonIcon />

                            </div>


                            <div>

                                <h3 className="text-lg font-semibold text-gray-800">

                                    Patient

                                </h3>

                                <p className="text-sm text-gray-500">

                                    Patient information

                                </p>

                            </div>

                        </div>


                        {appointment.patient && (

                            <div className="space-y-4">

                                <div>

                                    <p className="text-xs text-gray-500">

                                        Name

                                    </p>

                                    <p className="font-medium text-gray-800">

                                        {appointment.patient.name}

                                    </p>

                                </div>


                                <div className="flex items-center gap-2">

                                    <EmailIcon
                                        className="text-gray-400"
                                        fontSize="small"
                                    />

                                    <p className="text-sm text-gray-600">

                                        {appointment.patient.email}

                                    </p>

                                </div>

                            </div>

                        )}

                    </div>

                </div>


                {/* ==================================================
                    REASON FOR VISIT
                ================================================== */}

                <div className="bg-white rounded-2xl shadow-sm p-7 mt-6">

                    <div className="flex items-center gap-3 mb-5">

                        <div className="bg-purple-100 text-purple-600 p-3 rounded-xl">

                            <MedicalInformationIcon />

                        </div>


                        <div>

                            <h3 className="text-lg font-semibold text-gray-800">

                                Reason for Visit

                            </h3>

                            <p className="text-sm text-gray-500">

                                Information provided when booking

                            </p>

                        </div>

                    </div>


                    <div className="bg-gray-50 rounded-xl p-5">

                        {appointment.reason ? (

                            <p className="text-gray-700">

                                {appointment.reason}

                            </p>

                        ) : (

                            <p className="text-gray-400 italic">

                                No reason was provided.

                            </p>

                        )}

                    </div>

                </div>


                {/* ==================================================
                    MEDICAL RECORD
                ================================================== */}

                {appointment.status === "COMPLETED" && (

                    <div className="bg-white rounded-2xl shadow-sm p-7 mt-6">

                        <div className="flex items-center justify-between gap-4 mb-6">

                            <div className="flex items-center gap-3">

                                <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">

                                    <MedicalInformationIcon />

                                </div>


                                <div>

                                    <h3 className="text-lg font-semibold text-gray-800">

                                        Medical Record

                                    </h3>

                                    <p className="text-sm text-gray-500">

                                        Medical information recorded for this appointment

                                    </p>

                                </div>

                            </div>

                        </div>


                        {/* ------------------------------------------
                            MEDICAL RECORD EXISTS
                        ------------------------------------------- */}

                        {appointment.medicalRecord ? (

                            <div className="space-y-5">


                                <div className="bg-gray-50 rounded-xl p-5">

                                    <p className="text-xs text-gray-500 mb-1">

                                        Diagnosis

                                    </p>

                                    <p className="font-medium text-gray-800">

                                        {appointment.medicalRecord.diagnosis ||

                                            "No diagnosis provided."}

                                    </p>

                                </div>


                                {appointment.medicalRecord.notes && (

                                    <div className="bg-gray-50 rounded-xl p-5">

                                        <p className="text-xs text-gray-500 mb-1">

                                            Notes

                                        </p>

                                        <p className="text-gray-700">

                                            {appointment.medicalRecord.notes}

                                        </p>

                                    </div>

                                )}


                                <div className="flex justify-end">

                                    <button

                                        onClick={
                                            handleViewMedicalRecord
                                        }

                                        className="flex items-center gap-2 
                                                px-5 py-2.5 
                                                bg-blue-600 
                                                text-white 
                                                rounded-lg 
                                                hover:bg-blue-700 
                                                transition"

                                    >

                                        <VisibilityIcon
                                            fontSize="small"
                                        />

                                        Update Medical Record

                                    </button>

                                </div>

                            </div>

                        ) : (

                            /* ------------------------------------------
                            NO MEDICAL RECORD
                            ------------------------------------------- */

                            <div className="bg-gray-50 rounded-xl p-6 text-center">

                                <MedicalInformationIcon
                                    className="text-gray-400"
                                    sx={{ fontSize: 36 }}
                                />

                                <p className="text-gray-600 mt-3">

                                    No medical record has been added
                                    for this appointment.

                                </p>

                            </div>

                        )}

                    </div>

                )}


                {/* ==================================================
                    ACTION INFORMATION
                ================================================== */}

                <div className="bg-white rounded-2xl shadow-sm p-7 mt-6">


                    {user?.role === "PATIENT" && (

                        <div>

                            <h3 className="text-lg font-semibold text-gray-800">

                                Appointment Actions

                            </h3>

                            <p className="text-sm text-gray-500 mt-1">

                                Appointment actions can be managed from
                                your appointments page.

                            </p>

                        </div>

                    )}


                    {user?.role === "DOCTOR" && (

                        <div>

                            <h3 className="text-lg font-semibold text-gray-800">

                                Appointment Actions

                            </h3>

                            <p className="text-sm text-gray-500 mt-1">

                                Appointment status can be managed
                                from your appointments page.

                            </p>

                        </div>

                    )}

                </div>

            </main>

        </div>

    );

}


export default AppointmentDetails;