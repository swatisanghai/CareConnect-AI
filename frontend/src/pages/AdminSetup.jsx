import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";


// ==================================================
// ADMIN SETUP COMPONENT
// ==================================================

function AdminSetup() {

    // ==================================================
    // NAVIGATION
    // ==================================================

    const navigate = useNavigate();


    // ==================================================
    // STATE
    // ==================================================

    const [name, setName] = useState("");

    const [email, setEmail] = useState("");

    const [password, setPassword] = useState("");

    const [confirmPassword, setConfirmPassword] = useState("");

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    const [success, setSuccess] = useState("");


    // ==================================================
    // CREATE FIRST ADMIN
    // ==================================================

    const handleSubmit = async (event) => {

        event.preventDefault();

        setError("");

        setSuccess("");


        // ------------------------------------------------
        // VALIDATE PASSWORD
        // ------------------------------------------------

        if (password !== confirmPassword) {

            setError(
                "Passwords do not match."
            );

            return;

        }


        if (password.length < 8) {

            setError(
                "Password must be at least 8 characters long."
            );

            return;

        }


        try {

            setLoading(true);


            // ------------------------------------------------
            // CREATE FIRST ADMIN
            // ------------------------------------------------

            const response = await api.post(
                "/admin/setup",
                {
                    name,
                    email,
                    password
                }
            );


            setSuccess(
                response.data.message ||
                "Administrator account created successfully."
            );


            // ------------------------------------------------
            // REDIRECT TO LOGIN
            // ------------------------------------------------

            setTimeout(() => {

                navigate("/login");

            }, 2000);


        } catch (error) {

            console.error(
                "Admin setup error:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Unable to create administrator account."
            );

        } finally {

            setLoading(false);

        }

    };


    // ==================================================
    // MAIN UI
    // ==================================================

    return (

        <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">


            <div className="w-full max-w-lg">


                {/* ==================================================
                    CARD
                ================================================== */}

                <div className="bg-white rounded-2xl shadow-sm p-8">


                    {/* ==================================================
                        HEADER
                    ================================================== */}

                    <div className="text-center mb-8">

                        <div className="flex justify-center mb-4">

                            <div className="bg-blue-100 text-blue-600 p-4 rounded-full">

                                <AdminPanelSettingsIcon
                                    sx={{ fontSize: 42 }}
                                />

                            </div>

                        </div>


                        <h1 className="text-2xl font-bold text-gray-800">

                            Administrator Setup

                        </h1>


                        <p className="text-gray-500 mt-2">

                            Create the first administrator account
                            for the healthcare system.

                        </p>

                    </div>


                    {/* ==================================================
                        ERROR
                    ================================================== */}

                    {error && (

                        <div className="mb-6 p-4
                                        bg-red-100
                                        border border-red-300
                                        text-red-700
                                        rounded-lg">

                            {error}

                        </div>

                    )}


                    {/* ==================================================
                        SUCCESS
                    ================================================== */}

                    {success && (

                        <div className="mb-6 p-4
                                        bg-green-100
                                        border border-green-300
                                        text-green-700
                                        rounded-lg
                                        flex
                                        items-start
                                        gap-3">

                            <CheckCircleIcon />

                            <span>

                                {success}

                                <br />

                                Redirecting to login...

                            </span>

                        </div>

                    )}


                    {/* ==================================================
                        FORM
                    ================================================== */}

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5"
                    >


                        {/* ==================================================
                            NAME
                        ================================================== */}

                        <div>

                            <label
                                className="block
                                           text-sm
                                           font-medium
                                           text-gray-700
                                           mb-2"
                            >

                                Administrator Name

                            </label>


                            <div className="relative">

                                <PersonIcon
                                    className="absolute
                                               left-3
                                               top-1/2
                                               -translate-y-1/2
                                               text-gray-400"
                                />


                                <input

                                    type="text"

                                    value={name}

                                    onChange={(event) =>
                                        setName(event.target.value)
                                    }

                                    placeholder="Enter administrator name"

                                    required

                                    disabled={loading}

                                    className="w-full
                                               pl-11
                                               pr-4
                                               py-3
                                               border
                                               border-gray-300
                                               rounded-lg
                                               focus:outline-none
                                               focus:ring-2
                                               focus:ring-blue-500
                                               focus:border-blue-500
                                               disabled:bg-gray-100"

                                />

                            </div>

                        </div>


                        {/* ==================================================
                            EMAIL
                        ================================================== */}

                        <div>

                            <label
                                className="block
                                           text-sm
                                           font-medium
                                           text-gray-700
                                           mb-2"
                            >

                                Administrator Email

                            </label>


                            <div className="relative">

                                <EmailIcon
                                    className="absolute
                                               left-3
                                               top-1/2
                                               -translate-y-1/2
                                               text-gray-400"
                                />


                                <input

                                    type="email"

                                    value={email}

                                    onChange={(event) =>
                                        setEmail(event.target.value)
                                    }

                                    placeholder="admin@example.com"

                                    required

                                    disabled={loading}

                                    className="w-full
                                               pl-11
                                               pr-4
                                               py-3
                                               border
                                               border-gray-300
                                               rounded-lg
                                               focus:outline-none
                                               focus:ring-2
                                               focus:ring-blue-500
                                               focus:border-blue-500
                                               disabled:bg-gray-100"

                                />

                            </div>

                        </div>


                        {/* ==================================================
                            PASSWORD
                        ================================================== */}

                        <div>

                            <label
                                className="block
                                           text-sm
                                           font-medium
                                           text-gray-700
                                           mb-2"
                            >

                                Password

                            </label>


                            <div className="relative">

                                <LockIcon
                                    className="absolute
                                               left-3
                                               top-1/2
                                               -translate-y-1/2
                                               text-gray-400"
                                />


                                <input

                                    type="password"

                                    value={password}

                                    onChange={(event) =>
                                        setPassword(event.target.value)
                                    }

                                    placeholder="At least 8 characters"

                                    required

                                    disabled={loading}

                                    className="w-full
                                               pl-11
                                               pr-4
                                               py-3
                                               border
                                               border-gray-300
                                               rounded-lg
                                               focus:outline-none
                                               focus:ring-2
                                               focus:ring-blue-500
                                               focus:border-blue-500
                                               disabled:bg-gray-100"

                                />

                            </div>

                        </div>


                        {/* ==================================================
                            CONFIRM PASSWORD
                        ================================================== */}

                        <div>

                            <label
                                className="block
                                           text-sm
                                           font-medium
                                           text-gray-700
                                           mb-2"
                            >

                                Confirm Password

                            </label>


                            <div className="relative">

                                <LockIcon
                                    className="absolute
                                               left-3
                                               top-1/2
                                               -translate-y-1/2
                                               text-gray-400"
                                />


                                <input

                                    type="password"

                                    value={confirmPassword}

                                    onChange={(event) =>
                                        setConfirmPassword(
                                            event.target.value
                                        )
                                    }

                                    placeholder="Re-enter your password"

                                    required

                                    disabled={loading}

                                    className="w-full
                                               pl-11
                                               pr-4
                                               py-3
                                               border
                                               border-gray-300
                                               rounded-lg
                                               focus:outline-none
                                               focus:ring-2
                                               focus:ring-blue-500
                                               focus:border-blue-500
                                               disabled:bg-gray-100"

                                />

                            </div>

                        </div>


                        {/* ==================================================
                            SUBMIT
                        ================================================== */}

                        <button

                            type="submit"

                            disabled={loading || !!success}

                            className="w-full
                                       flex
                                       items-center
                                       justify-center
                                       gap-2
                                       bg-blue-600
                                       text-white
                                       py-3
                                       rounded-lg
                                       font-semibold
                                       hover:bg-blue-700
                                       disabled:opacity-50
                                       disabled:cursor-not-allowed
                                       transition"

                        >

                            <AdminPanelSettingsIcon
                                fontSize="small"
                            />

                            {loading
                                ? "Creating Administrator..."
                                : "Create Administrator"
                            }

                        </button>

                    </form>


                    {/* ==================================================
                        BACK TO LOGIN
                    ================================================== */}

                    <button

                        type="button"

                        onClick={() =>
                            navigate("/login")
                        }

                        className="w-full
                                   mt-5
                                   flex
                                   items-center
                                   justify-center
                                   gap-2
                                   text-gray-600
                                   hover:text-blue-600
                                   transition"

                    >

                        <ArrowBackIcon
                            fontSize="small"
                        />

                        Back to Login

                    </button>


                </div>


                {/* ==================================================
                    INFORMATION
                ================================================== */}

                <p className="text-center
                              text-xs
                              text-gray-500
                              mt-5">

                    Initial administrator setup is available only
                    until the first administrator account is created.

                </p>


            </div>

        </div>

    );

}


export default AdminSetup;