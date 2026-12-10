import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

// ==================================================
// MATERIAL UI ICONS
// ==================================================

import HistoryIcon from "@mui/icons-material/History";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WarningIcon from "@mui/icons-material/Warning";
import ErrorIcon from "@mui/icons-material/Error";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";


// ==================================================
// ADMIN IMPORT HISTORY COMPONENT
// ==================================================

function AdminImportHistory() {

    // ==================================================
    // AUTHENTICATION
    // ==================================================

    const { token } = useAuth();


    // ==================================================
    // NAVIGATION
    // ==================================================

    const navigate = useNavigate();


    // ==================================================
    // STATE
    // ==================================================

    const [importHistory, setImportHistory] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    // ==================================================
    // FETCH IMPORT HISTORY
    // ==================================================

    const fetchImportHistory = async () => {

        try {

            setLoading(true);

            setError("");


            const response =
                await api.get(

                    "/admin/import-history",

                    {

                        headers: {

                            Authorization:
                                `Bearer ${token}`

                        }

                    }

                );


            setImportHistory(
                response.data.importHistory || []
            );


        } catch (error) {

            console.error(
                "Error fetching import history:",
                error
            );


            setError(

                error.response?.data?.message ||

                "Unable to load import history."

            );


        } finally {

            setLoading(false);

        }

    };


    // ==================================================
    // LOAD IMPORT HISTORY
    // ==================================================

    useEffect(() => {

        if (token) {

            fetchImportHistory();

        }

    }, [token]);


    // ==================================================
    // FORMAT DATE
    // ==================================================

    const formatDate = (date) => {

        if (!date) {

            return "Not available";

        }


        return new Date(date).toLocaleString(

            "en-CA",

            {

                year: "numeric",

                month: "long",

                day: "numeric",

                hour: "numeric",

                minute: "2-digit"

            }

        );

    };


    // ==================================================
    // LOADING
    // ==================================================

    if (loading) {

        return (

            <div className="
                min-h-screen
                bg-gray-100
                flex
                items-center
                justify-center
            ">

                <div className="
                    bg-white
                    rounded-2xl
                    shadow-sm
                    p-10
                    text-center
                ">

                    <div className="
                        flex
                        justify-center
                        mb-4
                    ">

                        <div className="
                            bg-blue-100
                            text-blue-600
                            p-4
                            rounded-full
                        ">

                            <HistoryIcon
                                sx={{ fontSize: 40 }}
                            />

                        </div>

                    </div>


                    <p className="text-gray-500">

                        Loading import history...

                    </p>

                </div>

            </div>

        );

    }


    // ==================================================
    // MAIN UI
    // ==================================================

    return (

        <div className="
            min-h-screen
            bg-gray-100
        ">


            {/* ==================================================
                HEADER
            ================================================== */}

            <header className="
                bg-white
                shadow-sm
            ">

                <div className="
                    max-w-7xl
                    mx-auto
                    px-6
                    py-4
                ">

                    <div className="
                        flex
                        items-center
                        justify-between
                    ">


                        {/* LEFT */}

                        <div className="
                            flex
                            items-center
                            gap-3
                        ">

                            <div className="
                                bg-blue-600
                                text-white
                                p-2
                                rounded-lg
                            ">

                                <HistoryIcon />

                            </div>


                            <div>

                                <h1 className="
                                    text-xl
                                    font-bold
                                    text-gray-800
                                ">

                                    Import History

                                </h1>


                                <p className="
                                    text-xs
                                    text-gray-500
                                ">

                                    Review previous data imports

                                </p>

                            </div>

                        </div>


                        {/* BACK */}

                        <button

                            onClick={() =>
                                navigate("/dashboard")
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

                            <span className="
                                hidden
                                sm:inline
                            ">

                                Dashboard

                            </span>

                        </button>

                    </div>

                </div>

            </header>


            {/* ==================================================
                MAIN CONTENT
            ================================================== */}

            <main className="
                max-w-7xl
                mx-auto
                px-6
                py-10
            ">


                {/* ==================================================
                    PAGE INTRODUCTION
                ================================================== */}

                <div className="
                    flex
                    flex-col
                    sm:flex-row
                    sm:items-center
                    sm:justify-between
                    gap-4
                    mb-8
                ">


                    <div>

                        <h2 className="
                            text-3xl
                            font-bold
                            text-gray-800
                        ">

                            Import History

                        </h2>


                        <p className="
                            text-gray-500
                            mt-2
                        ">

                            View previous patient and system
                            data imports performed by administrators.

                        </p>

                    </div>


                    {/* IMPORT BUTTON */}

                    <button

                        onClick={() =>
                            navigate("/admin/import")
                        }

                        className="
                            flex
                            items-center
                            justify-center
                            gap-2
                            bg-blue-600
                            text-white
                            px-5
                            py-3
                            rounded-lg
                            font-semibold
                            hover:bg-blue-700
                            transition
                        "

                    >

                        <UploadFileIcon
                            fontSize="small"
                        />

                        New Import

                    </button>

                </div>


                {/* ==================================================
                    ERROR
                ================================================== */}

                {error && (

                    <div className="
                        mb-6
                        p-4
                        bg-red-100
                        border
                        border-red-300
                        text-red-700
                        rounded-lg
                    ">

                        {error}

                    </div>

                )}


                {/* ==================================================
                    NO HISTORY
                ================================================== */}

                {!error &&
                 importHistory.length === 0 && (

                    <div className="
                        bg-white
                        rounded-2xl
                        shadow-sm
                        p-12
                        text-center
                    ">

                        <div className="
                            flex
                            justify-center
                            mb-5
                        ">

                            <div className="
                                bg-blue-100
                                text-blue-600
                                p-5
                                rounded-full
                            ">

                                <HistoryIcon
                                    sx={{ fontSize: 48 }}
                                />

                            </div>

                        </div>


                        <h3 className="
                            text-xl
                            font-semibold
                            text-gray-800
                        ">

                            No import history

                        </h3>


                        <p className="
                            text-gray-500
                            mt-2
                        ">

                            Completed data imports will appear here.

                        </p>

                    </div>

                )}


                {/* ==================================================
                    IMPORT HISTORY
                ================================================== */}

                {!error &&
                 importHistory.length > 0 && (

                    <div className="
                        bg-white
                        rounded-2xl
                        shadow-sm
                        border
                        border-gray-100
                        overflow-hidden
                    ">


                        {/* ==================================================
                            TABLE
                        ================================================== */}

                        <div className="
                            overflow-x-auto
                        ">

                            <table className="
                                w-full
                                text-left
                            ">

                                <thead className="
                                    bg-gray-50
                                    border-b
                                    border-gray-200
                                ">

                                    <tr>

                                        <th className="
                                            px-6
                                            py-4
                                            text-xs
                                            font-semibold
                                            text-gray-500
                                            uppercase
                                            tracking-wide
                                        ">

                                            File

                                        </th>


                                        <th className="
                                            px-6
                                            py-4
                                            text-xs
                                            font-semibold
                                            text-gray-500
                                            uppercase
                                            tracking-wide
                                        ">

                                            Type

                                        </th>


                                        <th className="
                                            px-6
                                            py-4
                                            text-xs
                                            font-semibold
                                            text-gray-500
                                            uppercase
                                            tracking-wide
                                        ">

                                            Total

                                        </th>


                                        <th className="
                                            px-6
                                            py-4
                                            text-xs
                                            font-semibold
                                            text-gray-500
                                            uppercase
                                            tracking-wide
                                        ">

                                            Successful

                                        </th>


                                        <th className="
                                            px-6
                                            py-4
                                            text-xs
                                            font-semibold
                                            text-gray-500
                                            uppercase
                                            tracking-wide
                                        ">

                                            Duplicates

                                        </th>


                                        <th className="
                                            px-6
                                            py-4
                                            text-xs
                                            font-semibold
                                            text-gray-500
                                            uppercase
                                            tracking-wide
                                        ">

                                            Failed

                                        </th>


                                        <th className="
                                            px-6
                                            py-4
                                            text-xs
                                            font-semibold
                                            text-gray-500
                                            uppercase
                                            tracking-wide
                                        ">

                                            Status

                                        </th>


                                        <th className="
                                            px-6
                                            py-4
                                            text-xs
                                            font-semibold
                                            text-gray-500
                                            uppercase
                                            tracking-wide
                                        ">

                                            Imported By

                                        </th>


                                        <th className="
                                            px-6
                                            py-4
                                            text-xs
                                            font-semibold
                                            text-gray-500
                                            uppercase
                                            tracking-wide
                                        ">

                                            Date

                                        </th>

                                    </tr>

                                </thead>


                                <tbody className="
                                    divide-y
                                    divide-gray-100
                                ">


                                    {importHistory.map(

                                        (history) => (

                                            <tr

                                                key={history.id}

                                                className="
                                                    hover:bg-gray-50
                                                    transition
                                                "

                                            >


                                                {/* FILE */}

                                                <td className="
                                                    px-6
                                                    py-5
                                                ">

                                                    <div className="
                                                        flex
                                                        items-center
                                                        gap-3
                                                    ">

                                                        <div className="
                                                            bg-blue-100
                                                            text-blue-600
                                                            p-2
                                                            rounded-lg
                                                        ">

                                                            <UploadFileIcon
                                                                fontSize="small"
                                                            />

                                                        </div>


                                                        <div>

                                                            <p className="
                                                                font-medium
                                                                text-gray-800
                                                            ">

                                                                {history.fileName}

                                                            </p>

                                                        </div>

                                                    </div>

                                                </td>


                                                {/* TYPE */}

                                                <td className="
                                                    px-6
                                                    py-5
                                                ">

                                                    <span className="
                                                        px-3
                                                        py-1
                                                        text-xs
                                                        font-semibold
                                                        rounded-full
                                                        bg-blue-100
                                                        text-blue-700
                                                    ">

                                                        {history.importType}

                                                    </span>

                                                </td>


                                                {/* TOTAL */}

                                                <td className="
                                                    px-6
                                                    py-5
                                                    font-medium
                                                    text-gray-800
                                                ">

                                                    {history.totalRecords}

                                                </td>


                                                {/* SUCCESSFUL */}

                                                <td className="
                                                    px-6
                                                    py-5
                                                ">

                                                    <div className="
                                                        flex
                                                        items-center
                                                        gap-2
                                                        text-green-600
                                                        font-medium
                                                    ">

                                                        <CheckCircleIcon
                                                            fontSize="small"
                                                        />

                                                        {history.successfulRecords}

                                                    </div>

                                                </td>


                                                {/* DUPLICATES */}

                                                <td className="
                                                    px-6
                                                    py-5
                                                ">

                                                    <div className="
                                                        flex
                                                        items-center
                                                        gap-2
                                                        text-yellow-600
                                                        font-medium
                                                    ">

                                                        <WarningIcon
                                                            fontSize="small"
                                                        />

                                                        {history.duplicateRecords}

                                                    </div>

                                                </td>


                                                {/* FAILED */}

                                                <td className="
                                                    px-6
                                                    py-5
                                                ">

                                                    <div className="
                                                        flex
                                                        items-center
                                                        gap-2
                                                        text-red-600
                                                        font-medium
                                                    ">

                                                        <ErrorIcon
                                                            fontSize="small"
                                                        />

                                                        {history.failedRecords}

                                                    </div>

                                                </td>


                                                {/* STATUS */}

                                                <td className="
                                                    px-6
                                                    py-5
                                                ">

                                                    <span className="
                                                        inline-flex
                                                        items-center
                                                        gap-2
                                                        px-3
                                                        py-1
                                                        text-xs
                                                        font-semibold
                                                        rounded-full
                                                        bg-green-100
                                                        text-green-700
                                                    ">

                                                        <CheckCircleIcon
                                                            sx={{
                                                                fontSize: 15
                                                            }}
                                                        />

                                                        {history.status}

                                                    </span>

                                                </td>


                                                {/* IMPORTED BY */}

                                                <td className="
                                                    px-6
                                                    py-5
                                                ">

                                                    <div>

                                                        <p className="
                                                            font-medium
                                                            text-gray-800
                                                        ">

                                                            {history.user?.name ||
                                                             "Unknown"}

                                                        </p>


                                                        <p className="
                                                            text-xs
                                                            text-gray-500
                                                        ">

                                                            {history.user?.email ||
                                                             "Unknown"}

                                                        </p>

                                                    </div>

                                                </td>


                                                {/* DATE */}

                                                <td className="
                                                    px-6
                                                    py-5
                                                    whitespace-nowrap
                                                ">

                                                    <div className="
                                                        flex
                                                        items-center
                                                        gap-2
                                                        text-gray-600
                                                    ">

                                                        <CalendarMonthIcon
                                                            sx={{
                                                                fontSize: 18
                                                            }}
                                                        />

                                                        <span className="
                                                            text-sm
                                                        ">

                                                            {formatDate(
                                                                history.createdAt
                                                            )}

                                                        </span>

                                                    </div>

                                                </td>

                                            </tr>

                                        )

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </div>

                )}

            </main>

        </div>

    );

}


export default AdminImportHistory;

