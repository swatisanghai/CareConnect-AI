import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import NotificationBell from "../components/NotificationBell";

// ==================================================
// MATERIAL UI ICONS
// ==================================================

import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import MedicalInformationIcon from "@mui/icons-material/MedicalInformation";
import PersonIcon from "@mui/icons-material/Person";
import LogoutIcon from "@mui/icons-material/Logout";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import PeopleIcon from "@mui/icons-material/People";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import RefreshIcon from "@mui/icons-material/Refresh";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import HistoryIcon from "@mui/icons-material/History";

// Doctor availability
import AccessTimeIcon from "@mui/icons-material/AccessTime";

// Doctor dashboard
import EventAvailableIcon from "@mui/icons-material/EventAvailable";


// ==================================================
// DASHBOARD COMPONENT
// ==================================================

function Dashboard() {

    // ==================================================
    // AUTHENTICATION
    // ==================================================

    const { user, logout } = useAuth();


    // ==================================================
    // NAVIGATION
    // ==================================================

    const navigate = useNavigate();


    // ==================================================
    // STATE
    // ==================================================

    const [profileOpen, setProfileOpen] = useState(false);

    // --------------------------------------------------
    // ADMIN STATE
    // --------------------------------------------------

    const [pendingDoctors, setPendingDoctors] = useState([]);

    const [adminLoading, setAdminLoading] = useState(false);

    const [adminError, setAdminError] = useState("");

    const [processingDoctorId, setProcessingDoctorId] =
        useState(null);


    // --------------------------------------------------
    // DOCTOR DASHBOARD STATE
    // --------------------------------------------------

    const [doctorDashboard, setDoctorDashboard] =
        useState(null);

    const [loadingDoctorDashboard, setLoadingDoctorDashboard] =
        useState(false);

    const [doctorDashboardError, setDoctorDashboardError] =
        useState("");


    // ==================================================
    // USER ROLE
    // ==================================================

    const isAdmin =
        user?.role === "ADMIN";

    const isDoctor =
        user?.role === "DOCTOR";


    // ==================================================
    // FETCH PENDING DOCTORS
    // ADMIN ONLY
    // ==================================================

    const fetchPendingDoctors = async () => {

        try {

            setAdminLoading(true);

            setAdminError("");

            const response = await api.get(
                "/admin/doctors/pending"
            );

            setPendingDoctors(
                response.data.doctors || []
            );

        } catch (error) {

            console.error(
                "Error fetching pending doctors:",
                error
            );

            setAdminError(
                error.response?.data?.message ||
                "Unable to load pending doctor requests."
            );

        } finally {

            setAdminLoading(false);

        }

    };


    // ==================================================
    // LOAD ADMIN DATA
    // ==================================================

    useEffect(() => {

        if (user?.role === "ADMIN") {

            fetchPendingDoctors();

        }

    }, [user]);


    // ==================================================
    // FETCH DOCTOR DASHBOARD
    // DOCTOR ONLY
    // ==================================================

    const fetchDoctorDashboard = async () => {

        try {

            setLoadingDoctorDashboard(true);

            setDoctorDashboardError("");

            const response = await api.get(
                "/doctor/dashboard"
            );

            setDoctorDashboard(
                response.data
            );

        } catch (error) {

            console.error(
                "Error fetching doctor dashboard:",
                error
            );

            setDoctorDashboardError(
                error.response?.data?.message ||
                "Unable to load doctor dashboard."
            );

        } finally {

            setLoadingDoctorDashboard(false);

        }

    };


    // ==================================================
    // LOAD DOCTOR DATA
    // ==================================================

    useEffect(() => {

        if (isDoctor) {

            fetchDoctorDashboard();

        }

    }, [isDoctor]);


    // ==================================================
    // APPROVE DOCTOR
    // ==================================================

    const handleApproveDoctor = async (
        doctorId
    ) => {

        try {

            setProcessingDoctorId(doctorId);

            setAdminError("");

            await api.patch(
                `/admin/doctors/${doctorId}/approve`
            );

            await fetchPendingDoctors();

        } catch (error) {

            console.error(
                "Approve doctor error:",
                error
            );

            setAdminError(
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
        doctorId
    ) => {

        try {

            setProcessingDoctorId(doctorId);

            setAdminError("");

            await api.patch(
                `/admin/doctors/${doctorId}/reject`
            );

            await fetchPendingDoctors();

        } catch (error) {

            console.error(
                "Reject doctor error:",
                error
            );

            setAdminError(
                error.response?.data?.message ||
                "Unable to reject doctor."
            );

        } finally {

            setProcessingDoctorId(null);

        }

    };


    // ==================================================
    // LOGOUT
    // ==================================================

    const handleLogout = () => {

        setProfileOpen(false);

        logout();

        navigate("/login");

    };


    // ==================================================
    // ROLE LABEL
    // ==================================================

    const getRoleLabel = () => {

        if (isAdmin) {

            return "Administrator";

        }

        if (isDoctor) {

            return "Doctor";

        }

        return "Patient";

    };


    // ==================================================
    // ROLE INITIAL
    // ==================================================

    const getRoleInitial = () => {

        if (user?.name) {

            return user.name
                .charAt(0)
                .toUpperCase();

        }

        return "U";

    };


    // ==================================================
    // FORMAT APPOINTMENT DATE
    // ==================================================

    const formatAppointmentDate = (date) => {

        if (!date) {
            return "";
        }

        return new Date(date).toLocaleString(
            "en-CA",
            {
                dateStyle: "medium",
                timeStyle: "short"
            }
        );

    };


    // ==================================================
    // FORMAT RECORD DATE
    // ==================================================

    const formatRecordDate = (date) => {

        if (!date) {
            return "";
        }

        return new Date(date).toLocaleDateString(
            "en-CA",
            {
                year: "numeric",
                month: "short",
                day: "numeric"
            }
        );

    };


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


                        {/* ==================================================
                            LOGO / TITLE
                        ================================================== */}

                        <div className="flex items-center gap-3">

                            <div className="bg-blue-600 text-white p-2 rounded-lg">

                                <LocalHospitalIcon />

                            </div>


                            <div>

                                <h1 className="text-xl font-bold text-gray-800">

                                    Healthcare Portal

                                </h1>


                                <p className="text-xs text-gray-500">

                                    Healthcare Appointment System

                                </p>

                            </div>

                        </div>


                        {/* ==================================================
                            HEADER ACTIONS
                        ================================================== */}

                        <div className="flex items-center gap-3">


                            {/* ==================================================
                                NOTIFICATION BELL
                            ================================================== */}

                            <NotificationBell />


                            {/* ==================================================
                                PROFILE DROPDOWN
                            ================================================== */}

                            <div className="relative">

                                <button

                                    onClick={() =>
                                        setProfileOpen(
                                            !profileOpen
                                        )
                                    }

                                    className="flex items-center gap-3
                                               px-3 py-2
                                               rounded-xl
                                               hover:bg-gray-100
                                               transition"

                                >


                                    {/* AVATAR */}

                                    <div className="w-10 h-10
                                                    bg-blue-100
                                                    text-blue-600
                                                    rounded-full
                                                    flex
                                                    items-center
                                                    justify-center
                                                    font-bold">

                                        {getRoleInitial()}

                                    </div>


                                    {/* USER INFO */}

                                    <div className="hidden sm:block text-left">

                                        <p className="text-sm font-semibold text-gray-800">

                                            {user?.name}

                                        </p>


                                        <p className="text-xs text-gray-500">

                                            {getRoleLabel()}

                                        </p>

                                    </div>


                                    <KeyboardArrowDownIcon
                                        className="text-gray-500"
                                    />

                                </button>


                                {/* ==================================================
                                    DROPDOWN MENU
                                ================================================== */}

                                {profileOpen && (

                                    <div className="absolute right-0 mt-2
                                                    w-56
                                                    bg-white
                                                    rounded-xl
                                                    shadow-lg
                                                    border
                                                    border-gray-100
                                                    py-2
                                                    z-50">


                                        {/* PROFILE */}

                                        <button

                                            onClick={() => {

                                                setProfileOpen(false);

                                                navigate("/profile");

                                            }}

                                            className="w-full
                                                       flex
                                                       items-center
                                                       gap-3
                                                       px-4
                                                       py-3
                                                       text-gray-700
                                                       hover:bg-blue-50
                                                       hover:text-blue-600
                                                       transition"

                                        >

                                            <PersonIcon
                                                fontSize="small"
                                            />

                                            My Profile

                                        </button>


                                        {/* DIVIDER */}

                                        <div className="border-t border-gray-100 my-1" />


                                        {/* LOGOUT */}

                                        <button

                                            onClick={handleLogout}

                                            className="w-full
                                                       flex
                                                       items-center
                                                       gap-3
                                                       px-4
                                                       py-3
                                                       text-red-600
                                                       hover:bg-red-50
                                                       transition"

                                        >

                                            <LogoutIcon
                                                fontSize="small"
                                            />

                                            Logout

                                        </button>

                                    </div>

                                )}

                            </div>

                        </div>

                    </div>

                </div>

            </header>


            {/* ==================================================
                MAIN CONTENT
            ================================================== */}

            <main className="max-w-7xl mx-auto px-6 py-10">


                {/* ==================================================
                    WELCOME
                ================================================== */}

                <div className="mb-8">

                    <h2 className="text-3xl font-bold text-gray-800">

                        Welcome, {user?.name}

                    </h2>


                    <p className="text-gray-500 mt-2">

                        {isAdmin
                            ? "Manage users, doctor approvals, and healthcare system data."
                            : isDoctor
                                ? "Manage your appointments and patient medical records."
                                : "Manage your appointments and healthcare information."
                        }

                    </p>

                </div>


                {/* ==================================================
                    ADMIN DASHBOARD
                ================================================== */}

                {isAdmin && (

                    <>


                        {/* ==================================================
                            ADMIN SECTION TITLE
                        ================================================== */}

                        <div className="mb-5">

                            <h3 className="text-xl
                                           font-bold
                                           text-gray-800">

                                Administration

                            </h3>


                            <p className="text-sm
                                          text-gray-500
                                          mt-1">

                                Manage users, doctor approvals,
                                and bulk healthcare data.

                            </p>

                        </div>


                        {/* ==================================================
                            ADMIN MANAGEMENT CARDS
                        ================================================== */}

                        <div className="grid grid-cols-1
                                        md:grid-cols-2
                                        lg:grid-cols-3
                                        gap-6
                                        mb-8">


                            {/* ==================================================
                                PENDING DOCTOR REQUESTS
                            ================================================== */}

                            <button

                                onClick={() =>
                                    navigate("/admin/doctors")
                                }

                                className="bg-white
                                           rounded-2xl
                                           shadow-sm
                                           p-6
                                           border
                                           border-gray-100
                                           text-left
                                           hover:shadow-md
                                           hover:border-yellow-200
                                           transition
                                           group"

                            >

                                <div className="bg-yellow-100
                                                text-yellow-600
                                                w-12
                                                h-12
                                                rounded-xl
                                                flex
                                                items-center
                                                justify-center">

                                    <PendingActionsIcon />

                                </div>


                                <h3 className="font-semibold
                                               text-lg
                                               text-gray-800
                                               mt-4">

                                    Pending Doctor Requests

                                </h3>


                                <p className="text-4xl
                                              font-bold
                                              text-gray-800
                                              mt-3">

                                    {adminLoading
                                        ? "..."
                                        : pendingDoctors.length
                                    }

                                </p>


                                <p className="text-sm
                                              text-gray-500
                                              mt-1">

                                    Doctor registrations awaiting review

                                </p>


                                <div className="mt-5
                                                pt-4
                                                border-t
                                                border-gray-100
                                                text-yellow-600
                                                text-sm
                                                font-semibold
                                                group-hover:text-yellow-700">

                                    Review Requests →

                                </div>

                            </button>


                            {/* ==================================================
                                USER MANAGEMENT
                            ================================================== */}

                            <button

                                onClick={() =>
                                    navigate("/admin/users")
                                }

                                className="bg-white
                                           rounded-2xl
                                           shadow-sm
                                           p-6
                                           border
                                           border-gray-100
                                           text-left
                                           hover:shadow-md
                                           hover:border-blue-200
                                           transition
                                           group"

                            >

                                <div className="bg-blue-100
                                                text-blue-600
                                                w-12
                                                h-12
                                                rounded-xl
                                                flex
                                                items-center
                                                justify-center">

                                    <PeopleIcon />

                                </div>


                                <h3 className="font-semibold
                                               text-lg
                                               text-gray-800
                                               mt-4">

                                    User Management

                                </h3>


                                <p className="text-sm
                                              text-gray-500
                                              mt-2
                                              leading-6">

                                    View and manage patients,
                                    doctors, and administrators.

                                </p>


                                <div className="mt-5
                                                pt-4
                                                border-t
                                                border-gray-100
                                                text-blue-600
                                                text-sm
                                                font-semibold
                                                group-hover:text-blue-700">

                                    Manage Users →

                                </div>

                            </button>


                            {/* ==================================================
                                IMPORT PATIENT DATA
                            ================================================== */}

                            <button

                                onClick={() =>
                                    navigate("/admin/import")
                                }

                                className="bg-white
                                           rounded-2xl
                                           shadow-sm
                                           p-6
                                           border
                                           border-gray-100
                                           text-left
                                           hover:shadow-md
                                           hover:border-green-200
                                           transition
                                           group"

                            >

                                <div className="bg-green-100
                                                text-green-600
                                                w-12
                                                h-12
                                                rounded-xl
                                                flex
                                                items-center
                                                justify-center">

                                    <UploadFileIcon />

                                </div>


                                <h3 className="font-semibold
                                               text-lg
                                               text-gray-800
                                               mt-4">

                                    Import Patient Data

                                </h3>


                                <p className="text-sm
                                              text-gray-500
                                              mt-2
                                              leading-6">

                                    Bulk import patient records
                                    from a CSV file.

                                </p>


                                <div className="mt-5
                                                pt-4
                                                border-t
                                                border-gray-100
                                                text-green-600
                                                text-sm
                                                font-semibold
                                                group-hover:text-green-700">

                                    Import Patients →

                                </div>

                            </button>


                            {/* ==================================================
                                IMPORT DOCTOR DATA
                            ================================================== */}

                            <button

                                onClick={() =>
                                    navigate("/admin/import/doctors")
                                }

                                className="bg-white
                                           rounded-2xl
                                           shadow-sm
                                           p-6
                                           border
                                           border-gray-100
                                           text-left
                                           hover:shadow-md
                                           hover:border-indigo-200
                                           transition
                                           group"

                            >

                                <div className="bg-indigo-100
                                                text-indigo-600
                                                w-12
                                                h-12
                                                rounded-xl
                                                flex
                                                items-center
                                                justify-center">

                                    <LocalHospitalIcon />

                                </div>


                                <h3 className="font-semibold
                                               text-lg
                                               text-gray-800
                                               mt-4">

                                    Import Doctor Data

                                </h3>


                                <p className="text-sm
                                              text-gray-500
                                              mt-2
                                              leading-6">

                                    Bulk import doctor records
                                    from CSV and review them
                                    before adding them to the system.

                                </p>


                                <div className="mt-5
                                                pt-4
                                                border-t
                                                border-gray-100
                                                text-indigo-600
                                                text-sm
                                                font-semibold
                                                group-hover:text-indigo-700">

                                    Import Doctors →

                                </div>

                            </button>


                            {/* ==================================================
                                IMPORT HISTORY
                            ================================================== */}

                            <button

                                onClick={() =>
                                    navigate("/admin/import-history")
                                }

                                className="bg-white
                                           rounded-2xl
                                           shadow-sm
                                           p-6
                                           border
                                           border-gray-100
                                           text-left
                                           hover:shadow-md
                                           hover:border-purple-200
                                           transition
                                           group"

                            >

                                <div className="bg-purple-100
                                                text-purple-600
                                                w-12
                                                h-12
                                                rounded-xl
                                                flex
                                                items-center
                                                justify-center">

                                    <HistoryIcon />

                                </div>


                                <h3 className="font-semibold
                                               text-lg
                                               text-gray-800
                                               mt-4">

                                    Import History

                                </h3>


                                <p className="text-sm
                                              text-gray-500
                                              mt-2
                                              leading-6">

                                    Review previous patient,
                                    doctor, and system data imports.

                                </p>


                                <div className="mt-5
                                                pt-4
                                                border-t
                                                border-gray-100
                                                text-purple-600
                                                text-sm
                                                font-semibold
                                                group-hover:text-purple-700">

                                    View Import History →

                                </div>

                            </button>


                        </div>


                        {/* ==================================================
                            ADMIN ERROR
                        ================================================== */}

                        {adminError && (

                            <div className="mb-6
                                            p-4
                                            bg-red-100
                                            border
                                            border-red-300
                                            text-red-700
                                            rounded-lg">

                                {adminError}

                            </div>

                        )}


                        {/* ==================================================
                            PENDING DOCTOR REQUESTS
                        ================================================== */}

                        <div className="bg-white
                                        rounded-2xl
                                        shadow-sm
                                        border
                                        border-gray-100
                                        p-6">


                            {/* HEADER */}

                            <div className="flex
                                            flex-col
                                            sm:flex-row
                                            sm:items-center
                                            sm:justify-between
                                            gap-4
                                            mb-6">


                                <div>

                                    <h3 className="text-xl
                                                   font-bold
                                                   text-gray-800">

                                        Pending Doctor Requests

                                    </h3>


                                    <p className="text-sm
                                                  text-gray-500
                                                  mt-1">

                                        Review and manage doctor registration requests.

                                    </p>

                                </div>


                                <button

                                    onClick={fetchPendingDoctors}

                                    disabled={adminLoading}

                                    className="flex
                                               items-center
                                               justify-center
                                               gap-2
                                               px-4
                                               py-2
                                               border
                                               border-gray-300
                                               text-gray-600
                                               rounded-lg
                                               hover:bg-gray-50
                                               disabled:opacity-50
                                               transition"

                                >

                                    <RefreshIcon
                                        fontSize="small"
                                    />

                                    Refresh

                                </button>

                            </div>


                            {/* LOADING */}

                            {adminLoading && (

                                <div className="py-10
                                                text-center
                                                text-gray-500">

                                    Loading pending requests...

                                </div>

                            )}


                            {/* EMPTY */}

                            {!adminLoading &&
                             pendingDoctors.length === 0 && (

                                <div className="py-10
                                                text-center">


                                    <div className="flex
                                                    justify-center
                                                    mb-4">

                                        <div className="bg-green-100
                                                        text-green-600
                                                        p-4
                                                        rounded-full">

                                            <CheckCircleIcon
                                                sx={{ fontSize: 40 }}
                                            />

                                        </div>

                                    </div>


                                    <h4 className="font-semibold
                                                   text-gray-800">

                                        No Pending Requests

                                    </h4>


                                    <p className="text-sm
                                                  text-gray-500
                                                  mt-1">

                                        There are currently no doctor
                                        registrations waiting for approval.

                                    </p>

                                </div>

                            )}


                            {/* DOCTOR REQUEST LIST */}

                            {!adminLoading &&
                             pendingDoctors.length > 0 && (

                                <div className="space-y-4">

                                    {pendingDoctors.map((doctor) => (

                                        <div

                                            key={doctor.id}

                                            className="border
                                                       border-gray-200
                                                       rounded-xl
                                                       p-5
                                                       hover:border-blue-200
                                                       transition"

                                        >

                                            <div className="flex
                                                            flex-col
                                                            lg:flex-row
                                                            lg:items-center
                                                            lg:justify-between
                                                            gap-5">


                                                {/* DOCTOR INFO */}

                                                <div className="flex
                                                                items-center
                                                                gap-4">

                                                    <div className="bg-blue-100
                                                                    text-blue-600
                                                                    p-3
                                                                    rounded-full">

                                                        <PersonIcon />

                                                    </div>


                                                    <div>

                                                        <h4 className="font-semibold
                                                                       text-gray-800">

                                                            {doctor.name}

                                                        </h4>


                                                        <p className="text-sm
                                                                      text-gray-500">

                                                            {doctor.email}

                                                        </p>


                                                        <p className="text-xs
                                                                      text-gray-400
                                                                      mt-1">

                                                            Registered{" "}

                                                            {new Date(
                                                                doctor.createdAt
                                                            ).toLocaleDateString(
                                                                "en-CA"
                                                            )}

                                                        </p>

                                                    </div>

                                                </div>


                                                {/* ACTIONS */}

                                                <div className="flex
                                                                flex-wrap
                                                                gap-3">


                                                    {/* APPROVE */}

                                                    <button

                                                        onClick={() =>
                                                            handleApproveDoctor(
                                                                doctor.id
                                                            )
                                                        }

                                                        disabled={
                                                            processingDoctorId ===
                                                            doctor.id
                                                        }

                                                        className="flex
                                                                   items-center
                                                                   justify-center
                                                                   gap-2
                                                                   px-4
                                                                   py-2
                                                                   bg-green-600
                                                                   text-white
                                                                   rounded-lg
                                                                   font-semibold
                                                                   hover:bg-green-700
                                                                   disabled:opacity-50
                                                                   transition"

                                                    >

                                                        <CheckCircleIcon
                                                            fontSize="small"
                                                        />


                                                        {processingDoctorId ===
                                                        doctor.id
                                                            ? "Processing..."
                                                            : "Approve"
                                                        }

                                                    </button>


                                                    {/* REJECT */}

                                                    <button

                                                        onClick={() =>
                                                            handleRejectDoctor(
                                                                doctor.id
                                                            )
                                                        }

                                                        disabled={
                                                            processingDoctorId ===
                                                            doctor.id
                                                        }

                                                        className="flex
                                                                   items-center
                                                                   justify-center
                                                                   gap-2
                                                                   px-4
                                                                   py-2
                                                                   bg-red-600
                                                                   text-white
                                                                   rounded-lg
                                                                   font-semibold
                                                                   hover:bg-red-700
                                                                   disabled:opacity-50
                                                                   transition"

                                                    >

                                                        <CancelIcon
                                                            fontSize="small"
                                                        />


                                                        {processingDoctorId ===
                                                        doctor.id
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

                    </>

                )}


                {/* ==================================================
                    DOCTOR DASHBOARD
                    DOCTOR ONLY
                ================================================== */}

                {isDoctor && (

                    <>


                        {/* ==================================================
                            DOCTOR DASHBOARD HEADER
                        ================================================== */}

                        <div className="mb-6">

                            <h3 className="text-xl
                                           font-bold
                                           text-gray-800">

                                Doctor Dashboard

                            </h3>

                            <p className="text-sm
                                          text-gray-500
                                          mt-1">

                                Overview of your appointments,
                                patients, and medical records.

                            </p>

                        </div>


                        {/* ==================================================
                            DOCTOR ERROR
                        ================================================== */}

                        {doctorDashboardError && (

                            <div className="mb-6
                                            p-4
                                            bg-red-100
                                            border
                                            border-red-300
                                            text-red-700
                                            rounded-lg
                                            flex
                                            flex-col
                                            sm:flex-row
                                            sm:items-center
                                            sm:justify-between
                                            gap-3">

                                <span>
                                    {doctorDashboardError}
                                </span>


                                <button

                                    onClick={fetchDoctorDashboard}

                                    className="flex
                                               items-center
                                               justify-center
                                               gap-2
                                               px-4
                                               py-2
                                               bg-white
                                               border
                                               border-red-300
                                               rounded-lg
                                               text-red-600
                                               hover:bg-red-50"

                                >

                                    <RefreshIcon
                                        fontSize="small"
                                    />

                                    Try Again

                                </button>

                            </div>

                        )}


                        {/* ==================================================
                            DOCTOR SUMMARY CARDS
                        ================================================== */}

                        <div className="grid grid-cols-1
                                        sm:grid-cols-2
                                        lg:grid-cols-4
                                        gap-5
                                        mb-8">


                            {/* ==================================================
                                TODAY'S APPOINTMENTS
                            ================================================== */}

                            <div className="bg-white
                                            rounded-2xl
                                            shadow-sm
                                            border
                                            border-gray-100
                                            p-5">

                                <div className="flex
                                                items-center
                                                justify-between">

                                    <div className="bg-blue-100
                                                    text-blue-600
                                                    p-3
                                                    rounded-xl">

                                        <CalendarMonthIcon />

                                    </div>

                                </div>


                                <p className="text-sm
                                              text-gray-500
                                              mt-5">

                                    Today's Appointments

                                </p>


                                <p className="text-3xl
                                              font-bold
                                              text-gray-800
                                              mt-1">

                                    {loadingDoctorDashboard
                                        ? "..."
                                        : doctorDashboard?.todaysAppointments?.length || 0
                                    }

                                </p>

                            </div>


                            {/* ==================================================
                                UPCOMING APPOINTMENTS
                            ================================================== */}

                            <div className="bg-white
                                            rounded-2xl
                                            shadow-sm
                                            border
                                            border-gray-100
                                            p-5">

                                <div className="bg-green-100
                                                text-green-600
                                                p-3
                                                rounded-xl
                                                w-fit">

                                    <EventAvailableIcon />

                                </div>


                                <p className="text-sm
                                              text-gray-500
                                              mt-5">

                                    Upcoming Appointments

                                </p>


                                <p className="text-3xl
                                              font-bold
                                              text-gray-800
                                              mt-1">

                                    {loadingDoctorDashboard
                                        ? "..."
                                        : doctorDashboard?.upcomingAppointments?.length || 0
                                    }

                                </p>

                            </div>


                            {/* ==================================================
                                PENDING REQUESTS
                            ================================================== */}

                            <div className="bg-white
                                            rounded-2xl
                                            shadow-sm
                                            border
                                            border-gray-100
                                            p-5">

                                <div className="bg-yellow-100
                                                text-yellow-600
                                                p-3
                                                rounded-xl
                                                w-fit">

                                    <PendingActionsIcon />

                                </div>


                                <p className="text-sm
                                              text-gray-500
                                              mt-5">

                                    Pending Requests

                                </p>


                                <p className="text-3xl
                                              font-bold
                                              text-gray-800
                                              mt-1">

                                    {loadingDoctorDashboard
                                        ? "..."
                                        : doctorDashboard?.pendingAppointments?.length || 0
                                    }

                                </p>

                            </div>


                            {/* ==================================================
                                TOTAL PATIENTS
                            ================================================== */}

                            <div className="bg-white
                                            rounded-2xl
                                            shadow-sm
                                            border
                                            border-gray-100
                                            p-5">

                                <div className="bg-purple-100
                                                text-purple-600
                                                p-3
                                                rounded-xl
                                                w-fit">

                                    <PeopleIcon />

                                </div>


                                <p className="text-sm
                                              text-gray-500
                                              mt-5">

                                    Total Patients

                                </p>


                                <p className="text-3xl
                                              font-bold
                                              text-gray-800
                                              mt-1">

                                    {loadingDoctorDashboard
                                        ? "..."
                                        : doctorDashboard?.patientCount || 0
                                    }

                                </p>

                            </div>

                        </div>


                        {/* ==================================================
                            REFRESH DOCTOR DASHBOARD
                        ================================================== */}

                        <div className="flex justify-end mb-5">

                            <button

                                onClick={fetchDoctorDashboard}

                                disabled={loadingDoctorDashboard}

                                className="flex
                                           items-center
                                           gap-2
                                           px-4
                                           py-2
                                           border
                                           border-gray-300
                                           bg-white
                                           text-gray-600
                                           rounded-lg
                                           hover:bg-gray-50
                                           disabled:opacity-50
                                           transition"

                            >

                                <RefreshIcon
                                    fontSize="small"
                                />

                                {loadingDoctorDashboard
                                    ? "Refreshing..."
                                    : "Refresh Dashboard"
                                }

                            </button>

                        </div>


                        {/* ==================================================
                            TODAY'S + UPCOMING APPOINTMENTS
                        ================================================== */}

                        <div className="grid grid-cols-1
                                        lg:grid-cols-2
                                        gap-6
                                        mb-8">


                            {/* ==================================================
                                TODAY'S APPOINTMENTS
                            ================================================== */}

                            <div className="bg-white
                                            rounded-2xl
                                            shadow-sm
                                            border
                                            border-gray-100
                                            p-6">

                                <div className="flex
                                                items-center
                                                justify-between
                                                mb-6">

                                    <div>

                                        <h3 className="text-lg
                                                       font-bold
                                                       text-gray-800">

                                            Today's Appointments

                                        </h3>

                                        <p className="text-sm
                                                      text-gray-500
                                                      mt-1">

                                            Your scheduled appointments for today.

                                        </p>

                                    </div>


                                    <CalendarMonthIcon
                                        className="text-blue-600"
                                    />

                                </div>


                                {loadingDoctorDashboard ? (

                                    <div className="py-8
                                                    text-center
                                                    text-gray-500">

                                        Loading appointments...

                                    </div>

                                ) : doctorDashboard?.todaysAppointments?.length === 0 ? (

                                    <div className="py-8
                                                    text-center">

                                        <CalendarMonthIcon
                                            className="text-gray-300"
                                            sx={{ fontSize: 45 }}
                                        />

                                        <p className="text-gray-500 mt-3">

                                            No appointments scheduled for today.

                                        </p>

                                    </div>

                                ) : (

                                    <div className="space-y-3">

                                        {doctorDashboard?.todaysAppointments?.map(
                                            (appointment) => (

                                                <div

                                                    key={appointment.id}

                                                    className="border
                                                               border-gray-200
                                                               rounded-xl
                                                               p-4
                                                               hover:border-blue-200
                                                               transition"

                                                >

                                                    <div className="flex
                                                                    items-center
                                                                    justify-between
                                                                    gap-3">

                                                        <div>

                                                            <p className="font-semibold
                                                                          text-gray-800">

                                                                {appointment.patient?.name}

                                                            </p>

                                                            <p className="text-sm
                                                                          text-gray-500
                                                                          mt-1">

                                                                {formatAppointmentDate(
                                                                    appointment.appointmentDate
                                                                )}

                                                            </p>

                                                        </div>


                                                        <span className={`px-3
                                                                         py-1
                                                                         rounded-full
                                                                         text-xs
                                                                         font-semibold
                                                                         ${
                                                                            appointment.status === "CONFIRMED"
                                                                                ? "bg-green-100 text-green-700"
                                                                                : appointment.status === "PENDING"
                                                                                    ? "bg-yellow-100 text-yellow-700"
                                                                                    : appointment.status === "COMPLETED"
                                                                                        ? "bg-blue-100 text-blue-700"
                                                                                        : "bg-gray-100 text-gray-600"
                                                                         }`}>

                                                            {appointment.status}

                                                        </span>

                                                    </div>


                                                    {appointment.reason && (

                                                        <p className="text-sm
                                                                      text-gray-500
                                                                      mt-3">

                                                            <span className="font-medium">
                                                                Reason:
                                                            </span>{" "}

                                                            {appointment.reason}

                                                        </p>

                                                    )}

                                                </div>

                                            )
                                        )}

                                    </div>

                                )}

                            </div>


                            {/* ==================================================
                                UPCOMING APPOINTMENTS
                            ================================================== */}

                            <div className="bg-white
                                            rounded-2xl
                                            shadow-sm
                                            border
                                            border-gray-100
                                            p-6">

                                <div className="flex
                                                items-center
                                                justify-between
                                                mb-6">

                                    <div>

                                        <h3 className="text-lg
                                                       font-bold
                                                       text-gray-800">

                                            Upcoming Appointments

                                        </h3>

                                        <p className="text-sm
                                                      text-gray-500
                                                      mt-1">

                                            Your next scheduled patient visits.

                                        </p>

                                    </div>


                                    <EventAvailableIcon
                                        className="text-green-600"
                                    />

                                </div>


                                {loadingDoctorDashboard ? (

                                    <div className="py-8
                                                    text-center
                                                    text-gray-500">

                                        Loading appointments...

                                    </div>

                                ) : doctorDashboard?.upcomingAppointments?.length === 0 ? (

                                    <div className="py-8
                                                    text-center">

                                        <EventAvailableIcon
                                            className="text-gray-300"
                                            sx={{ fontSize: 45 }}
                                        />

                                        <p className="text-gray-500 mt-3">

                                            No upcoming appointments.

                                        </p>

                                    </div>

                                ) : (

                                    <div className="space-y-3">

                                        {doctorDashboard?.upcomingAppointments?.map(
                                            (appointment) => (

                                                <div

                                                    key={appointment.id}

                                                    className="border
                                                               border-gray-200
                                                               rounded-xl
                                                               p-4
                                                               hover:border-green-200
                                                               transition"

                                                >

                                                    <div className="flex
                                                                    items-center
                                                                    justify-between
                                                                    gap-3">

                                                        <div>

                                                            <p className="font-semibold
                                                                          text-gray-800">

                                                                {appointment.patient?.name}

                                                            </p>

                                                            <p className="text-sm
                                                                          text-gray-500
                                                                          mt-1">

                                                                {formatAppointmentDate(
                                                                    appointment.appointmentDate
                                                                )}

                                                            </p>

                                                        </div>


                                                        <span className={`px-3
                                                                         py-1
                                                                         rounded-full
                                                                         text-xs
                                                                         font-semibold
                                                                         ${
                                                                            appointment.status === "CONFIRMED"
                                                                                ? "bg-green-100 text-green-700"
                                                                                : appointment.status === "PENDING"
                                                                                    ? "bg-yellow-100 text-yellow-700"
                                                                                    : "bg-gray-100 text-gray-600"
                                                                         }`}>

                                                            {appointment.status}

                                                        </span>

                                                    </div>

                                                </div>

                                            )
                                        )}

                                    </div>

                                )}

                            </div>

                        </div>


                        {/* ==================================================
                            PENDING APPOINTMENT REQUESTS
                        ================================================== */}

                        <div className="bg-white
                                        rounded-2xl
                                        shadow-sm
                                        border
                                        border-gray-100
                                        p-6
                                        mb-8">

                            <div className="flex
                                            items-center
                                            justify-between
                                            mb-6">

                                <div>

                                    <h3 className="text-lg
                                                   font-bold
                                                   text-gray-800">

                                        Pending Appointment Requests

                                    </h3>

                                    <p className="text-sm
                                                  text-gray-500
                                                  mt-1">

                                        Appointment requests waiting for your review.

                                    </p>

                                </div>


                                <PendingActionsIcon
                                    className="text-yellow-600"
                                />

                            </div>


                            {loadingDoctorDashboard ? (

                                <div className="py-8
                                                text-center
                                                text-gray-500">

                                    Loading requests...

                                </div>

                            ) : doctorDashboard?.pendingAppointments?.length === 0 ? (

                                <div className="py-8
                                                text-center">

                                    <CheckCircleIcon
                                        className="text-green-400"
                                        sx={{ fontSize: 45 }}
                                    />

                                    <p className="text-gray-500 mt-3">

                                        No pending appointment requests.

                                    </p>

                                </div>

                            ) : (

                                <div className="space-y-4">

                                    {doctorDashboard?.pendingAppointments?.map(
                                        (appointment) => (

                                            <div

                                                key={appointment.id}

                                                className="border
                                                           border-gray-200
                                                           rounded-xl
                                                           p-5"

                                            >

                                                <div className="flex
                                                                flex-col
                                                                md:flex-row
                                                                md:items-center
                                                                md:justify-between
                                                                gap-4">


                                                    <div>

                                                        <h4 className="font-semibold
                                                                       text-gray-800">

                                                            {appointment.patient?.name}

                                                        </h4>


                                                        <p className="text-sm
                                                                      text-gray-500
                                                                      mt-1">

                                                            {appointment.patient?.email}

                                                        </p>


                                                        <p className="text-sm
                                                                      text-gray-500
                                                                      mt-2">

                                                            Requested appointment:{" "}

                                                            {formatAppointmentDate(
                                                                appointment.appointmentDate
                                                            )}

                                                        </p>


                                                        {appointment.reason && (

                                                            <p className="text-sm
                                                                          text-gray-500
                                                                          mt-2">

                                                                <span className="font-medium">
                                                                    Reason:
                                                                </span>{" "}

                                                                {appointment.reason}

                                                            </p>

                                                        )}

                                                    </div>


                                                    <button

                                                        onClick={() =>
                                                            navigate(
                                                                `/appointments/${appointment.id}`
                                                            )
                                                        }

                                                        className="px-4
                                                                   py-2
                                                                   bg-blue-600
                                                                   text-white
                                                                   rounded-lg
                                                                   font-semibold
                                                                   hover:bg-blue-700
                                                                   transition"

                                                    >

                                                        Review Request

                                                    </button>

                                                </div>

                                            </div>

                                        )
                                    )}

                                </div>

                            )}

                        </div>


                        {/* ==================================================
                            RECENT MEDICAL RECORDS
                        ================================================== */}

                        <div className="bg-white
                                        rounded-2xl
                                        shadow-sm
                                        border
                                        border-gray-100
                                        p-6
                                        mb-8">

                            <div className="flex
                                            items-center
                                            justify-between
                                            mb-6">

                                <div>

                                    <h3 className="text-lg
                                                   font-bold
                                                   text-gray-800">

                                        Recent Medical Records

                                    </h3>

                                    <p className="text-sm
                                                  text-gray-500
                                                  mt-1">

                                        Recently created patient medical records.

                                    </p>

                                </div>


                                <MedicalInformationIcon
                                    className="text-indigo-600"
                                />

                            </div>


                            {loadingDoctorDashboard ? (

                                <div className="py-8
                                                text-center
                                                text-gray-500">

                                    Loading medical records...

                                </div>

                            ) : doctorDashboard?.recentMedicalRecords?.length === 0 ? (

                                <div className="py-8
                                                text-center">

                                    <MedicalInformationIcon
                                        className="text-gray-300"
                                        sx={{ fontSize: 45 }}
                                    />

                                    <p className="text-gray-500 mt-3">

                                        No medical records found.

                                    </p>

                                </div>

                            ) : (

                                <div className="overflow-x-auto">

                                    <table className="w-full">

                                        <thead>

                                            <tr className="border-b
                                                           border-gray-200">

                                                <th className="text-left
                                                               py-3
                                                               px-3
                                                               text-sm
                                                               font-semibold
                                                               text-gray-600">

                                                    Patient

                                                </th>

                                                <th className="text-left
                                                               py-3
                                                               px-3
                                                               text-sm
                                                               font-semibold
                                                               text-gray-600">

                                                    Diagnosis

                                                </th>

                                                <th className="text-left
                                                               py-3
                                                               px-3
                                                               text-sm
                                                               font-semibold
                                                               text-gray-600">

                                                    Date

                                                </th>

                                            </tr>

                                        </thead>


                                        <tbody>

                                            {doctorDashboard?.recentMedicalRecords?.map(
                                                (record) => (

                                                    <tr

                                                        key={record.id}

                                                        className="border-b
                                                                   border-gray-100
                                                                   hover:bg-gray-50
                                                                   transition"

                                                    >

                                                        <td className="py-4
                                                                       px-3">

                                                            <p className="font-medium
                                                                          text-gray-800">

                                                                {record.patient?.name}

                                                            </p>

                                                        </td>


                                                        <td className="py-4
                                                                       px-3">

                                                            <p className="text-sm
                                                                          text-gray-600">

                                                                {record.diagnosis ||
                                                                    "Not specified"}

                                                            </p>

                                                        </td>


                                                        <td className="py-4
                                                                       px-3">

                                                            <p className="text-sm
                                                                          text-gray-500">

                                                                {formatRecordDate(
                                                                    record.createdAt
                                                                )}

                                                            </p>

                                                        </td>

                                                    </tr>

                                                )
                                            )}

                                        </tbody>

                                    </table>

                                </div>

                            )}

                        </div>


                        {/* ==================================================
                            DOCTOR QUICK ACTIONS
                        ================================================== */}

                        <div className="mb-5">

                            <h3 className="text-xl
                                           font-bold
                                           text-gray-800">

                                Quick Actions

                            </h3>

                            <p className="text-sm
                                          text-gray-500
                                          mt-1">

                                Quickly access your most-used doctor tools.

                            </p>

                        </div>


                        <div className="grid grid-cols-1
                                        md:grid-cols-2
                                        lg:grid-cols-3
                                        gap-6
                                        mb-8">


                            {/* APPOINTMENTS */}

                            <button

                                onClick={() =>
                                    navigate("/appointments")
                                }

                                className="bg-white
                                           rounded-2xl
                                           shadow-sm
                                           border
                                           border-gray-100
                                           p-6
                                           text-left
                                           hover:shadow-md
                                           hover:border-blue-200
                                           transition"

                            >

                                <div className="bg-blue-100
                                                text-blue-600
                                                p-3
                                                rounded-xl
                                                w-fit
                                                mb-5">

                                    <CalendarMonthIcon />

                                </div>


                                <h3 className="text-lg
                                               font-semibold
                                               text-gray-800">

                                    Appointments

                                </h3>


                                <p className="text-sm
                                              text-gray-500
                                              mt-2">

                                    View and manage your patient appointments.

                                </p>

                            </button>


                            {/* MEDICAL RECORDS */}

                            <button

                                onClick={() =>
                                    navigate("/medical-records")
                                }

                                className="bg-white
                                           rounded-2xl
                                           shadow-sm
                                           border
                                           border-gray-100
                                           p-6
                                           text-left
                                           hover:shadow-md
                                           hover:border-indigo-200
                                           transition"

                            >

                                <div className="bg-indigo-100
                                                text-indigo-600
                                                p-3
                                                rounded-xl
                                                w-fit
                                                mb-5">

                                    <MedicalInformationIcon />

                                </div>


                                <h3 className="text-lg
                                               font-semibold
                                               text-gray-800">

                                    Medical Records

                                </h3>


                                <p className="text-sm
                                              text-gray-500
                                              mt-2">

                                    View and manage your patient medical records.

                                </p>

                            </button>


                            {/* AVAILABILITY */}

                            <button

                                onClick={() =>
                                    navigate("/doctor/availability")
                                }

                                className="bg-white
                                           rounded-2xl
                                           shadow-sm
                                           border
                                           border-gray-100
                                           p-6
                                           text-left
                                           hover:shadow-md
                                           hover:border-purple-200
                                           transition"

                            >

                                <div className="bg-purple-100
                                                text-purple-600
                                                p-3
                                                rounded-xl
                                                w-fit
                                                mb-5">

                                    <AccessTimeIcon />

                                </div>


                                <h3 className="text-lg
                                               font-semibold
                                               text-gray-800">

                                    Doctor Availability

                                </h3>


                                <p className="text-sm
                                              text-gray-500
                                              mt-2">

                                    Set and manage your available
                                    days and appointment hours.

                                </p>

                            </button>


                            {/* PROFILE */}

                            <button

                                onClick={() =>
                                    navigate("/profile")
                                }

                                className="bg-white
                                           rounded-2xl
                                           shadow-sm
                                           border
                                           border-gray-100
                                           p-6
                                           text-left
                                           hover:shadow-md
                                           hover:border-green-200
                                           transition"

                            >

                                <div className="bg-green-100
                                                text-green-600
                                                p-3
                                                rounded-xl
                                                w-fit
                                                mb-5">

                                    <PersonIcon />

                                </div>


                                <h3 className="text-lg
                                               font-semibold
                                               text-gray-800">

                                    My Profile

                                </h3>


                                <p className="text-sm
                                              text-gray-500
                                              mt-2">

                                    View and update your personal information.

                                </p>

                            </button>


                        </div>

                    </>

                )}


                {/* ==================================================
                    PATIENT DASHBOARD
                ================================================== */}

                {!isAdmin && !isDoctor && (

                    <>

                        {/* ==================================================
                            QUICK ACTION CARDS
                        ================================================== */}

                        <div className="grid grid-cols-1
                                        md:grid-cols-2
                                        lg:grid-cols-3
                                        gap-6">


                            {/* ==================================================
                                APPOINTMENTS
                            ================================================== */}

                            <button

                                onClick={() =>
                                    navigate("/appointments")
                                }

                                className="bg-white
                                           rounded-2xl
                                           shadow-sm
                                           border
                                           border-gray-100
                                           p-6
                                           text-left
                                           hover:shadow-md
                                           hover:border-blue-200
                                           transition"

                            >

                                <div className="bg-blue-100
                                                text-blue-600
                                                p-3
                                                rounded-xl
                                                w-fit
                                                mb-5">

                                    <CalendarMonthIcon />

                                </div>


                                <h3 className="text-lg
                                               font-semibold
                                               text-gray-800">

                                    Appointments

                                </h3>


                                <p className="text-sm
                                              text-gray-500
                                              mt-2">

                                    Book and manage your healthcare appointments.

                                </p>

                            </button>


                            {/* ==================================================
                                MEDICAL RECORDS
                            ================================================== */}

                            <button

                                onClick={() =>
                                    navigate("/medical-records")
                                }

                                className="bg-white
                                           rounded-2xl
                                           shadow-sm
                                           border
                                           border-gray-100
                                           p-6
                                           text-left
                                           hover:shadow-md
                                           hover:border-blue-200
                                           transition"

                            >

                                <div className="bg-indigo-100
                                                text-indigo-600
                                                p-3
                                                rounded-xl
                                                w-fit
                                                mb-5">

                                    <MedicalInformationIcon />

                                </div>


                                <h3 className="text-lg
                                               font-semibold
                                               text-gray-800">

                                    Medical Records

                                </h3>


                                <p className="text-sm
                                              text-gray-500
                                              mt-2">

                                    View your medical history and healthcare records.

                                </p>

                            </button>


                            {/* ==================================================
                                MY PROFILE
                            ================================================== */}

                            <button

                                onClick={() =>
                                    navigate("/profile")
                                }

                                className="bg-white
                                           rounded-2xl
                                           shadow-sm
                                           border
                                           border-gray-100
                                           p-6
                                           text-left
                                           hover:shadow-md
                                           hover:border-blue-200
                                           transition"

                            >

                                <div className="bg-green-100
                                                text-green-600
                                                p-3
                                                rounded-xl
                                                w-fit
                                                mb-5">

                                    <PersonIcon />

                                </div>


                                <h3 className="text-lg
                                               font-semibold
                                               text-gray-800">

                                    My Profile

                                </h3>


                                <p className="text-sm
                                              text-gray-500
                                              mt-2">

                                    View and update your personal information.

                                </p>

                            </button>


                        </div>

                    </>

                )}

            </main>

        </div>

    );

}


export default Dashboard;