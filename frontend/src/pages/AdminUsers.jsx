import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

// Material UI Icons
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PeopleIcon from "@mui/icons-material/People";
import PersonIcon from "@mui/icons-material/Person";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import RefreshIcon from "@mui/icons-material/Refresh";
import BlockIcon from "@mui/icons-material/Block";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";


function AdminUsers() {

    // ==================================================
    // NAVIGATION
    // ==================================================

    const navigate = useNavigate();


    // ==================================================
    // STATE
    // ==================================================

    const [users, setUsers] = useState([]);

    const [selectedRole, setSelectedRole] = useState("ALL");

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [processingUserId, setProcessingUserId] = useState(null);


    // ==================================================
    // GET USERS
    // ==================================================

    const fetchUsers = async () => {

        try {

            setLoading(true);

            setError("");


            // -------------------------------------------------
            // BUILD REQUEST URL
            // -------------------------------------------------

            let url = "/admin/users";


            if (selectedRole !== "ALL") {

                url += `?role=${selectedRole}`;

            }


            // -------------------------------------------------
            // GET USERS
            // -------------------------------------------------

            const response = await api.get(url);


            setUsers(
                response.data.users || []
            );


        } catch (error) {

            console.error(
                "Error fetching users:",
                error
            );


            setError(
                error.response?.data?.message ||
                "Unable to load users."
            );


        } finally {

            setLoading(false);

        }

    };


    // ==================================================
    // LOAD USERS
    // ==================================================

    useEffect(() => {

        fetchUsers();

    }, [selectedRole]);


    // ==================================================
    // DEACTIVATE USER
    // ==================================================

    const handleDeactivateUser = async (
        userId,
        userName
    ) => {

        // -------------------------------------------------
        // CONFIRM ACTION
        // -------------------------------------------------

        const confirmed = window.confirm(
            `Are you sure you want to deactivate ${userName}?`
        );


        if (!confirmed) {

            return;

        }


        try {

            setProcessingUserId(userId);

            setError("");


            // -------------------------------------------------
            // DEACTIVATE USER
            // -------------------------------------------------

            await api.patch(
                `/admin/users/${userId}/deactivate`
            );


            // -------------------------------------------------
            // REFRESH USER LIST
            // -------------------------------------------------

            await fetchUsers();


        } catch (error) {

            console.error(
                "Deactivate user error:",
                error
            );


            setError(
                error.response?.data?.message ||
                "Unable to deactivate user."
            );


        } finally {

            setProcessingUserId(null);

        }

    };


    // ==================================================
    // REACTIVATE USER
    // ==================================================

    const handleReactivateUser = async (
        userId
    ) => {

        try {

            setProcessingUserId(userId);

            setError("");


            // -------------------------------------------------
            // REACTIVATE USER
            // -------------------------------------------------

            await api.patch(
                `/admin/users/${userId}/reactivate`
            );


            // -------------------------------------------------
            // REFRESH USER LIST
            // -------------------------------------------------

            await fetchUsers();


        } catch (error) {

            console.error(
                "Reactivate user error:",
                error
            );


            setError(
                error.response?.data?.message ||
                "Unable to reactivate user."
            );


        } finally {

            setProcessingUserId(null);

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
    // ROLE STYLING
    // ==================================================

    const getRoleClasses = (role) => {

        switch (role) {

            case "ADMIN":

                return "bg-purple-100 text-purple-700";

            case "DOCTOR":

                return "bg-blue-100 text-blue-700";

            case "PATIENT":

            default:

                return "bg-green-100 text-green-700";

        }

    };


    // ==================================================
    // STATUS STYLING
    // ==================================================

    const getStatusClasses = (status) => {

        switch (status) {

            case "ACTIVE":

                return "bg-green-100 text-green-700";

            case "INACTIVE":

                return "bg-gray-200 text-gray-700";

            case "PENDING":

                return "bg-yellow-100 text-yellow-700";

            case "REJECTED":

                return "bg-red-100 text-red-700";

            default:

                return "bg-gray-100 text-gray-700";

        }

    };


    // ==================================================
    // ROLE ICON
    // ==================================================

    const getRoleIcon = (role) => {

        switch (role) {

            case "ADMIN":

                return (
                    <AdminPanelSettingsIcon
                        className="text-purple-600"
                    />
                );

            case "DOCTOR":

                return (
                    <MedicalServicesIcon
                        className="text-blue-600"
                    />
                );

            case "PATIENT":

            default:

                return (
                    <PersonIcon
                        className="text-green-600"
                    />
                );

        }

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

                                <PeopleIcon />

                            </div>


                            <div>

                                <h1 className="text-xl
                                               font-bold
                                               text-gray-800">

                                    User Management

                                </h1>

                                <p className="text-xs
                                              text-gray-500">

                                    Manage system users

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

                        User Management

                    </h2>


                    <p className="text-gray-500 mt-2">

                        View and manage users registered in the
                        healthcare appointment system.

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
                    FILTER + REFRESH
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
                                    lg:flex-row
                                    lg:items-center
                                    lg:justify-between
                                    gap-4">


                        {/* ------------------------------------------
                            ROLE FILTERS
                        ------------------------------------------- */}

                        <div>

                            <p className="text-sm
                                          font-semibold
                                          text-gray-700
                                          mb-3">

                                Filter by Role

                            </p>


                            <div className="flex
                                            flex-wrap
                                            gap-2">


                                {/* ALL */}

                                <button

                                    onClick={() =>
                                        setSelectedRole("ALL")
                                    }

                                    className={`
                                        px-4
                                        py-2
                                        rounded-lg
                                        text-sm
                                        font-semibold
                                        transition
                                        ${
                                            selectedRole === "ALL"
                                                ? "bg-blue-600 text-white"
                                                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                        }
                                    `}

                                >

                                    All

                                </button>


                                {/* PATIENTS */}

                                <button

                                    onClick={() =>
                                        setSelectedRole("PATIENT")
                                    }

                                    className={`
                                        px-4
                                        py-2
                                        rounded-lg
                                        text-sm
                                        font-semibold
                                        transition
                                        ${
                                            selectedRole === "PATIENT"
                                                ? "bg-green-600 text-white"
                                                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                        }
                                    `}

                                >

                                    Patients

                                </button>


                                {/* DOCTORS */}

                                <button

                                    onClick={() =>
                                        setSelectedRole("DOCTOR")
                                    }

                                    className={`
                                        px-4
                                        py-2
                                        rounded-lg
                                        text-sm
                                        font-semibold
                                        transition
                                        ${
                                            selectedRole === "DOCTOR"
                                                ? "bg-blue-600 text-white"
                                                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                        }
                                    `}

                                >

                                    Doctors

                                </button>


                                {/* ADMINS */}

                                <button

                                    onClick={() =>
                                        setSelectedRole("ADMIN")
                                    }

                                    className={`
                                        px-4
                                        py-2
                                        rounded-lg
                                        text-sm
                                        font-semibold
                                        transition
                                        ${
                                            selectedRole === "ADMIN"
                                                ? "bg-purple-600 text-white"
                                                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                        }
                                    `}

                                >

                                    Admins

                                </button>


                            </div>

                        </div>


                        {/* ------------------------------------------
                            REFRESH
                        ------------------------------------------- */}

                        <button

                            onClick={fetchUsers}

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
                    USER LIST
                ================================================== */}

                <div className="bg-white
                                rounded-2xl
                                shadow-sm
                                border
                                border-gray-100
                                overflow-hidden">


                    {/* ------------------------------------------
                        TABLE HEADER
                    ------------------------------------------- */}

                    <div className="px-6
                                    py-5
                                    border-b
                                    border-gray-100">

                        <h3 className="text-xl
                                       font-semibold
                                       text-gray-800">

                            Registered Users

                        </h3>


                        <p className="text-sm
                                      text-gray-500
                                      mt-1">

                            {loading
                                ? "Loading users..."
                                : `${users.length} user${
                                    users.length === 1
                                        ? ""
                                        : "s"
                                  } found`
                            }

                        </p>

                    </div>


                    {/* ------------------------------------------
                        LOADING
                    ------------------------------------------- */}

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

                                    <PeopleIcon
                                        fontSize="large"
                                    />

                                </div>

                            </div>


                            <p className="text-gray-500">

                                Loading users...

                            </p>

                        </div>

                    )}


                    {/* ------------------------------------------
                        NO USERS
                    ------------------------------------------- */}

                    {!loading &&
                     users.length === 0 && (

                        <div className="px-6
                                        py-12
                                        text-center">

                            <div className="flex
                                            justify-center
                                            mb-4">

                                <div className="bg-gray-100
                                                text-gray-500
                                                p-4
                                                rounded-full">

                                    <PeopleIcon
                                        fontSize="large"
                                    />

                                </div>

                            </div>


                            <h4 className="text-lg
                                           font-semibold
                                           text-gray-800">

                                No Users Found

                            </h4>


                            <p className="text-gray-500 mt-2">

                                There are no users matching
                                the selected filter.

                            </p>

                        </div>

                    )}


                    {/* ------------------------------------------
                        USER ROWS
                    ------------------------------------------- */}

                    {!loading &&
                     users.length > 0 && (

                        <div className="divide-y
                                        divide-gray-100">


                            {users.map(
                                (user) => (

                                <div

                                    key={user.id}

                                    className="p-6
                                               hover:bg-gray-50
                                               transition"

                                >

                                    <div className="flex
                                                    flex-col
                                                    lg:flex-row
                                                    lg:items-center
                                                    lg:justify-between
                                                    gap-5">


                                        {/* --------------------------------
                                            USER INFORMATION
                                        --------------------------------- */}

                                        <div className="flex
                                                        items-start
                                                        gap-4">


                                            <div className="bg-gray-100
                                                            p-3
                                                            rounded-full
                                                            shrink-0">

                                                {getRoleIcon(
                                                    user.role
                                                )}

                                            </div>


                                            <div>

                                                <h4 className="text-lg
                                                               font-semibold
                                                               text-gray-800">

                                                    {user.name}

                                                </h4>


                                                <p className="text-sm
                                                              text-gray-500
                                                              mt-1">

                                                    {user.email}

                                                </p>


                                                <p className="text-xs
                                                              text-gray-400
                                                              mt-2">

                                                    Registered{" "}

                                                    {formatDate(
                                                        user.createdAt
                                                    )}

                                                </p>

                                            </div>

                                        </div>


                                        {/* --------------------------------
                                            ROLE + STATUS + ACTION
                                        --------------------------------- */}

                                        <div className="flex
                                                        flex-wrap
                                                        items-center
                                                        gap-3">


                                            {/* ROLE */}

                                            <span

                                                className={`
                                                    px-3
                                                    py-1
                                                    text-xs
                                                    font-semibold
                                                    rounded-full
                                                    ${getRoleClasses(
                                                        user.role
                                                    )}
                                                `}

                                            >

                                                {user.role}

                                            </span>


                                            {/* STATUS */}

                                            <span

                                                className={`
                                                    px-3
                                                    py-1
                                                    text-xs
                                                    font-semibold
                                                    rounded-full
                                                    ${getStatusClasses(
                                                        user.status
                                                    )}
                                                `}

                                            >

                                                {user.status}

                                            </span>


                                            {/* --------------------------------
                                                DEACTIVATE
                                            --------------------------------- */}

                                            {user.status === "ACTIVE" && (

                                                <button

                                                    onClick={() =>
                                                        handleDeactivateUser(
                                                            user.id,
                                                            user.name
                                                        )
                                                    }

                                                    disabled={
                                                        processingUserId ===
                                                        user.id
                                                    }

                                                    className="flex
                                                               items-center
                                                               gap-2
                                                               px-3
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

                                                    <BlockIcon
                                                        fontSize="small"
                                                    />

                                                    {processingUserId === user.id
                                                        ? "Processing..."
                                                        : "Deactivate"
                                                    }

                                                </button>

                                            )}


                                            {/* --------------------------------
                                                REACTIVATE
                                            --------------------------------- */}

                                            {user.status === "INACTIVE" && (

                                                <button

                                                    onClick={() =>
                                                        handleReactivateUser(
                                                            user.id
                                                        )
                                                    }

                                                    disabled={
                                                        processingUserId ===
                                                        user.id
                                                    }

                                                    className="flex
                                                               items-center
                                                               gap-2
                                                               px-3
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

                                                    {processingUserId === user.id
                                                        ? "Processing..."
                                                        : "Reactivate"
                                                    }

                                                </button>

                                            )}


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


export default AdminUsers;