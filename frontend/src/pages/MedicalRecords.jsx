import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

// ==================================================
// MATERIAL UI ICONS
// ==================================================

import MedicalInformationIcon from "@mui/icons-material/MedicalInformation";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PersonIcon from "@mui/icons-material/Person";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import VisibilityIcon from "@mui/icons-material/Visibility";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import DescriptionIcon from "@mui/icons-material/Description";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import MoreVertIcon from "@mui/icons-material/MoreVert";


// ==================================================
// MEDICAL RECORDS COMPONENT
// ==================================================

function MedicalRecords() {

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

    const [medicalRecords, setMedicalRecords] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [deletingId, setDeletingId] = useState(null);

    const [openMenuId, setOpenMenuId] = useState(null);


    // ==================================================
    // MENU REF
    // ==================================================

    const menuRef = useRef(null);


    // ==================================================
    // CLOSE MENU WHEN CLICKING OUTSIDE
    // ==================================================

    useEffect(() => {

        const handleClickOutside = (event) => {

            if (
                menuRef.current &&
                !menuRef.current.contains(event.target)
            ) {

                setOpenMenuId(null);

            }

        };


        document.addEventListener(
            "mousedown",
            handleClickOutside
        );


        return () => {

            document.removeEventListener(
                "mousedown",
                handleClickOutside
            );

        };

    }, []);


    // ==================================================
    // GET MEDICAL RECORDS
    // ==================================================

    const fetchMedicalRecords = async () => {

        try {

            setLoading(true);

            setError("");


            const response = await api.get(
                "/medical-records",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );


            setMedicalRecords(
                response.data.medicalRecords || []
            );


        } catch (error) {

            console.error(
                "Error fetching medical records:",
                error
            );


            setError(
                error.response?.data?.message ||
                "Unable to load medical records."
            );


        } finally {

            setLoading(false);

        }

    };


    // ==================================================
    // LOAD MEDICAL RECORDS
    // ==================================================

    useEffect(() => {

        if (token) {

            fetchMedicalRecords();

        }

    }, [token]);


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
    // VIEW MEDICAL RECORD
    // ==================================================

    const handleViewRecord = (recordId) => {

        setOpenMenuId(null);


        navigate(
            `/medical-records/${recordId}`
        );

    };


    // ==================================================
    // UPDATE MEDICAL RECORD
    // ==================================================

    const handleUpdateRecord = (record) => {

        setOpenMenuId(null);


        if (!record?.appointment?.id) {

            setError(
                "Unable to update this medical record because the appointment information is missing."
            );

            return;

        }


        navigate(
            `/medical-records/create/${record.appointment.id}`
        );

    };


    // ==================================================
    // DELETE MEDICAL RECORD
    // ==================================================

    const handleDeleteRecord = async (recordId) => {

        setOpenMenuId(null);


        const confirmed = window.confirm(
            "Are you sure you want to delete this medical record? This action cannot be undone."
        );


        if (!confirmed) {

            return;

        }


        try {

            setDeletingId(recordId);

            setError("");


            await api.delete(
                `/medical-records/${recordId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );


            setMedicalRecords(
                currentRecords =>
                    currentRecords.filter(
                        record =>
                            record.id !== recordId
                    )
            );


        } catch (error) {

            console.error(
                "Delete medical record error:",
                error
            );


            setError(
                error.response?.data?.message ||
                "Unable to delete medical record."
            );


        } finally {

            setDeletingId(null);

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

                            <MedicalInformationIcon
                                sx={{ fontSize: 40 }}
                            />

                        </div>

                    </div>

                    <p className="text-gray-500">

                        Loading medical records...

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


                        {/* LEFT */}

                        <div className="flex items-center gap-3">

                            <div className="bg-blue-600 text-white p-2 rounded-lg">

                                <MedicalInformationIcon />

                            </div>


                            <div>

                                <h1 className="text-xl font-bold text-gray-800">

                                    Medical Records

                                </h1>


                                <p className="text-xs text-gray-500">

                                    {user?.role === "DOCTOR"
                                        ? "Manage your patients' medical records"
                                        : "View your medical records"
                                    }

                                </p>

                            </div>

                        </div>


                        {/* BACK */}

                        <button

                            onClick={() =>
                                navigate("/dashboard")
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

                    <h2 className="text-3xl font-bold text-gray-800">

                        {user?.role === "DOCTOR"
                            ? "Patient Medical Records"
                            : "My Medical Records"
                        }

                    </h2>


                    <p className="text-gray-500 mt-2">

                        {user?.role === "DOCTOR"
                            ? "View and manage medical records for your patients."
                            : "View your healthcare medical records."
                        }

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
                    NO MEDICAL RECORDS
                ================================================== */}

                {!error &&
                 medicalRecords.length === 0 && (

                    <div className="bg-white
                                    rounded-2xl
                                    shadow-sm
                                    p-12
                                    text-center">


                        <div className="flex justify-center mb-5">

                            <div className="bg-blue-100
                                            text-blue-600
                                            p-5
                                            rounded-full">

                                <MedicalInformationIcon
                                    sx={{ fontSize: 48 }}
                                />

                            </div>

                        </div>


                        <h3 className="text-xl
                                       font-semibold
                                       text-gray-800">

                            No medical records yet

                        </h3>


                        <p className="text-gray-500 mt-2">

                            {user?.role === "DOCTOR"
                                ? "Medical records you create will appear here."
                                : "Your medical records will appear here once they are created by your doctor."
                            }

                        </p>

                    </div>

                )}


                {/* ==================================================
                    MEDICAL RECORD LIST
                ================================================== */}

                {!error &&
                 medicalRecords.length > 0 && (

                    <div className="grid grid-cols-1
                                    lg:grid-cols-2
                                    gap-6">


                        {medicalRecords.map((record) => (

                            <div

                                key={record.id}

                                className="bg-white
                                           rounded-2xl
                                           shadow-sm
                                           border
                                           border-gray-100
                                           p-6
                                           hover:shadow-md
                                           transition"

                            >


                                {/* ==================================================
                                    RECORD HEADER
                                ================================================== */}

                                <div className="flex
                                                items-start
                                                justify-between
                                                mb-6">


                                    <div className="flex
                                                    items-center
                                                    gap-3">


                                        <div className="bg-blue-100
                                                        text-blue-600
                                                        p-3
                                                        rounded-xl">

                                            <MedicalInformationIcon />

                                        </div>


                                        <div>

                                            <h3 className="font-semibold
                                                           text-gray-800">

                                                Medical Record

                                            </h3>


                                            <p className="text-sm
                                                          text-gray-500">

                                                #{record.id}

                                            </p>

                                        </div>

                                    </div>


                                    {/* ==================================================
                                        THREE DOT MENU
                                    ================================================== */}

                                    <div
                                        ref={
                                            openMenuId === record.id
                                                ? menuRef
                                                : null
                                        }
                                        className="relative"
                                    >

                                        <button

                                            onClick={() =>
                                                setOpenMenuId(
                                                    openMenuId === record.id
                                                        ? null
                                                        : record.id
                                                )
                                            }

                                            className="flex
                                                       items-center
                                                       justify-center
                                                       w-9
                                                       h-9
                                                       text-gray-500
                                                       hover:text-gray-700
                                                       hover:bg-gray-100
                                                       rounded-lg
                                                       transition"

                                            aria-label="Medical record actions"

                                        >

                                            <MoreVertIcon />

                                        </button>


                                        {openMenuId === record.id && (

                                            <div className="absolute
                                                            right-0
                                                            top-10
                                                            z-20
                                                            w-48
                                                            bg-white
                                                            border
                                                            border-gray-200
                                                            rounded-xl
                                                            shadow-lg
                                                            py-2">

                                                {/* ------------------------------------------
                                                    VIEW DETAILS
                                                ------------------------------------------- */}

                                                <button

                                                    onClick={() =>
                                                        handleViewRecord(
                                                            record.id
                                                        )
                                                    }

                                                    className="w-full
                                                               flex
                                                               items-center
                                                               gap-3
                                                               px-4
                                                               py-2.5
                                                               text-sm
                                                               text-gray-700
                                                               hover:bg-blue-50
                                                               hover:text-blue-600
                                                               transition"

                                                >

                                                    <VisibilityIcon
                                                        fontSize="small"
                                                    />

                                                    View Details

                                                </button>


                                                {/* ------------------------------------------
                                                    UPDATE
                                                ------------------------------------------- */}

                                                {user?.role === "DOCTOR" && (

                                                    <button

                                                        onClick={() =>
                                                            handleUpdateRecord(
                                                                record
                                                            )
                                                        }

                                                        className="w-full
                                                                   flex
                                                                   items-center
                                                                   gap-3
                                                                   px-4
                                                                   py-2.5
                                                                   text-sm
                                                                   text-gray-700
                                                                   hover:bg-indigo-50
                                                                   hover:text-indigo-600
                                                                   transition"

                                                    >

                                                        <EditIcon
                                                            fontSize="small"
                                                        />

                                                        Update

                                                    </button>

                                                )}


                                                {/* ------------------------------------------
                                                    DELETE
                                                ------------------------------------------- */}

                                                {user?.role === "DOCTOR" && (

                                                    <button

                                                        onClick={() =>
                                                            handleDeleteRecord(
                                                                record.id
                                                            )
                                                        }

                                                        disabled={
                                                            deletingId ===
                                                            record.id
                                                        }

                                                        className="w-full
                                                                   flex
                                                                   items-center
                                                                   gap-3
                                                                   px-4
                                                                   py-2.5
                                                                   text-sm
                                                                   text-red-600
                                                                   hover:bg-red-50
                                                                   transition
                                                                   disabled:opacity-50"

                                                    >

                                                        <DeleteIcon
                                                            fontSize="small"
                                                        />

                                                        {deletingId === record.id
                                                            ? "Deleting..."
                                                            : "Delete"
                                                        }

                                                    </button>

                                                )}

                                            </div>

                                        )}

                                    </div>

                                </div>


                                {/* ==================================================
                                    PATIENT
                                ================================================== */}

                                {record.patient && (

                                    <div className="flex
                                                    items-center
                                                    gap-3
                                                    mb-4">

                                        <PersonIcon
                                            className="text-gray-400"
                                        />

                                        <div>

                                            <p className="text-xs
                                                          text-gray-500">

                                                Patient

                                            </p>

                                            <p className="font-medium
                                                          text-gray-800">

                                                {record.patient.name}

                                            </p>

                                        </div>

                                    </div>

                                )}


                                {/* ==================================================
                                    DOCTOR
                                ================================================== */}

                                {record.doctor && (

                                    <div className="flex
                                                    items-center
                                                    gap-3
                                                    mb-4">

                                        <LocalHospitalIcon
                                            className="text-gray-400"
                                        />

                                        <div>

                                            <p className="text-xs
                                                          text-gray-500">

                                                Doctor

                                            </p>

                                            <p className="font-medium
                                                          text-gray-800">

                                                {record.doctor.name}

                                            </p>

                                        </div>

                                    </div>

                                )}


                                {/* ==================================================
                                    APPOINTMENT DATE
                                ================================================== */}

                                {record.appointment?.appointmentDate && (

                                    <div className="flex
                                                    items-center
                                                    gap-3
                                                    mb-4">

                                        <CalendarMonthIcon
                                            className="text-gray-400"
                                        />

                                        <div>

                                            <p className="text-xs
                                                          text-gray-500">

                                                Appointment Date

                                            </p>

                                            <p className="font-medium
                                                          text-gray-800">

                                                {formatDate(
                                                    record.appointment.appointmentDate
                                                )}

                                            </p>

                                        </div>

                                    </div>

                                )}


                                {/* ==================================================
                                    DIAGNOSIS
                                ================================================== */}

                                {record.diagnosis && (

                                    <div className="flex
                                                    items-start
                                                    gap-3
                                                    mb-4">

                                        <DescriptionIcon
                                            className="text-gray-400 mt-1"
                                        />

                                        <div>

                                            <p className="text-xs
                                                          text-gray-500">

                                                Diagnosis

                                            </p>

                                            <p className="text-sm
                                                          text-gray-700
                                                          mt-1">

                                                {record.diagnosis}

                                            </p>

                                        </div>

                                    </div>

                                )}


                                {/* ==================================================
                                    SYMPTOMS
                                ================================================== */}

                                {record.symptoms && (

                                    <div className="mt-5
                                                    pt-5
                                                    border-t
                                                    border-gray-100">

                                        <p className="text-xs
                                                      text-gray-500">

                                            Symptoms

                                        </p>

                                        <p className="text-sm
                                                      text-gray-700
                                                      mt-1">

                                            {record.symptoms}

                                        </p>

                                    </div>

                                )}

                            </div>

                        ))}

                    </div>

                )}

            </main>

        </div>

    );

}


export default MedicalRecords;

