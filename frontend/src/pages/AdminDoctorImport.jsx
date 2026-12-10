import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

// ==================================================
// MATERIAL UI ICONS
// ==================================================

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import PreviewIcon from "@mui/icons-material/Preview";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WarningIcon from "@mui/icons-material/Warning";
import ErrorIcon from "@mui/icons-material/Error";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";


// ==================================================
// ADMIN DOCTOR IMPORT COMPONENT
// ==================================================

function AdminDoctorImport() {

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

    const [selectedFile, setSelectedFile] =
        useState(null);

    const [previewData, setPreviewData] =
        useState(null);

    const [loading, setLoading] =
        useState(false);

    const [importing, setImporting] =
        useState(false);

    const [error, setError] =
        useState("");

    const [success, setSuccess] =
        useState("");

    const [importResult, setImportResult] =
        useState(null);


    // ==================================================
    // FILE SELECTION
    // ==================================================

    const handleFileChange = (event) => {

        const file =
            event.target.files[0];


        setSelectedFile(file || null);

        setPreviewData(null);

        setImportResult(null);

        setError("");

        setSuccess("");

    };


    // ==================================================
    // PREVIEW IMPORT
    // ==================================================

    const handlePreview = async () => {

        if (!selectedFile) {

            setError(
                "Please select a CSV file first."
            );

            return;

        }


        try {

            setLoading(true);

            setError("");

            setSuccess("");

            setPreviewData(null);

            setImportResult(null);


            const formData =
                new FormData();


            formData.append(
                "file",
                selectedFile
            );


            const response =
                await api.post(
                    "/admin/import/doctors/preview",
                    formData,
                    {
                        headers: {
                            Authorization:
                                `Bearer ${token}`
                        }
                    }
                );


            setPreviewData(
                response.data
            );


            setSuccess(
                "Doctor import preview generated successfully."
            );


        } catch (error) {

            console.error(
                "Doctor import preview error:",
                error
            );


            setError(
                error.response?.data?.message ||
                "Unable to preview doctor import."
            );

        } finally {

            setLoading(false);

        }

    };


    // ==================================================
    // COMMIT IMPORT
    // ==================================================

    const handleImport = async () => {

        if (!selectedFile) {

            setError(
                "Please select a CSV file first."
            );

            return;

        }


        try {

            setImporting(true);

            setError("");

            setSuccess("");

            setImportResult(null);


            const formData =
                new FormData();


            formData.append(
                "file",
                selectedFile
            );


            const response =
                await api.post(
                    "/admin/import/doctors/commit",
                    formData,
                    {
                        headers: {
                            Authorization:
                                `Bearer ${token}`
                        }
                    }
                );


            setImportResult(
                response.data
            );


            setSuccess(
                "Doctor import completed successfully."
            );


            setPreviewData(null);


        } catch (error) {

            console.error(
                "Doctor import error:",
                error
            );


            setError(
                error.response?.data?.message ||
                "Unable to import doctors."
            );

        } finally {

            setImporting(false);

        }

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


                        {/* LEFT */}

                        <div className="flex items-center gap-3">

                            <div className="bg-indigo-600 text-white p-2 rounded-lg">

                                <LocalHospitalIcon />

                            </div>


                            <div>

                                <h1 className="text-xl font-bold text-gray-800">

                                    Import Doctor Data

                                </h1>


                                <p className="text-xs text-gray-500">

                                    Bulk import doctors into the healthcare system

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

                        Doctor Data Import

                    </h2>


                    <p className="text-gray-500 mt-2">

                        Upload a CSV file containing doctor names and
                        email addresses. The system will validate the
                        records and detect duplicates before importing.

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

                        <div className="flex items-center gap-2">

                            <ErrorIcon fontSize="small" />

                            {error}

                        </div>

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
                                    rounded-lg">

                        <div className="flex items-center gap-2">

                            <CheckCircleIcon fontSize="small" />

                            {success}

                        </div>

                    </div>

                )}


                {/* ==================================================
                    UPLOAD CARD
                ================================================== */}

                <div className="bg-white
                                rounded-2xl
                                shadow-sm
                                p-6
                                mb-8">


                    <div className="flex items-center gap-3 mb-5">

                        <div className="bg-indigo-100
                                        text-indigo-600
                                        p-3
                                        rounded-xl">

                            <UploadFileIcon />

                        </div>


                        <div>

                            <h3 className="font-semibold text-gray-800">

                                Upload CSV File

                            </h3>


                            <p className="text-sm text-gray-500">

                                CSV files only. Maximum file size: 10 MB.

                            </p>

                        </div>

                    </div>


                    {/* ==================================================
                        FILE INPUT
                    ================================================== */}

                    <div className="border-2
                                    border-dashed
                                    border-gray-300
                                    rounded-xl
                                    p-8
                                    text-center
                                    hover:border-indigo-400
                                    transition">


                        <CloudUploadIcon

                            sx={{
                                fontSize: 48
                            }}

                            className="text-gray-400"

                        />


                        <p className="mt-3
                                      text-gray-600
                                      font-medium">

                            Select a doctor CSV file

                        </p>


                        <p className="text-sm
                                      text-gray-400
                                      mt-1">

                            Example: doctors.csv

                        </p>


                        <label className="inline-block mt-5">

                            <span className="cursor-pointer
                                             bg-indigo-600
                                             text-white
                                             px-5
                                             py-3
                                             rounded-lg
                                             font-semibold
                                             hover:bg-indigo-700
                                             transition">

                                Choose CSV File

                            </span>


                            <input

                                type="file"

                                accept=".csv,text/csv"

                                onChange={handleFileChange}

                                className="hidden"

                            />

                        </label>


                        {/* ==================================================
                            SELECTED FILE
                        ================================================== */}

                        {selectedFile && (

                            <div className="mt-5
                                            bg-gray-50
                                            rounded-lg
                                            p-4
                                            text-left">

                                <p className="text-sm
                                              text-gray-500">

                                    Selected File

                                </p>


                                <p className="font-medium
                                              text-gray-800
                                              mt-1">

                                    {selectedFile.name}

                                </p>


                                <p className="text-xs
                                              text-gray-400
                                              mt-1">

                                    {(selectedFile.size / 1024).toFixed(1)}
                                    {" "}KB

                                </p>

                            </div>

                        )}

                    </div>


                    {/* ==================================================
                        PREVIEW BUTTON
                    ================================================== */}

                    <div className="mt-6 flex justify-end">

                        <button

                            onClick={handlePreview}

                            disabled={
                                !selectedFile ||
                                loading ||
                                importing
                            }

                            className="flex items-center
                                       gap-2
                                       bg-indigo-600
                                       text-white
                                       px-5
                                       py-3
                                       rounded-lg
                                       font-semibold
                                       hover:bg-indigo-700
                                       disabled:opacity-50
                                       disabled:cursor-not-allowed
                                       transition"

                        >

                            <PreviewIcon fontSize="small" />

                            {loading
                                ? "Generating Preview..."
                                : "Preview Import"
                            }

                        </button>

                    </div>

                </div>


                {/* ==================================================
                    CSV FORMAT
                ================================================== */}

                <div className="bg-blue-50
                                border
                                border-blue-200
                                rounded-xl
                                p-5
                                mb-8">


                    <h3 className="font-semibold
                                   text-blue-800
                                   mb-2">

                        Required CSV Format

                    </h3>


                    <p className="text-sm
                                  text-blue-700
                                  mb-3">

                        Your CSV should contain only these columns:

                    </p>


                    <pre className="bg-white
                                     border
                                     border-blue-100
                                     rounded-lg
                                     p-4
                                     text-sm
                                     text-gray-700
                                     overflow-x-auto">

{`name,email
Dr. John Smith,john.smith@hospital.com
Dr. Sarah Brown,sarah.brown@hospital.com
Dr. Michael Lee,michael.lee@hospital.com`}

                    </pre>


                    <p className="text-xs
                                  text-blue-600
                                  mt-3">

                        The system automatically assigns the DOCTOR role
                        and PENDING status.

                    </p>

                </div>


                {/* ==================================================
                    PREVIEW RESULTS
                ================================================== */}

                {previewData && (

                    <div className="mb-8">


                        <div className="flex items-center
                                        justify-between
                                        mb-5">


                            <div>

                                <h3 className="text-2xl
                                               font-bold
                                               text-gray-800">

                                    Import Preview

                                </h3>


                                <p className="text-gray-500 mt-1">

                                    Review the records before importing.

                                </p>

                            </div>


                            <button

                                onClick={handleImport}

                                disabled={
                                    importing ||
                                    previewData.summary?.valid === 0
                                }

                                className="flex items-center
                                           gap-2
                                           bg-green-600
                                           text-white
                                           px-5
                                           py-3
                                           rounded-lg
                                           font-semibold
                                           hover:bg-green-700
                                           disabled:opacity-50
                                           disabled:cursor-not-allowed
                                           transition"

                            >

                                <CheckCircleIcon fontSize="small" />

                                {importing
                                    ? "Importing..."
                                    : "Import Valid Records"
                                }

                            </button>

                        </div>


                        {/* ==================================================
                            SUMMARY CARDS
                        ================================================== */}

                        <div className="grid grid-cols-1
                                        sm:grid-cols-2
                                        lg:grid-cols-4
                                        gap-4
                                        mb-6">


                            {/* TOTAL */}

                            <div className="bg-white
                                            rounded-xl
                                            shadow-sm
                                            p-5">

                                <p className="text-sm
                                              text-gray-500">

                                    Total Records

                                </p>


                                <p className="text-3xl
                                              font-bold
                                              text-gray-800
                                              mt-2">

                                    {previewData.summary?.total || 0}

                                </p>

                            </div>


                            {/* VALID */}

                            <div className="bg-green-50
                                            border
                                            border-green-200
                                            rounded-xl
                                            p-5">

                                <p className="text-sm
                                              text-green-700">

                                    Valid

                                </p>


                                <p className="text-3xl
                                              font-bold
                                              text-green-700
                                              mt-2">

                                    {previewData.summary?.valid || 0}

                                </p>

                            </div>


                            {/* DUPLICATES */}

                            <div className="bg-yellow-50
                                            border
                                            border-yellow-200
                                            rounded-xl
                                            p-5">

                                <p className="text-sm
                                              text-yellow-700">

                                    Duplicates

                                </p>


                                <p className="text-3xl
                                              font-bold
                                              text-yellow-700
                                              mt-2">

                                    {previewData.summary?.duplicates || 0}

                                </p>

                            </div>


                            {/* INVALID */}

                            <div className="bg-red-50
                                            border
                                            border-red-200
                                            rounded-xl
                                            p-5">

                                <p className="text-sm
                                              text-red-700">

                                    Invalid

                                </p>


                                <p className="text-3xl
                                              font-bold
                                              text-red-700
                                              mt-2">

                                    {previewData.summary?.invalid || 0}

                                </p>

                            </div>

                        </div>


                        {/* ==================================================
                            VALID RECORDS
                        ================================================== */}

                        {previewData.validRecords?.length > 0 && (

                            <div className="bg-white
                                            rounded-2xl
                                            shadow-sm
                                            p-6
                                            mb-6">


                                <div className="flex items-center
                                                gap-2
                                                mb-4">

                                    <CheckCircleIcon
                                        className="text-green-600"
                                    />


                                    <h4 className="font-semibold
                                                   text-gray-800">

                                        Valid Doctors

                                    </h4>

                                </div>


                                <div className="overflow-x-auto">

                                    <table className="w-full
                                                      text-sm">


                                        <thead>

                                            <tr className="border-b
                                                           border-gray-200">

                                                <th className="text-left
                                                               py-3
                                                               px-3
                                                               text-gray-500">

                                                    Name

                                                </th>


                                                <th className="text-left
                                                               py-3
                                                               px-3
                                                               text-gray-500">

                                                    Email

                                                </th>

                                            </tr>

                                        </thead>


                                        <tbody>

                                            {previewData.validRecords.map(
                                                (doctor, index) => (

                                                    <tr
                                                        key={`${doctor.email}-${index}`}
                                                        className="border-b
                                                                   border-gray-100"
                                                    >

                                                        <td className="py-3
                                                                       px-3
                                                                       font-medium
                                                                       text-gray-800">

                                                            {doctor.name}

                                                        </td>


                                                        <td className="py-3
                                                                       px-3
                                                                       text-gray-600">

                                                            {doctor.email}

                                                        </td>

                                                    </tr>

                                                )
                                            )}

                                        </tbody>

                                    </table>

                                </div>

                            </div>

                        )}


                        {/* ==================================================
                            DUPLICATE RECORDS
                        ================================================== */}

                        {previewData.duplicateRecords?.length > 0 && (

                            <div className="bg-white
                                            rounded-2xl
                                            shadow-sm
                                            p-6
                                            mb-6">


                                <div className="flex items-center
                                                gap-2
                                                mb-4">

                                    <WarningIcon
                                        className="text-yellow-600"
                                    />


                                    <h4 className="font-semibold
                                                   text-gray-800">

                                        Duplicate Doctors

                                    </h4>

                                </div>


                                <div className="overflow-x-auto">

                                    <table className="w-full
                                                      text-sm">


                                        <thead>

                                            <tr className="border-b
                                                           border-gray-200">

                                                <th className="text-left
                                                               py-3
                                                               px-3
                                                               text-gray-500">

                                                    Name

                                                </th>


                                                <th className="text-left
                                                               py-3
                                                               px-3
                                                               text-gray-500">

                                                    Email

                                                </th>


                                                <th className="text-left
                                                               py-3
                                                               px-3
                                                               text-gray-500">

                                                    Reason

                                                </th>

                                            </tr>

                                        </thead>


                                        <tbody>

                                            {previewData.duplicateRecords.map(
                                                (doctor, index) => (

                                                    <tr
                                                        key={`${doctor.email}-${index}`}
                                                        className="border-b
                                                                   border-gray-100"
                                                    >

                                                        <td className="py-3
                                                                       px-3
                                                                       text-gray-800">

                                                            {doctor.name}

                                                        </td>


                                                        <td className="py-3
                                                                       px-3
                                                                       text-gray-600">

                                                            {doctor.email}

                                                        </td>


                                                        <td className="py-3
                                                                       px-3
                                                                       text-yellow-700">

                                                            {doctor.reason}

                                                        </td>

                                                    </tr>

                                                )
                                            )}

                                        </tbody>

                                    </table>

                                </div>

                            </div>

                        )}


                        {/* ==================================================
                            INVALID RECORDS
                        ================================================== */}

                        {previewData.invalidRecords?.length > 0 && (

                            <div className="bg-white
                                            rounded-2xl
                                            shadow-sm
                                            p-6
                                            mb-6">


                                <div className="flex items-center
                                                gap-2
                                                mb-4">

                                    <ErrorIcon
                                        className="text-red-600"
                                    />


                                    <h4 className="font-semibold
                                                   text-gray-800">

                                        Invalid Records

                                    </h4>

                                </div>


                                <div className="overflow-x-auto">

                                    <table className="w-full
                                                      text-sm">


                                        <thead>

                                            <tr className="border-b
                                                           border-gray-200">

                                                <th className="text-left
                                                               py-3
                                                               px-3
                                                               text-gray-500">

                                                    Row

                                                </th>


                                                <th className="text-left
                                                               py-3
                                                               px-3
                                                               text-gray-500">

                                                    Name

                                                </th>


                                                <th className="text-left
                                                               py-3
                                                               px-3
                                                               text-gray-500">

                                                    Email

                                                </th>


                                                <th className="text-left
                                                               py-3
                                                               px-3
                                                               text-gray-500">

                                                    Reason

                                                </th>

                                            </tr>

                                        </thead>


                                        <tbody>

                                            {previewData.invalidRecords.map(
                                                (record, index) => (

                                                    <tr
                                                        key={`${record.email}-${index}`}
                                                        className="border-b
                                                                   border-gray-100"
                                                    >

                                                        <td className="py-3
                                                                       px-3
                                                                       text-gray-600">

                                                            {record.row}

                                                        </td>


                                                        <td className="py-3
                                                                       px-3
                                                                       text-gray-800">

                                                            {record.name}

                                                        </td>


                                                        <td className="py-3
                                                                       px-3
                                                                       text-gray-600">

                                                            {record.email}

                                                        </td>


                                                        <td className="py-3
                                                                       px-3
                                                                       text-red-700">

                                                            {record.reason}

                                                        </td>

                                                    </tr>

                                                )
                                            )}

                                        </tbody>

                                    </table>

                                </div>

                            </div>

                        )}

                    </div>

                )}


                {/* ==================================================
                    IMPORT RESULT
                ================================================== */}

                {importResult && (

                    <div className="bg-white
                                    rounded-2xl
                                    shadow-sm
                                    p-6">


                        <div className="flex items-center
                                        gap-3
                                        mb-6">


                            <div className="bg-green-100
                                            text-green-600
                                            p-3
                                            rounded-xl">

                                <CheckCircleIcon />

                            </div>


                            <div>

                                <h3 className="text-xl
                                               font-bold
                                               text-gray-800">

                                    Import Completed

                                </h3>


                                <p className="text-gray-500">

                                    Doctor records have been added
                                    to the system.

                                </p>

                            </div>

                        </div>


                        {/* ==================================================
                            RESULT SUMMARY
                        ================================================== */}

                        <div className="grid grid-cols-1
                                        sm:grid-cols-2
                                        lg:grid-cols-4
                                        gap-4">


                            {/* TOTAL */}

                            <div className="bg-gray-50
                                            rounded-xl
                                            p-5">

                                <p className="text-sm
                                              text-gray-500">

                                    Total

                                </p>


                                <p className="text-2xl
                                              font-bold
                                              text-gray-800
                                              mt-2">

                                    {importResult.summary?.total || 0}

                                </p>

                            </div>


                            {/* SUCCESSFUL */}

                            <div className="bg-green-50
                                            rounded-xl
                                            p-5">

                                <p className="text-sm
                                              text-green-700">

                                    Successful

                                </p>


                                <p className="text-2xl
                                              font-bold
                                              text-green-700
                                              mt-2">

                                    {importResult.summary?.successful || 0}

                                </p>

                            </div>


                            {/* DUPLICATES */}

                            <div className="bg-yellow-50
                                            rounded-xl
                                            p-5">

                                <p className="text-sm
                                              text-yellow-700">

                                    Duplicates

                                </p>


                                <p className="text-2xl
                                              font-bold
                                              text-yellow-700
                                              mt-2">

                                    {importResult.summary?.duplicates || 0}

                                </p>

                            </div>


                            {/* FAILED */}

                            <div className="bg-red-50
                                            rounded-xl
                                            p-5">

                                <p className="text-sm
                                              text-red-700">

                                    Failed

                                </p>


                                <p className="text-2xl
                                              font-bold
                                              text-red-700
                                              mt-2">

                                    {importResult.summary?.failed || 0}

                                </p>

                            </div>

                        </div>


                        {/* ==================================================
                            INFORMATION
                        ================================================== */}

                        <div className="mt-6
                                        bg-blue-50
                                        border
                                        border-blue-200
                                        rounded-xl
                                        p-5">


                            <p className="text-sm
                                          text-blue-700">

                                Imported doctors are created with
                                <strong> PENDING </strong>
                                status. An administrator must approve
                                them before they can access the system.

                            </p>

                        </div>


                        {/* ==================================================
                            VIEW DOCTORS
                        ================================================== */}

                        <div className="mt-6 flex flex-wrap gap-3">


                            <button

                                onClick={() =>
                                    navigate("/admin/doctors")
                                }

                                className="bg-indigo-600
                                           text-white
                                           px-5
                                           py-3
                                           rounded-lg
                                           font-semibold
                                           hover:bg-indigo-700
                                           transition"

                            >

                                View Doctor Requests

                            </button>


                            <button

                                onClick={() =>
                                    navigate("/admin/import-history")
                                }

                                className="border
                                           border-gray-300
                                           text-gray-700
                                           px-5
                                           py-3
                                           rounded-lg
                                           font-semibold
                                           hover:bg-gray-50
                                           transition"

                            >

                                View Import History

                            </button>

                        </div>

                    </div>

                )}

            </main>

        </div>

    );

}


export default AdminDoctorImport;