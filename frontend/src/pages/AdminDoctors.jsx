import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

// Material UI Icons
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import RefreshIcon from "@mui/icons-material/Refresh";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import EmailIcon from "@mui/icons-material/Email";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";


function AdminDoctors() {

    // ==================================================
    // NAVIGATION
    // ==================================================

    const navigate = useNavigate();


    // ==================================================
    // STATE
    // ==================================================

    const [doctors, setDoctors] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [processingDoctorId, setProcessingDoctorId] =
        useState(null);


    // ==================================================
    // GET PENDING DOCTORS
    // ==================================================

    const fetchPendingDoctors = async () => {

        try {

            setLoading(true);

            setError("");


            // -------------------------------------------------
            // GET PENDING DOCTORS
            // -------------------------------------------------

            const response = await api.get(
                "/admin/doctors/pending"
            );


            setDoctors(
                response.data.doctors || []
            );


        } catch (error) {

            console.error(
                "Error fetching pending doctors:",
                error
            );


            setError(
                error.response?.data?.message ||
                "Unable to load pending doctors."
            );


        } finally {

            setLoading(false);

        }

    };


    // ==================================================
    // LOAD PENDING DOCTORS
    // ==================================================

    useEffect(() => {

        fetchPendingDoctors();

    }, []);


    // ==================================================
    // APPROVE DOCTOR
    // ==================================================

    const handleApproveDoctor = async (
        doctorId,
        doctorName
    ) => {

        // -------------------------------------------------
        // CONFIRM ACTION
        // -------------------------------------------------

        const confirmed = window.confirm(
            `Are you sure you want to approve ${doctorName}?`
        );


        if (!confirmed) {

            return;

        }


        try {

            setProcessingDoctorId(doctorId);

            setError("");


            // -------------------------------------------------
            // APPROVE DOCTOR
            // -------------------------------------------------

            await api.patch(
                `/admin/doctors/${doctorId}/approve`
            );


            // -------------------------------------------------
            // REFRESH DOCTOR LIST
            // -------------------------------------------------

            await fetchPendingDoctors();


        } catch (error) {

            console.error(
                "Approve doctor error:",
                error
            );


            setError(
                error.response?.data?.message ||
                "Unable to approve doctor."
            );


        } finally {

            setProcessingDoctorId(null);

        }

    };


    // ==================================================
    // REJECT DOCTOR
    // ==================================================

    const handleRejectDoctor = async (
        doctorId,
        doctorName
    ) => {

        // -------------------------------------------------
        // CONFIRM ACTION
        // -------------------------------------------------

        const confirmed = window.confirm(
            `Are you sure you want to reject ${doctorName}?`
        );


        if (!confirmed) {

            return;

        }


        try {

            setProcessingDoctorId(doctorId);

            setError("");


            // -------------------------------------------------
            // REJECT DOCTOR
            // -------------------------------------------------

            await api.patch(
                `/admin/doctors/${doctorId}/reject`
            );


            // -------------------------------------------------
            // REFRESH DOCTOR LIST
            // -------------------------------------------------

            await fetchPendingDoctors();


        } catch (error) {

            console.error(
                "Reject doctor error:",
                error
            );


            setError(
                error.response?.data?.message ||
                "Unable to reject doctor."
            );


        } finally {

            setProcessingDoctorId(null);

        }

    };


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
    // UI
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
                            PAGE TITLE
                        ------------------------------------------- */}

                        <div className="flex items-center gap-3">

                            <div className="bg-blue-600
                                            text-white
                                            p-2
                                            rounded-lg">

                                <MedicalServicesIcon />

                            </div>


                            <div>

                                <h1 className="text-xl
                                               font-bold
                                               text-gray-800">

                                    Doctor Approvals

                                </h1>


                                <p className="text-xs
                                              text-gray-500">

                                    Review doctor registrations

                                </p>

                            </div>

                        </div>


                        {/* ------------------------------------------
                            BACK TO DASHBOARD
                        ------------------------------------------- */}

                        <button

                            onClick={() =>
                                navigate("/dashboard")
                            }

                            className="flex
                                       items-center
                                       gap-2
                                       px-4
                                       py-2
                                       text-gray-600
                                       hover:text-blue-600
                                       hover:bg-blue-50
                                       rounded-lg
                                       transition"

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
                    PAGE INTRODUCTION
                ================================================== */}

                <div className="mb-8">

                    <h2 className="text-3xl
                                   font-bold
                                   text-gray-800">

                        Doctor Approvals

                    </h2>


                    <p className="text-gray-500 mt-2">

                        Review and approve doctor registrations
                        before they can access the system.

                    </p>

                </div>


                {/* ==================================================
                    ERROR
                ================================================== */}

                {error && (

                    <div className="mb-6
                                    p-4
                                    bg-red-100
                                    border
                                    border-red-300
                                    text-red-700
                                    rounded-lg">

                        {error}

                    </div>

                )}


                {/* ==================================================
                    REFRESH
                ================================================== */}

                <div className="bg-white
                                rounded-2xl
                                shadow-sm
                                border
                                border-gray-100
                                p-5
                                mb-6">

                    <div className="flex
                                    flex-col
                                    sm:flex-row
                                    sm:items-center
                                    sm:justify-between
                                    gap-4">


                        <div>

                            <h3 className="text-lg
                                           font-semibold
                                           text-gray-800">

                                Pending Registrations

                            </h3>


                            <p className="text-sm
                                          text-gray-500
                                          mt-1">

                                {loading
                                    ? "Loading doctors..."
                                    : `${doctors.length} pending doctor${doctors.length === 1 ? "" : "s"}`
                                }

                            </p>

                        </div>


                        {/* ------------------------------------------
                            REFRESH
                        ------------------------------------------- */}

                        <button

                            onClick={fetchPendingDoctors}

                            disabled={loading}

                            className="flex
                                       items-center
                                       justify-center
                                       gap-2
                                       px-4
                                       py-2
                                       border
                                       border-gray-200
                                       text-gray-600
                                       rounded-lg
                                       hover:bg-gray-50
                                       disabled:opacity-50
                                       transition"

                        >

                            <RefreshIcon
                                fontSize="small"
                            />

                            {loading
                                ? "Refreshing..."
                                : "Refresh"
                            }

                        </button>


                    </div>

                </div>


                {/* ==================================================
                    DOCTOR LIST
                ================================================== */}

                <div className="bg-white
                                rounded-2xl
                                shadow-sm
                                border
                                border-gray-100
                                overflow-hidden">


                    {/* ==================================================
                        LOADING
                    ================================================== */}

                    {loading && (

                        <div className="px-6
                                        py-12
                                        text-center">

                            <div className="flex
                                            justify-center
                                            mb-4">

                                <div className="bg-blue-100
                                                text-blue-600
                                                p-4
                                                rounded-full">

                                    <MedicalServicesIcon
                                        fontSize="large"
                                    />

                                </div>

                            </div>


                            <p className="text-gray-500">

                                Loading pending doctors...

                            </p>

                        </div>

                    )}


                    {/* ==================================================
                        NO PENDING DOCTORS
                    ================================================== */}

                    {!loading &&
                     doctors.length === 0 && (

                        <div className="px-6
                                        py-12
                                        text-center">

                            <div className="flex
                                            justify-center
                                            mb-4">

                                <div className="bg-green-100
                                                text-green-600
                                                p-4
                                                rounded-full">

                                    <CheckCircleIcon
                                        fontSize="large"
                                    />

                                </div>

                            </div>


                            <h4 className="text-lg
                                           font-semibold
                                           text-gray-800">

                                No Pending Approvals

                            </h4>


                            <p className="text-gray-500 mt-2">

                                There are currently no doctor
                                registrations waiting for approval.

                            </p>

                        </div>

                    )}


                    {/* ==================================================
                        DOCTOR ROWS
                    ================================================== */}

                    {!loading &&
                     doctors.length > 0 && (

                        <div className="divide-y
                                        divide-gray-100">


                            {doctors.map(
                                (doctor) => (

                                <div

                                    key={doctor.id}

                                    className="p-6
                                               hover:bg-gray-50
                                               transition"

                                >

                                    <div className="flex
                                                    flex-col
                                                    lg:flex-row
                                                    lg:items-center
                                                    lg:justify-between
                                                    gap-6">


                                        {/* --------------------------------
                                            DOCTOR INFORMATION
                                        --------------------------------- */}

                                        <div className="flex
                                                        items-start
                                                        gap-4">


                                            {/* ICON */}

                                            <div className="bg-blue-100
                                                            text-blue-600
                                                            p-3
                                                            rounded-full
                                                            shrink-0">

                                                <MedicalServicesIcon />

                                            </div>


                                            {/* DETAILS */}

                                            <div>

                                                <h4 className="text-lg
                                                               font-semibold
                                                               text-gray-800">

                                                    {doctor.name}

                                                </h4>


                                                {/* EMAIL */}

                                                <div className="flex
                                                                items-center
                                                                gap-2
                                                                mt-2">

                                                    <EmailIcon
                                                        className="text-gray-400"
                                                        fontSize="small"
                                                    />

                                                    <p className="text-sm
                                                                  text-gray-500">

                                                        {doctor.email}

                                                    </p>

                                                </div>


                                                {/* REGISTRATION DATE */}

                                                <div className="flex
                                                                items-center
                                                                gap-2
                                                                mt-2">

                                                    <CalendarMonthIcon
                                                        className="text-gray-400"
                                                        fontSize="small"
                                                    />

                                                    <p className="text-xs
                                                                  text-gray-400">

                                                        Registered{" "}

                                                        {formatDate(
                                                            doctor.createdAt
                                                        )}

                                                    </p>

                                                </div>

                                            </div>

                                        </div>


                                        {/* --------------------------------
                                            STATUS + ACTIONS
                                        --------------------------------- */}

                                        <div className="flex
                                                        flex-wrap
                                                        items-center
                                                        gap-3">


                                            {/* STATUS */}

                                            <span className="px-3
                                                             py-1
                                                             text-xs
                                                             font-semibold
                                                             rounded-full
                                                             bg-yellow-100
                                                             text-yellow-700">

                                                PENDING

                                            </span>


                                            {/* --------------------------------
                                                APPROVE
                                            --------------------------------- */}

                                            <button

                                                onClick={() =>
                                                    handleApproveDoctor(
                                                        doctor.id,
                                                        doctor.name
                                                    )
                                                }

                                                disabled={
                                                    processingDoctorId ===
                                                    doctor.id
                                                }

                                                className="flex
                                                           items-center
                                                           gap-2
                                                           px-4
                                                           py-2
                                                           bg-green-600
                                                           text-white
                                                           rounded-lg
                                                           text-sm
                                                           font-semibold
                                                           hover:bg-green-700
                                                           disabled:opacity-50
                                                           disabled:cursor-not-allowed
                                                           transition"

                                            >

                                                <CheckCircleIcon
                                                    fontSize="small"
                                                />

                                                {processingDoctorId === doctor.id
                                                    ? "Processing..."
                                                    : "Approve"
                                                }

                                            </button>


                                            {/* --------------------------------
                                                REJECT
                                            --------------------------------- */}

                                            <button

                                                onClick={() =>
                                                    handleRejectDoctor(
                                                        doctor.id,
                                                        doctor.name
                                                    )
                                                }

                                                disabled={
                                                    processingDoctorId ===
                                                    doctor.id
                                                }

                                                className="flex
                                                           items-center
                                                           gap-2
                                                           px-4
                                                           py-2
                                                           bg-red-600
                                                           text-white
                                                           rounded-lg
                                                           text-sm
                                                           font-semibold
                                                           hover:bg-red-700
                                                           disabled:opacity-50
                                                           disabled:cursor-not-allowed
                                                           transition"

                                            >

                                                <CancelIcon
                                                    fontSize="small"
                                                />

                                                {processingDoctorId === doctor.id
                                                    ? "Processing..."
                                                    : "Reject"
                                                }

                                            </button>


                                        </div>


                                    </div>


                                </div>

                            ))}

                        </div>

                    )}


                </div>


            </main>


        </div>

    );

}


export default AdminDoctors;