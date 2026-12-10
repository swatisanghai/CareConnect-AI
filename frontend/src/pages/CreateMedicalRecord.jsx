import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import MedicalInformationIcon from "@mui/icons-material/MedicalInformation";
import SaveIcon from "@mui/icons-material/Save";
import PersonIcon from "@mui/icons-material/Person";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";


// ==================================================
// CREATE / EDIT MEDICAL RECORD
// ==================================================

function CreateMedicalRecord() {

    const { token, user } = useAuth();

    const navigate = useNavigate();

    const { appointmentId } = useParams();


    // ==================================================
    // STATE
    // ==================================================

    const [appointment, setAppointment] = useState(null);

    const [diagnosis, setDiagnosis] = useState("");

    const [symptoms, setSymptoms] = useState("");

    const [treatment, setTreatment] = useState("");

    const [medications, setMedications] = useState("");

    const [notes, setNotes] = useState("");

    const [medicalRecordId, setMedicalRecordId] =
        useState(null);

    const [isEditing, setIsEditing] =
        useState(false);

    const [loading, setLoading] = useState(true);

    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");

    const [success, setSuccess] = useState("");

    const [aiLoading, setAiLoading] = useState(false);


    // ==================================================
    // LOAD APPOINTMENT
    // ==================================================

    useEffect(() => {

        const fetchAppointment = async () => {

            try {

                setLoading(true);

                setError("");


                // --------------------------------------------------
                // GET APPOINTMENT
                // --------------------------------------------------

                const response = await api.get(
                    `/appointments/${appointmentId}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );


                const selectedAppointment =
                    response.data.appointment;


                // --------------------------------------------------
                // CHECK APPOINTMENT
                // --------------------------------------------------

                if (!selectedAppointment) {

                    setError(
                        "Appointment not found."
                    );

                    return;

                }


                // --------------------------------------------------
                // ONLY COMPLETED APPOINTMENTS
                // --------------------------------------------------

                if (
                    selectedAppointment.status !==
                    "COMPLETED"
                ) {

                    setError(
                        "A medical record can only be created or updated for a completed appointment."
                    );

                    return;

                }


                // --------------------------------------------------
                // CHECK PATIENT ID
                // --------------------------------------------------

                if (!selectedAppointment.patientId) {

                    setError(
                        "Patient information is missing from this appointment."
                    );

                    return;

                }


                // --------------------------------------------------
                // CHECK EXISTING MEDICAL RECORD
                // --------------------------------------------------

                const existingMedicalRecord =
                    selectedAppointment.medicalRecord;


                if (existingMedicalRecord) {

                    // --------------------------------------------------
                    // EDIT MODE
                    // --------------------------------------------------

                    setIsEditing(true);

                    setMedicalRecordId(
                        existingMedicalRecord.id
                    );


                    // --------------------------------------------------
                    // LOAD EXISTING CLINICAL INFORMATION
                    // --------------------------------------------------

                    setDiagnosis(
                        existingMedicalRecord.diagnosis ||
                        ""
                    );

                    setSymptoms(
                        existingMedicalRecord.symptoms ||
                        ""
                    );

                    setTreatment(
                        existingMedicalRecord.treatment ||
                        ""
                    );

                    setMedications(
                        existingMedicalRecord.medications ||
                        ""
                    );

                    setNotes(
                        existingMedicalRecord.notes ||
                        ""
                    );

                } else {

                    // --------------------------------------------------
                    // CREATE MODE
                    // --------------------------------------------------

                    setIsEditing(false);

                    setMedicalRecordId(null);

                    setDiagnosis("");

                    setSymptoms("");

                    setTreatment("");

                    setMedications("");

                    setNotes("");

                }


                // --------------------------------------------------
                // SAVE APPOINTMENT
                // --------------------------------------------------

                setAppointment(
                    selectedAppointment
                );


            } catch (error) {

                console.error(
                    "Error loading appointment:",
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


        // --------------------------------------------------
        // ONLY DOCTORS
        // --------------------------------------------------

        if (
            token &&
            user?.role === "DOCTOR" &&
            appointmentId
        ) {

            fetchAppointment();

        } else if (
            token &&
            user &&
            user.role !== "DOCTOR"
        ) {

            setError(
                "Only doctors can create or update medical records."
            );

            setLoading(false);

        }

    }, [token, user, appointmentId]);


    // ==================================================
    // GENERATE MEDICAL RECORD WITH AI
    // ==================================================

    const handleGenerateMedicalRecord = async () => {

        setError("");

        setSuccess("");


        // --------------------------------------------------
        // VALIDATION
        // --------------------------------------------------

        if (!notes.trim()) {

            setError(
                "Please enter the doctor's notes before generating the medical record."
            );

            return;

        }


        try {

            setAiLoading(true);


            // --------------------------------------------------
            // SEND DOCTOR'S NOTE TO AI
            // --------------------------------------------------

            const response = await api.post(

                "/ai/clinical-documentation",

                {
                    note: notes.trim()
                },

                {
                    headers: {
                        Authorization:
                            `Bearer ${token}`
                    }
                }

            );


            // --------------------------------------------------
            // POPULATE MEDICAL RECORD FIELDS
            // --------------------------------------------------

            setSymptoms(
                response.data.symptoms || ""
            );

            setDiagnosis(
                response.data.diagnosis || ""
            );

            setTreatment(
                response.data.treatment || ""
            );

            setMedications(
                response.data.medications || ""
            );

            setNotes(
                response.data.notes || notes
            );


            // --------------------------------------------------
            // SUCCESS MESSAGE
            // --------------------------------------------------

            setSuccess(
                "AI-generated medical record is ready. Please review the information before saving."
            );


        } catch (error) {

            console.error(
                "AI medical record generation error:",
                error
            );


            setError(
                error.response?.data?.message ||
                "Unable to generate medical record with AI."
            );


        } finally {

            setAiLoading(false);

        }

    };


    // ==================================================
    // SAVE / UPDATE MEDICAL RECORD
    // ==================================================

    const handleSubmit = async (event) => {

        event.preventDefault();

        setError("");

        setSuccess("");


        // --------------------------------------------------
        // VALIDATION
        // --------------------------------------------------

        if (!diagnosis.trim()) {

            setError(
                "Diagnosis is required."
            );

            return;

        }


        if (!appointment?.patientId) {

            setError(
                "Patient ID is missing. Unable to save medical record."
            );

            return;

        }


        try {

            setSaving(true);


            // --------------------------------------------------
            // MEDICAL RECORD DATA
            // --------------------------------------------------

            const medicalRecordData = {

                // Patient connected to the appointment
                patientId:
                    Number(appointment.patientId),

                // Appointment connected to the record
                appointmentId:
                    Number(appointmentId),

                diagnosis:
                    diagnosis.trim(),

                symptoms:
                    symptoms.trim(),

                treatment:
                    treatment.trim(),

                medications:
                    medications.trim(),

                notes:
                    notes.trim()

            };


            console.log(
                isEditing
                    ? "Updating medical record:"
                    : "Creating medical record:",
                medicalRecordData
            );


            // ==================================================
            // UPDATE EXISTING RECORD
            // ==================================================

            if (
                isEditing &&
                medicalRecordId
            ) {

                await api.put(

                    `/medical-records/${medicalRecordId}`,

                    medicalRecordData,

                    {
                        headers: {
                            Authorization:
                                `Bearer ${token}`
                        }
                    }

                );


                // --------------------------------------------------
                // UPDATE SUCCESS
                // --------------------------------------------------

                setSuccess(
                    "Medical record updated successfully."
                );

            }


            // ==================================================
            // CREATE NEW RECORD
            // ==================================================

            else {

                await api.post(

                    "/medical-records",

                    medicalRecordData,

                    {
                        headers: {
                            Authorization:
                                `Bearer ${token}`
                        }
                    }

                );


                // --------------------------------------------------
                // CREATE SUCCESS
                // --------------------------------------------------

                setSuccess(
                    "Medical record created successfully."
                );

            }


            // --------------------------------------------------
            // RETURN TO MEDICAL RECORDS
            // --------------------------------------------------

            setTimeout(() => {

                navigate("/medical-records");

            }, 1000);


        } catch (error) {

            console.error(
                isEditing
                    ? "Update medical record error:"
                    : "Create medical record error:",
                error
            );


            setError(
                error.response?.data?.message ||
                (
                    isEditing
                        ? "Unable to update medical record."
                        : "Unable to create medical record."
                )
            );


        } finally {

            setSaving(false);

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

                        Loading appointment...

                    </p>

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

                                    {isEditing
                                        ? "Edit patient medical record"
                                        : "Create patient medical record"}

                                </p>

                            </div>

                        </div>


                        {/* BACK */}

                        <button

                            onClick={() =>
                                navigate("/medical-records")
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
                MAIN
            ================================================== */}

            <main className="max-w-5xl mx-auto px-6 py-10">


                {/* ==================================================
                    ERROR
                ================================================== */}

                {error && (

                    <div className="mb-6 p-4 bg-red-100 border border-red-300 text-red-700 rounded-lg">

                        {error}

                    </div>

                )}


                {/* ==================================================
                    SUCCESS
                ================================================== */}

                {success && (

                    <div className="mb-6 p-4 bg-green-100 border border-green-300 text-green-700 rounded-lg">

                        {success}

                    </div>

                )}


                {/* ==================================================
                    APPOINTMENT INFORMATION
                ================================================== */}

                {appointment && !error && (

                    <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">


                        {/* TITLE */}

                        <div className="flex items-center gap-3 mb-6">

                            <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">

                                <PersonIcon />

                            </div>


                            <div>

                                <h2 className="text-lg font-semibold text-gray-800">

                                    Patient Information

                                </h2>


                                <p className="text-sm text-gray-500">

                                    Appointment #{appointment.id}

                                </p>

                            </div>

                        </div>


                        {/* INFORMATION */}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">


                            {/* PATIENT */}

                            <div>

                                <p className="text-xs text-gray-500 mb-1">

                                    Patient

                                </p>


                                <p className="font-medium text-gray-800">

                                    {appointment.patient?.name ||
                                        "Not available"}

                                </p>

                            </div>


                            {/* EMAIL */}

                            <div>

                                <p className="text-xs text-gray-500 mb-1">

                                    Email

                                </p>


                                <p className="font-medium text-gray-800">

                                    {appointment.patient?.email ||
                                        "Not available"}

                                </p>

                            </div>


                            {/* PATIENT ID */}

                            <div>

                                <p className="text-xs text-gray-500 mb-1">

                                    Patient ID

                                </p>


                                <p className="font-medium text-gray-800">

                                    {appointment.patientId}

                                </p>

                            </div>


                            {/* APPOINTMENT DATE */}

                            <div className="flex items-start gap-3">

                                <CalendarMonthIcon
                                    className="text-gray-400"
                                    fontSize="small"
                                />

                                <div>

                                    <p className="text-xs text-gray-500 mb-1">

                                        Appointment Date

                                    </p>


                                    <p className="font-medium text-gray-800">

                                        {new Date(
                                            appointment.appointmentDate
                                        ).toLocaleString(
                                            "en-CA",
                                            {
                                                dateStyle: "medium",
                                                timeStyle: "short"
                                            }
                                        )}

                                    </p>

                                </div>

                            </div>


                            {/* REASON */}

                            <div>

                                <p className="text-xs text-gray-500 mb-1">

                                    Reason for Visit

                                </p>


                                <p className="font-medium text-gray-800">

                                    {appointment.reason ||
                                        "Not provided"}

                                </p>

                            </div>


                            {/* STATUS */}

                            <div>

                                <p className="text-xs text-gray-500 mb-1">

                                    Appointment Status

                                </p>


                                <span
                                    className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${
                                        appointment.status ===
                                        "COMPLETED"
                                            ? "bg-green-100 text-green-700"
                                            : "bg-blue-100 text-blue-700"
                                    }`}
                                >

                                    {appointment.status}

                                </span>

                            </div>

                        </div>

                    </div>

                )}


                {/* ==================================================
                    MEDICAL RECORD FORM
                ================================================== */}

                {!error && appointment && (

                    <form

                        onSubmit={handleSubmit}

                        className="bg-white rounded-2xl shadow-sm p-8"

                    >


                        {/* FORM HEADER */}

                        <div className="mb-8">

                            <h2 className="text-2xl font-bold text-gray-800">

                                {isEditing
                                    ? "Edit Clinical Information"
                                    : "Clinical Information"}

                            </h2>


                            <p className="text-gray-500 mt-2">

                                {isEditing
                                    ? "Review and update the patient's medical information for this appointment."
                                    : "Enter the patient's medical information for this appointment."}

                            </p>

                        </div>


                        {/* ==================================================
                            DIAGNOSIS
                        ================================================== */}

                        <div className="mb-6">

                            <label className="block text-sm font-semibold text-gray-700 mb-2">

                                Diagnosis

                                <span className="text-red-500">
                                    {" "}*
                                </span>

                            </label>


                            <textarea

                                value={diagnosis}

                                onChange={(event) =>
                                    setDiagnosis(
                                        event.target.value
                                    )
                                }

                                rows="4"

                                placeholder="Enter diagnosis..."

                                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"

                            />

                        </div>


                        {/* ==================================================
                            SYMPTOMS
                        ================================================== */}

                        <div className="mb-6">

                            <label className="block text-sm font-semibold text-gray-700 mb-2">

                                Symptoms

                            </label>


                            <textarea

                                value={symptoms}

                                onChange={(event) =>
                                    setSymptoms(
                                        event.target.value
                                    )
                                }

                                rows="4"

                                placeholder="Describe patient's symptoms..."

                                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"

                            />

                        </div>


                        {/* ==================================================
                            TREATMENT
                        ================================================== */}

                        <div className="mb-6">

                            <label className="block text-sm font-semibold text-gray-700 mb-2">

                                Treatment

                            </label>


                            <textarea

                                value={treatment}

                                onChange={(event) =>
                                    setTreatment(
                                        event.target.value
                                    )
                                }

                                rows="4"

                                placeholder="Enter treatment provided or recommended..."

                                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"

                            />

                        </div>


                        {/* ==================================================
                            MEDICATIONS
                        ================================================== */}

                        <div className="mb-6">

                            <label className="block text-sm font-semibold text-gray-700 mb-2">

                                Medications

                            </label>


                            <textarea

                                value={medications}

                                onChange={(event) =>
                                    setMedications(
                                        event.target.value
                                    )
                                }

                                rows="4"

                                placeholder="Enter prescribed medications..."

                                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"

                            />

                        </div>


                        {/* ==================================================
                            DOCTOR'S NOTES
                        ================================================== */}

                        <div className="mb-8">

                            <label className="block text-sm font-semibold text-gray-700 mb-2">

                                Doctor's Notes

                            </label>


                            <textarea

                                value={notes}

                                onChange={(event) =>
                                    setNotes(
                                        event.target.value
                                    )
                                }

                                rows="5"

                                placeholder="Enter clinical notes..."

                                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"

                            />


                            {/* ==================================================
                                AI GENERATE MEDICAL RECORD
                            ================================================== */}

                            <div className="mt-4">

                                <button

                                    type="button"

                                    onClick={
                                        handleGenerateMedicalRecord
                                    }

                                    disabled={
                                        aiLoading ||
                                        !notes.trim()
                                    }

                                    className="flex items-center justify-center gap-2 px-5 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition"

                                >

                                    <MedicalInformationIcon
                                        fontSize="small"
                                    />

                                    {aiLoading
                                        ? "Generating Medical Record..."
                                        : "Generate Medical Record with AI"
                                    }

                                </button>


                                <p className="text-xs text-gray-500 mt-2">

                                    AI will extract information from the
                                    doctor's notes and populate the medical
                                    record fields. Please review and edit the
                                    information before saving.

                                </p>

                            </div>

                        </div>


                        {/* ==================================================
                            ACTIONS
                        ================================================== */}

                        <div className="flex flex-col sm:flex-row gap-3 justify-end">


                            {/* CANCEL */}

                            <button

                                type="button"

                                onClick={() =>
                                    navigate("/medical-records")
                                }

                                className="px-5 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition"

                            >

                                Cancel

                            </button>


                            {/* SAVE / UPDATE */}

                            <button

                                type="submit"

                                disabled={saving}

                                className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"

                            >

                                <SaveIcon
                                    fontSize="small"
                                />

                                {saving

                                    ? (
                                        isEditing
                                            ? "Updating..."
                                            : "Saving..."
                                    )

                                    : (
                                        isEditing
                                            ? "Update Medical Record"
                                            : "Save Medical Record"
                                    )}

                            </button>

                        </div>

                    </form>

                )}

            </main>

        </div>

    );

}


export default CreateMedicalRecord;
