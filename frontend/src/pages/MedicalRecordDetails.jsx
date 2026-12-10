import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

// ==================================================
// MATERIAL UI ICONS
// ==================================================

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import MedicalInformationIcon from "@mui/icons-material/MedicalInformation";
import PersonIcon from "@mui/icons-material/Person";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import DescriptionIcon from "@mui/icons-material/Description";
import MedicationIcon from "@mui/icons-material/Medication";
import HealingIcon from "@mui/icons-material/Healing";
import NotesIcon from "@mui/icons-material/Notes";
import AssignmentIcon from "@mui/icons-material/Assignment";


// ==================================================
// MEDICAL RECORD DETAILS COMPONENT
// ==================================================

function MedicalRecordDetails() {

    // ==================================================
    // AUTHENTICATION
    // ==================================================

    const { token, user } = useAuth();


    // ==================================================
    // NAVIGATION
    // ==================================================

    const navigate = useNavigate();

    const { id } = useParams();


    // ==================================================
    // STATE
    // ==================================================

    const [medicalRecord, setMedicalRecord] =
        useState(null);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    const [aiSummary, setAiSummary] =
        useState("");

    const [aiLoading, setAiLoading] =
        useState(false);


    // ==================================================
    // GET MEDICAL RECORD
    // ==================================================

    useEffect(() => {

        const fetchMedicalRecord = async () => {

            try {

                setLoading(true);

                setError("");


                // --------------------------------------------------
                // GET MEDICAL RECORD
                // --------------------------------------------------

                const response = await api.get(

                    `/medical-records/${id}`,

                    {
                        headers: {
                            Authorization:
                                `Bearer ${token}`
                        }
                    }

                );


                // --------------------------------------------------
                // SAVE MEDICAL RECORD
                // --------------------------------------------------

                setMedicalRecord(
                    response.data.medicalRecord
                );


            } catch (error) {

                console.error(
                    "Error fetching medical record:",
                    error
                );


                setError(
                    error.response?.data?.message ||
                    "Unable to load medical record."
                );


            } finally {

                setLoading(false);

            }

        };


        if (token && id) {

            fetchMedicalRecord();

        }

    }, [token, id]);


    // ==================================================
    // GENERATE AI MEDICAL RECORD SUMMARY
    // ==================================================

    const handleGenerateAISummary = async () => {

        try {

            setAiLoading(true);

            setAiSummary("");

            const prompt = `
Create a short, clear, patient-friendly summary of this medical record.

STRICT RULES:
- Only use information explicitly written in the medical record.
- Do not interpret the information.
- Do not make assumptions or inferences.
- Do not add information that is not provided.
- Do not create or change a diagnosis.
- Do not suggest treatments or medications.
- Do not provide medical advice.
- Do not say that a doctor determined something unless the record explicitly says so.
- If a field says "nothing", "none", "not recorded", or similar, report that accurately.
- Keep the summary concise and easy for a patient to understand.
- Do not mention these instructions in the summary.

Medical Record:


Diagnosis:
${medicalRecord.diagnosis || "Not recorded"}

Symptoms:
${medicalRecord.symptoms || "Not recorded"}

Treatment:
${medicalRecord.treatment || "Not recorded"}

Medications:
${medicalRecord.medications || "Not recorded"}

Doctor's Notes:
${medicalRecord.notes || "Not recorded"}
`;


            const response = await api.post(

                "/ai/medical-record-summary",

                {
                    prompt
                },

                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }

            );


            setAiSummary(
                response.data.response
            );


        } catch (error) {

            console.error(
                "Error generating AI summary:",
                error
            );

            setAiSummary(
                "Unable to generate AI summary."
            );


        } finally {

            setAiLoading(false);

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
    // FORMAT DATE AND TIME
    // ==================================================

    const formatDateTime = (date) => {

        if (!date) {

            return "Not available";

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
    // VIEW APPOINTMENT
    // ==================================================

    const handleViewAppointment = () => {

        if (!medicalRecord?.appointment?.id) {

            return;

        }


        navigate(
            `/appointments/${medicalRecord.appointment.id}`
        );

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

                        Loading medical record...

                    </p>

                </div>

            </div>

        );

    }


    // ==================================================
    // ERROR / RECORD NOT FOUND
    // ==================================================

    if (error || !medicalRecord) {

        return (

            <div className="min-h-screen bg-gray-100">


                {/* ==================================================
                    HEADER
                ================================================== */}

                <header className="bg-white shadow-sm">

                    <div className="max-w-5xl mx-auto px-6 py-4">

                        <div className="flex items-center justify-between">


                            {/* LEFT */}

                            <div className="flex items-center gap-3">

                                <div className="bg-blue-600 text-white p-2 rounded-lg">

                                    <MedicalInformationIcon />

                                </div>


                                <div>

                                    <h1 className="text-xl font-bold text-gray-800">

                                        Medical Record

                                    </h1>


                                    <p className="text-xs text-gray-500">

                                        Medical record details

                                    </p>

                                </div>

                            </div>


                            {/* BACK */}

                            <button

                                onClick={() =>
                                    navigate(
                                        "/medical-records"
                                    )
                                }

                                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"

                            >

                                <ArrowBackIcon
                                    fontSize="small"
                                />

                                <span className="hidden sm:inline">

                                    Medical Records

                                </span>

                            </button>

                        </div>

                    </div>

                </header>


                {/* ==================================================
                    ERROR CONTENT
                ================================================== */}

                <main className="max-w-5xl mx-auto px-6 py-10">

                    <div className="bg-white rounded-2xl shadow-sm p-12 text-center">


                        <div className="flex justify-center mb-5">

                            <div className="bg-red-100 text-red-600 p-5 rounded-full">

                                <DescriptionIcon
                                    sx={{ fontSize: 48 }}
                                />

                            </div>

                        </div>


                        <h2 className="text-xl font-semibold text-gray-800">

                            Unable to load medical record

                        </h2>


                        <p className="text-gray-500 mt-2">

                            {error ||
                                "The requested medical record could not be found."
                            }

                        </p>


                        <button

                            onClick={() =>
                                navigate(
                                    "/medical-records"
                                )
                            }

                            className="mt-6 inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"

                        >

                            <ArrowBackIcon
                                fontSize="small"
                            />

                            Back to Medical Records

                        </button>

                    </div>

                </main>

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

                <div className="max-w-5xl mx-auto px-6 py-4">

                    <div className="flex items-center justify-between">


                        {/* ==================================================
                            LEFT SIDE
                        ================================================== */}

                        <div className="flex items-center gap-3">

                            <div className="bg-blue-600 text-white p-2 rounded-lg">

                                <MedicalInformationIcon />

                            </div>


                            <div>

                                <h1 className="text-xl font-bold text-gray-800">

                                    Medical Record

                                </h1>


                                <p className="text-xs text-gray-500">

                                    View medical record details

                                </p>

                            </div>

                        </div>


                        {/* ==================================================
                            BACK TO MEDICAL RECORDS
                        ================================================== */}

                        <button

                            onClick={() =>
                                navigate(
                                    "/medical-records"
                                )
                            }

                            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"

                        >

                            <ArrowBackIcon
                                fontSize="small"
                            />

                            <span className="hidden sm:inline">

                                Medical Records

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
                    PAGE TITLE
                ================================================== */}

                <div className="mb-8">

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">


                        <div>

                            <h2 className="text-3xl font-bold text-gray-800">

                                Medical Record Details

                            </h2>


                            <p className="text-gray-500 mt-2">

                                Complete medical information for this record.

                            </p>

                        </div>


                        {/* ==================================================
                            RECORD ID
                        ================================================== */}

                        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-lg">

                            <AssignmentIcon
                                fontSize="small"
                            />

                            <span className="text-sm font-semibold">

                                Record #{medicalRecord.id}

                            </span>

                        </div>

                    </div>

                </div>


                {/* ==================================================
                    RECORD SUMMARY
                ================================================== */}

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">


                    {/* ==================================================
                        HEADER
                    ================================================== */}

                    <div className="flex items-center gap-3 mb-6">

                        <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">

                            <MedicalInformationIcon />

                        </div>


                        <div>

                            <h3 className="text-xl font-semibold text-gray-800">

                                Record Summary

                            </h3>


                            <p className="text-sm text-gray-500">

                                Medical record information

                            </p>

                        </div>

                    </div>


                    {/* ==================================================
                        SUMMARY INFORMATION
                    ================================================== */}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">


                        {/* ==================================================
                            PATIENT
                        ================================================== */}

                        <div className="flex items-start gap-3">

                            <PersonIcon
                                className="text-gray-400 mt-1"
                            />


                            <div>

                                <p className="text-xs text-gray-500">

                                    Patient

                                </p>


                                <p className="font-medium text-gray-800">

                                    {medicalRecord.patient?.name ||
                                        "Not available"
                                    }

                                </p>


                                <p className="text-sm text-gray-500">

                                    {medicalRecord.patient?.email ||
                                        "No email available"
                                    }

                                </p>

                            </div>

                        </div>


                        {/* ==================================================
                            DOCTOR
                        ================================================== */}

                        <div className="flex items-start gap-3">

                            <LocalHospitalIcon
                                className="text-gray-400 mt-1"
                            />


                            <div>

                                <p className="text-xs text-gray-500">

                                    Doctor

                                </p>


                                <p className="font-medium text-gray-800">

                                    {medicalRecord.doctor?.name ||
                                        "Not available"
                                    }

                                </p>


                                <p className="text-sm text-gray-500">

                                    {medicalRecord.doctor?.email ||
                                        "No email available"
                                    }

                                </p>

                            </div>

                        </div>


                        {/* ==================================================
                            APPOINTMENT DATE
                        ================================================== */}

                        {medicalRecord.appointment && (

                            <div className="flex items-start gap-3">

                                <CalendarMonthIcon
                                    className="text-gray-400 mt-1"
                                />


                                <div>

                                    <p className="text-xs text-gray-500">

                                        Appointment Date

                                    </p>


                                    <p className="font-medium text-gray-800">

                                        {formatDate(
                                            medicalRecord.appointment.appointmentDate
                                        )}

                                    </p>

                                </div>

                            </div>

                        )}


                        {/* ==================================================
                            APPOINTMENT TIME
                        ================================================== */}

                        {medicalRecord.appointment && (

                            <div className="flex items-start gap-3">

                                <AccessTimeIcon
                                    className="text-gray-400 mt-1"
                                />


                                <div>

                                    <p className="text-xs text-gray-500">

                                        Appointment Time

                                    </p>


                                    <p className="font-medium text-gray-800">

                                        {new Date(
                                            medicalRecord.appointment.appointmentDate
                                        ).toLocaleTimeString(

                                            "en-CA",

                                            {
                                                hour: "numeric",
                                                minute: "2-digit"
                                            }

                                        )}

                                    </p>

                                </div>

                            </div>

                        )}


                        {/* ==================================================
                            APPOINTMENT STATUS
                        ================================================== */}

                        {medicalRecord.appointment && (

                            <div>

                                <p className="text-xs text-gray-500 mb-1">

                                    Appointment Status

                                </p>


                                <span

                                    className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${
                                        medicalRecord.appointment.status ===
                                        "COMPLETED"
                                            ? "bg-green-100 text-green-700"
                                            : medicalRecord.appointment.status ===
                                              "CONFIRMED"
                                            ? "bg-blue-100 text-blue-700"
                                            : "bg-gray-100 text-gray-700"
                                    }`}

                                >

                                    {medicalRecord.appointment.status ||
                                        "Not available"
                                    }

                                </span>

                            </div>

                        )}


                        {/* ==================================================
                            RECORD CREATED
                        ================================================== */}

                        <div className="flex items-start gap-3">

                            <DescriptionIcon
                                className="text-gray-400 mt-1"
                            />


                            <div>

                                <p className="text-xs text-gray-500">

                                    Record Created

                                </p>


                                <p className="font-medium text-gray-800">

                                    {formatDate(
                                        medicalRecord.createdAt
                                    )}

                                </p>

                            </div>

                        </div>

                    </div>


                    {/* ==================================================
                        APPOINTMENT REASON
                    ================================================== */}

                    {medicalRecord.appointment?.reason && (

                        <div className="border-t border-gray-100 mt-6 pt-5">

                            <p className="text-xs text-gray-500 mb-1">

                                Reason for Visit

                            </p>


                            <p className="text-gray-800 font-medium">

                                {medicalRecord.appointment.reason}

                            </p>

                        </div>

                    )}


                    {/* ==================================================
                        VIEW APPOINTMENT
                    ================================================== */}

                    {medicalRecord.appointment?.id && (

                        <div className="border-t border-gray-100 mt-6 pt-5">

                            <button

                                onClick={
                                    handleViewAppointment
                                }

                                className="inline-flex items-center gap-2 px-4 py-2 border border-blue-600 text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition"

                            >

                                <CalendarMonthIcon
                                    fontSize="small"
                                />

                                View Appointment

                            </button>

                        </div>

                    )}

                </div>


                {/* ==================================================
                    CLINICAL INFORMATION
                ================================================== */}

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">


                    {/* ==================================================
                        HEADER
                    ================================================== */}

                    <div className="flex items-center gap-3 mb-8">

                        <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">

                            <HealingIcon />

                        </div>


                        <div>

                            <h3 className="text-xl font-semibold text-gray-800">

                                Clinical Information

                            </h3>


                            <p className="text-sm text-gray-500">

                                Medical information documented during the visit.

                            </p>

                        </div>

                    </div>


                    {/* ==================================================
                        DIAGNOSIS
                    ================================================== */}

                    <div className="mb-7">

                        <div className="flex items-center gap-2 mb-2">

                            <MedicalInformationIcon
                                className="text-blue-600"
                                fontSize="small"
                            />


                            <p className="text-sm font-semibold text-gray-700">

                                Diagnosis

                            </p>

                        </div>


                        <div className="bg-gray-50 border border-gray-100 rounded-lg p-4">

                            <p className="text-gray-800 whitespace-pre-line">

                                {medicalRecord.diagnosis ||
                                    "No diagnosis recorded."
                                }

                            </p>

                        </div>

                    </div>


                    {/* ==================================================
                        SYMPTOMS
                    ================================================== */}

                    <div className="mb-7">

                        <div className="flex items-center gap-2 mb-2">

                            <DescriptionIcon
                                className="text-blue-600"
                                fontSize="small"
                            />


                            <p className="text-sm font-semibold text-gray-700">

                                Symptoms

                            </p>

                        </div>


                        <div className="bg-gray-50 border border-gray-100 rounded-lg p-4">

                            <p className="text-gray-800 whitespace-pre-line">

                                {medicalRecord.symptoms ||
                                    "No symptoms recorded."
                                }

                            </p>

                        </div>

                    </div>


                    {/* ==================================================
                        TREATMENT
                    ================================================== */}

                    <div className="mb-7">

                        <div className="flex items-center gap-2 mb-2">

                            <HealingIcon
                                className="text-blue-600"
                                fontSize="small"
                            />


                            <p className="text-sm font-semibold text-gray-700">

                                Treatment

                            </p>

                        </div>


                        <div className="bg-gray-50 border border-gray-100 rounded-lg p-4">

                            <p className="text-gray-800 whitespace-pre-line">

                                {medicalRecord.treatment ||
                                    "No treatment information recorded."
                                }

                            </p>

                        </div>

                    </div>


                    {/* ==================================================
                        MEDICATIONS
                    ================================================== */}

                    <div className="mb-7">

                        <div className="flex items-center gap-2 mb-2">

                            <MedicationIcon
                                className="text-blue-600"
                                fontSize="small"
                            />


                            <p className="text-sm font-semibold text-gray-700">

                                Medications

                            </p>

                        </div>


                        <div className="bg-gray-50 border border-gray-100 rounded-lg p-4">

                            <p className="text-gray-800 whitespace-pre-line">

                                {medicalRecord.medications ||
                                    "No medications recorded."
                                }

                            </p>

                        </div>

                    </div>


                    {/* ==================================================
                        DOCTOR'S NOTES
                    ================================================== */}

                    <div>

                        <div className="flex items-center gap-2 mb-2">

                            <NotesIcon
                                className="text-blue-600"
                                fontSize="small"
                            />


                            <p className="text-sm font-semibold text-gray-700">

                                Doctor's Notes

                            </p>

                        </div>


                        <div className="bg-gray-50 border border-gray-100 rounded-lg p-4">

                            <p className="text-gray-800 whitespace-pre-line">

                                {medicalRecord.notes ||
                                    "No notes recorded."
                                }

                            </p>

                        </div>

                    </div>

                </div>


                {/* ==================================================
                    RECORD INFORMATION
                ================================================== */}

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">


                    <div className="flex items-center gap-3 mb-6">

                        <div className="bg-gray-100 text-gray-600 p-3 rounded-xl">

                            <DescriptionIcon />

                        </div>


                        <div>

                            <h3 className="text-lg font-semibold text-gray-800">

                                Record Information

                            </h3>


                            <p className="text-sm text-gray-500">

                                Administrative information about this record.

                            </p>

                        </div>

                    </div>


                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">


                        {/* ==================================================
                            RECORD ID
                        ================================================== */}

                        <div>

                            <p className="text-xs text-gray-500 mb-1">

                                Record ID

                            </p>


                            <p className="font-medium text-gray-800">

                                {medicalRecord.id}

                            </p>

                        </div>


                        {/* ==================================================
                            PATIENT ID
                        ================================================== */}

                        <div>

                            <p className="text-xs text-gray-500 mb-1">

                                Patient ID

                            </p>


                            <p className="font-medium text-gray-800">

                                {medicalRecord.patientId}

                            </p>

                        </div>


                        {/* ==================================================
                            DOCTOR ID
                        ================================================== */}

                        <div>

                            <p className="text-xs text-gray-500 mb-1">

                                Doctor ID

                            </p>


                            <p className="font-medium text-gray-800">

                                {medicalRecord.doctorId}

                            </p>

                        </div>


                        {/* ==================================================
                            APPOINTMENT ID
                        ================================================== */}

                        <div>

                            <p className="text-xs text-gray-500 mb-1">

                                Appointment ID

                            </p>


                            <p className="font-medium text-gray-800">

                                {medicalRecord.appointmentId ||
                                    "Not linked"
                                }

                            </p>

                        </div>


                        {/* ==================================================
                            CREATED AT
                        ================================================== */}

                        <div>

                            <p className="text-xs text-gray-500 mb-1">

                                Created

                            </p>


                            <p className="font-medium text-gray-800">

                                {formatDateTime(
                                    medicalRecord.createdAt
                                )}

                            </p>

                        </div>


                        {/* ==================================================
                            UPDATED AT
                        ================================================== */}

                        <div>

                            <p className="text-xs text-gray-500 mb-1">

                                Last Updated

                            </p>


                            <p className="font-medium text-gray-800">

                                {formatDateTime(
                                    medicalRecord.updatedAt
                                )}

                            </p>

                        </div>

                    </div>

                </div>


                {/* ==================================================
                    AI GENERATED SUMMARY
                ================================================== */}

                {aiSummary && (

                    <div className="mt-8 bg-indigo-50 border border-indigo-200 rounded-2xl p-6">

                        <div className="flex items-center gap-3 mb-4">

                            <div className="bg-indigo-600 text-white p-2 rounded-lg">

                                <MedicalInformationIcon />

                            </div>

                            <div>

                                <h3 className="text-lg font-semibold text-gray-800">

                                    AI Medical Record Summary

                                </h3>

                                <p className="text-sm text-gray-500">

                                    A simplified summary based on the medical record.

                                </p>

                            </div>

                        </div>


                        <p className="text-gray-700 leading-relaxed whitespace-pre-line">

                            {aiSummary}

                        </p>


                        <p className="text-xs text-gray-500 mt-4 pt-4 border-t border-indigo-100">

                            This summary is generated from the information in this
                            medical record and is not a medical diagnosis or medical advice.

                        </p>

                    </div>

                )}


                {/* ==================================================
                    BOTTOM ACTIONS
                ================================================== */}

                <div className="flex flex-col sm:flex-row justify-end gap-3 mt-8">


                    {/* ==================================================
                        BACK TO MEDICAL RECORDS
                    ================================================== */}

                    <button

                        onClick={() =>
                            navigate(
                                "/medical-records"
                            )
                        }

                        className="inline-flex items-center justify-center gap-2 px-5 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition"

                    >

                        <ArrowBackIcon
                            fontSize="small"
                        />

                        Back to Medical Records

                    </button>


                    {/* ==================================================
                        AI MEDICAL RECORD SUMMARY
                    ================================================== */}

                    <button

                        onClick={handleGenerateAISummary}

                        disabled={aiLoading}

                        className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 transition"

                    >

                        <MedicalInformationIcon
                            fontSize="small"
                        />

                        {aiLoading
                            ? "Generating Summary..."
                            : "Generate AI Summary"
                        }

                    </button>


                    {/* ==================================================
                        VIEW APPOINTMENT
                    ================================================== */}

                    {medicalRecord.appointment?.id && (

                        <button

                            onClick={
                                handleViewAppointment
                            }

                            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"

                        >

                            <CalendarMonthIcon
                                fontSize="small"
                            />

                            View Appointment

                        </button>

                    )}

                </div>

            </main>

        </div>

    );

}


export default MedicalRecordDetails;
