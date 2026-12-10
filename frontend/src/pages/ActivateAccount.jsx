import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/axios";

// ==================================================
// MATERIAL UI ICON
// ==================================================

import LockResetIcon from "@mui/icons-material/LockReset";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";


// ==================================================
// ACTIVATE ACCOUNT COMPONENT
// ==================================================

function ActivateAccount() {

    // ==================================================
    // NAVIGATION
    // ==================================================

    const navigate = useNavigate();


    // ==================================================
    // GET TOKEN FROM URL
    // ==================================================

    const [searchParams] = useSearchParams();

    const token =
        searchParams.get("token");


    // ==================================================
    // STATE
    // ==================================================

    const [password, setPassword] = useState("");

    const [confirmPassword, setConfirmPassword] =
        useState("");

    const [loading, setLoading] =
        useState(false);

    const [success, setSuccess] =
        useState(false);

    const [error, setError] =
        useState("");


// ==================================================
// ACTIVATE ACCOUNT
// ==================================================

const handleActivate = async (event) => {

    event.preventDefault();

    setError("");

    setSuccess(false);


    // --------------------------------------------------
    // CHECK TOKEN
    // --------------------------------------------------

    if (!token) {

        setError(
            "Invalid activation link."
        );

        return;

    }


    // --------------------------------------------------
    // CHECK PASSWORD
    // --------------------------------------------------

    if (password.length < 8) {

        setError(
            "Password must be at least 8 characters long."
        );

        return;

    }


    // --------------------------------------------------
    // CHECK PASSWORD MATCH
    // --------------------------------------------------

    if (password !== confirmPassword) {

        setError(
            "Passwords do not match."
        );

        return;

    }


    try {

        setLoading(true);


        // --------------------------------------------------
        // SEND ACTIVATION REQUEST
        // --------------------------------------------------

        const response = await api.post(

            "/auth/activate-account",

            {
                token,
                password
            }

        );


        console.log(
            "Activation response:",
            response.data
        );


        // --------------------------------------------------
        // SUCCESS
        // --------------------------------------------------

        setSuccess(true);


    } catch (error) {

        console.error(
            "Account activation error:",
            error
        );


        setError(

            error.response?.data?.message ||

            "Unable to activate your account."

        );


    } finally {

        setLoading(false);

    }

};


// ==================================================
// SUCCESS SCREEN
// ==================================================

if (success) {

    return (

        <div className="min-h-screen bg-gray-100 flex items-center justify-center px-6">

            <div className="bg-white rounded-2xl shadow-sm p-10 w-full max-w-md text-center">


                <div className="flex justify-center mb-5">

                    <div className="bg-green-100 text-green-600 p-4 rounded-full">

                        <CheckCircleIcon
                            sx={{ fontSize: 48 }}
                        />

                    </div>

                </div>


                <h1 className="text-2xl font-bold text-gray-800">

                    Account Activated

                </h1>


                <p className="text-gray-500 mt-3">

                    Your account has been activated successfully.

                    You can now log in using your new password.

                </p>


                <button

                    onClick={() =>
                        navigate("/login")
                    }

                    className="mt-6 w-full
                               bg-blue-600
                               text-white
                               py-3
                               rounded-lg
                               font-semibold
                               hover:bg-blue-700
                               transition"

                >

                    Go to Login

                </button>

            </div>

        </div>

    );

}


// ==================================================
// MAIN UI
// ==================================================

return (

    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-6">

        <div className="bg-white rounded-2xl shadow-sm p-8 w-full max-w-md">


            {/* ==================================================
                HEADER
            ================================================== */}

            <div className="text-center mb-8">

                <div className="flex justify-center mb-4">

                    <div className="bg-blue-100 text-blue-600 p-4 rounded-full">

                        <LockResetIcon
                            sx={{ fontSize: 40 }}
                        />

                    </div>

                </div>


                <h1 className="text-2xl font-bold text-gray-800">

                    Activate Your Account

                </h1>


                <p className="text-gray-500 mt-2">

                    Set a password to activate your patient account.

                </p>

            </div>


            {/* ==================================================
                ERROR
            ================================================== */}

            {error && (

                <div className="mb-6 p-4
                                bg-red-50
                                border
                                border-red-200
                                text-red-700
                                rounded-lg
                                flex
                                items-start
                                gap-3">

                    <ErrorIcon fontSize="small" />

                    <span>

                        {error}

                    </span>

                </div>

            )}


            {/* ==================================================
                NO TOKEN
            ================================================== */}

            {!token && (

                <div className="mb-6 p-4
                                bg-red-50
                                border
                                border-red-200
                                text-red-700
                                rounded-lg">

                    This activation link is invalid or missing.

                </div>

            )}


            {/* ==================================================
                ACTIVATION FORM
            ================================================== */}

            {token && (

                <form
                    onSubmit={handleActivate}
                >


                    {/* ==================================================
                        PASSWORD
                    ================================================== */}

                    <div className="mb-5">

                        <label className="block
                                          text-sm
                                          font-medium
                                          text-gray-700
                                          mb-2">

                            New Password

                        </label>


                        <input

                            type="password"

                            value={password}

                            onChange={(event) =>
                                setPassword(
                                    event.target.value
                                )
                            }

                            placeholder="Enter your new password"

                            className="w-full
                                       border
                                       border-gray-300
                                       rounded-lg
                                       px-4
                                       py-3
                                       focus:outline-none
                                       focus:ring-2
                                       focus:ring-blue-500"

                        />

                    </div>


                    {/* ==================================================
                        CONFIRM PASSWORD
                    ================================================== */}

                    <div className="mb-6">

                        <label className="block
                                          text-sm
                                          font-medium
                                          text-gray-700
                                          mb-2">

                            Confirm Password

                        </label>


                        <input

                            type="password"

                            value={confirmPassword}

                            onChange={(event) =>
                                setConfirmPassword(
                                    event.target.value
                                )
                            }

                            placeholder="Confirm your new password"

                            className="w-full
                                       border
                                       border-gray-300
                                       rounded-lg
                                       px-4
                                       py-3
                                       focus:outline-none
                                       focus:ring-2
                                       focus:ring-blue-500"

                        />

                    </div>


                    {/* ==================================================
                        ACTIVATE BUTTON
                    ================================================== */}

                    <button

                        type="submit"

                        disabled={loading}

                        className="w-full
                                   bg-blue-600
                                   text-white
                                   py-3
                                   rounded-lg
                                   font-semibold
                                   hover:bg-blue-700
                                   disabled:opacity-50
                                   transition"

                    >

                        {loading
                            ? "Activating..."
                            : "Activate Account"
                        }

                    </button>


                </form>

            )}

        </div>

    </div>

);

}


export default ActivateAccount;

