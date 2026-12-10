import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

// ==================================================
// MATERIAL UI ICONS
// ==================================================

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import PreviewIcon from "@mui/icons-material/Preview";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WarningIcon from "@mui/icons-material/Warning";
import ErrorIcon from "@mui/icons-material/Error";
import PeopleIcon from "@mui/icons-material/People";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";


// ==================================================
// ADMIN IMPORT COMPONENT
// ==================================================

function AdminImport() {

    // ==================================================
    // NAVIGATION
    // ==================================================

    const navigate = useNavigate();


    // ==================================================
    // STATE
    // ==================================================

    const [selectedFile, setSelectedFile] = useState(null);

    const [loading, setLoading] = useState(false);

    const [importing, setImporting] = useState(false);

    const [error, setError] = useState("");

    const [preview, setPreview] = useState(null);

    const [importResult, setImportResult] = useState(null);

    const [copiedEmail, setCopiedEmail] = useState("");



    // ==================================================
    // FILE SELECTION
    // ==================================================

    const handleFileChange = (event) => {

        const file = event.target.files[0];

        setError("");

        setPreview(null);

        setImportResult(null);

        setCopiedEmail("");


        if (!file) {

            setSelectedFile(null);

            return;

        }


        // ==================================================
        // CHECK FILE TYPE
        // ==================================================

        if (
            !file.name.toLowerCase().endsWith(".csv")
        ) {

            setError(
                "Please select a CSV file."
            );

            setSelectedFile(null);

            return;

        }


        // ==================================================
        // CHECK FILE SIZE
        // ==================================================

        if (
            file.size > 10 * 1024 * 1024
        ) {

            setError(
                "The CSV file must be smaller than 10 MB."
            );

            setSelectedFile(null);

            return;

        }


        setSelectedFile(file);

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

            setPreview(null);

            setImportResult(null);


            // ==================================================
            // CREATE FORM DATA
            // ==================================================

            const formData = new FormData();

            formData.append(
                "file",
                selectedFile
            );


            // ==================================================
            // SEND TO BACKEND
            // ==================================================

            const response = await api.post(

                "/admin/import/patients/preview",

                formData

            );


            // ==================================================
            // STORE PREVIEW
            // ==================================================

            setPreview(
                response.data
            );


        } catch (error) {

            console.error(
                "Patient import preview error:",
                error
            );


            setError(
                error.response?.data?.message ||
                "Unable to preview the CSV file."
            );


        } finally {

            setLoading(false);

        }

    };



    // ==================================================
    // COMMIT PATIENT IMPORT
    // ==================================================

    const handleImport = async () => {

        if (!selectedFile) {

            setError(
                "Please select a CSV file first."
            );

            return;

        }


        if (
            !preview ||
            !preview.summary
        ) {

            setError(
                "Please preview the CSV file before importing."
            );

            return;

        }


        if (
            preview.summary.validRecords === 0
        ) {

            setError(
                "There are no valid patient records to import."
            );

            return;

        }


        try {

            setImporting(true);

            setError("");

            setImportResult(null);

            setCopiedEmail("");


            // ==================================================
            // CREATE FORM DATA
            // ==================================================

            const formData = new FormData();

            formData.append(
                "file",
                selectedFile
            );


            // ==================================================
            // SEND TO BACKEND
            // ==================================================

            const response = await api.post(

                "/admin/import/patients/commit",

                formData

            );


            // ==================================================
            // STORE IMPORT RESULT
            // ==================================================

            setImportResult(
                response.data
            );


            // ==================================================
            // CLEAR PREVIEW
            // ==================================================

            setPreview(null);

            setSelectedFile(null);


        } catch (error) {

            console.error(
                "Patient import commit error:",
                error
            );


            setError(
                error.response?.data?.message ||
                "Unable to import patient records."
            );


        } finally {

            setImporting(false);

        }

    };



    // ==================================================
    // COPY ACTIVATION LINK
    // ==================================================

    const handleCopyLink = async (
        activationLink,
        email
    ) => {

        try {

            await navigator.clipboard.writeText(
                activationLink
            );


            setCopiedEmail(email);


            setTimeout(() => {

                setCopiedEmail("");

            }, 2000);


        } catch (error) {

            console.error(
                "Unable to copy activation link:",
                error
            );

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


                        {/* ==================================================
                            TITLE
                        ================================================== */}

                        <div className="flex items-center gap-3">

                            <div className="bg-blue-600 text-white p-2 rounded-lg">

                                <UploadFileIcon />

                            </div>


                            <div>

                                <h1 className="text-xl font-bold text-gray-800">

                                    Data Import

                                </h1>

                                <p className="text-xs text-gray-500">

                                    Import patient data from CSV files

                                </p>

                            </div>

                        </div>


                        {/* ==================================================
                            BACK BUTTON
                        ================================================== */}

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

            <main className="max-w-6xl mx-auto px-6 py-10">


                {/* ==================================================
                    PAGE INTRODUCTION
                ================================================== */}

                <div className="mb-8">

                    <h2 className="text-3xl font-bold text-gray-800">

                        Patient Data Import

                    </h2>


                    <p className="text-gray-500 mt-2">

                        Upload a CSV file to validate and preview
                        patient records before importing them.

                    </p>

                </div>



                {/* ==================================================
                    UPLOAD CARD
                ================================================== */}

                <div className="bg-white
                                rounded-2xl
                                shadow-sm
                                border
                                border-gray-100
                                p-6
                                mb-8">


                    {/* ==================================================
                        CARD HEADER
                    ================================================== */}

                    <div className="flex items-center gap-3 mb-6">

                        <div className="bg-blue-100
                                        text-blue-600
                                        p-3
                                        rounded-xl">

                            <PeopleIcon />

                        </div>


                        <div>

                            <h3 className="font-semibold text-gray-800">

                                Upload Patient CSV

                            </h3>

                            <p className="text-sm text-gray-500">

                                Required columns: name, email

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
                                    hover:border-blue-400
                                    transition">


                        <UploadFileIcon
                            className="text-gray-400"
                            sx={{ fontSize: 48 }}
                        />


                        <p className="text-gray-600 mt-3">

                            Select a CSV file from your computer

                        </p>


                        <p className="text-xs text-gray-400 mt-1">

                            Maximum file size: 10 MB

                        </p>


                        <label className="inline-flex
                                          items-center
                                          gap-2
                                          mt-5
                                          bg-blue-600
                                          text-white
                                          px-5
                                          py-3
                                          rounded-lg
                                          font-semibold
                                          cursor-pointer
                                          hover:bg-blue-700
                                          transition">

                            <UploadFileIcon fontSize="small" />

                            Choose CSV File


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
                                            inline-flex
                                            items-center
                                            gap-2
                                            bg-gray-100
                                            px-4
                                            py-2
                                            rounded-lg
                                            text-sm
                                            text-gray-700">

                                <UploadFileIcon
                                    fontSize="small"
                                />

                                {selectedFile.name}

                            </div>

                        )}

                    </div>



                    {/* ==================================================
                        ERROR
                    ================================================== */}

                    {error && (

                        <div className="mt-5
                                        flex
                                        items-start
                                        gap-3
                                        p-4
                                        bg-red-50
                                        border
                                        border-red-200
                                        text-red-700
                                        rounded-lg">

                            <ErrorIcon
                                fontSize="small"
                            />

                            <p className="text-sm">

                                {error}

                            </p>

                        </div>

                    )}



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

                            className="flex
                                       items-center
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

                            <PreviewIcon
                                fontSize="small"
                            />

                            {loading
                                ? "Generating Preview..."
                                : "Preview Import"
                            }

                        </button>

                    </div>

                </div>



                {/* ==================================================
                    IMPORT RESULT
                ================================================== */}

                {importResult && (

                    <div className="bg-white
                                    rounded-2xl
                                    shadow-sm
                                    border
                                    border-green-200
                                    p-6
                                    mb-8">


                        <div className="flex
                                        items-center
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
                                               font-semibold
                                               text-gray-800">

                                    Import Completed

                                </h3>

                                <p className="text-sm text-gray-500">

                                    The patient records have been processed successfully.

                                </p>

                            </div>

                        </div>



                        {/* ==================================================
                            IMPORT SUMMARY
                        ================================================== */}

                        <div className="grid
                                        grid-cols-1
                                        sm:grid-cols-2
                                        lg:grid-cols-4
                                        gap-4">


                            <div className="bg-gray-50
                                            rounded-xl
                                            p-5">

                                <p className="text-sm text-gray-500">

                                    Total Records

                                </p>

                                <p className="text-3xl
                                              font-bold
                                              text-gray-800
                                              mt-2">

                                    {importResult.summary?.totalRecords || 0}

                                </p>

                            </div>



                            <div className="bg-green-50
                                            rounded-xl
                                            p-5">

                                <p className="text-sm text-green-700">

                                    Imported

                                </p>

                                <p className="text-3xl
                                              font-bold
                                              text-green-700
                                              mt-2">

                                    {importResult.summary?.importedRecords || 0}

                                </p>

                            </div>



                            <div className="bg-yellow-50
                                            rounded-xl
                                            p-5">

                                <p className="text-sm text-yellow-700">

                                    Duplicates

                                </p>

                                <p className="text-3xl
                                              font-bold
                                              text-yellow-700
                                              mt-2">

                                    {importResult.summary?.duplicateRecords || 0}

                                </p>

                            </div>



                            <div className="bg-red-50
                                            rounded-xl
                                            p-5">

                                <p className="text-sm text-red-700">

                                    Invalid Records

                                </p>

                                <p className="text-3xl
                                              font-bold
                                              text-red-700
                                              mt-2">

                                    {importResult.summary?.invalidRecords || 0}

                                </p>

                            </div>

                        </div>



                        {/* ==================================================
                            PATIENT ACTIVATION LINKS
                        ================================================== */}

                        {importResult.activationLinks?.length > 0 && (

                            <div className="mt-8
                                            pt-6
                                            border-t
                                            border-gray-200">


                                <div className="flex
                                                items-center
                                                gap-3
                                                mb-4">

                                    <div className="bg-blue-100
                                                    text-blue-600
                                                    p-3
                                                    rounded-xl">

                                        <PeopleIcon />

                                    </div>


                                    <div>

                                        <h3 className="text-lg
                                                       font-semibold
                                                       text-gray-800">

                                            Patient Activation Links

                                        </h3>


                                        <p className="text-sm
                                                      text-gray-500">

                                            Use these links to activate the imported patient accounts.

                                        </p>

                                    </div>

                                </div>



                                {/* ==================================================
                                    DEVELOPMENT NOTICE
                                ================================================== */}

                                <div className="mb-5
                                                p-4
                                                bg-yellow-50
                                                border
                                                border-yellow-200
                                                rounded-xl">

                                    <p className="text-sm
                                                  text-yellow-800">

                                        <strong>Development testing:</strong>{" "}

                                        These activation links are displayed here
                                        temporarily for local testing. In a production
                                        system, they would normally be sent to patients
                                        through email.

                                    </p>

                                </div>



                                {/* ==================================================
                                    ACTIVATION LINK LIST
                                ================================================== */}

                                <div className="space-y-4">

                                    {importResult.activationLinks.map(

                                        (item, index) => (

                                            <div

                                                key={index}

                                                className="border
                                                           border-gray-200
                                                           rounded-xl
                                                           p-5
                                                           bg-gray-50">

                                                <div className="flex
                                                                flex-col
                                                                lg:flex-row
                                                                lg:items-center
                                                                lg:justify-between
                                                                gap-4">


                                                    {/* ==================================================
                                                        PATIENT INFORMATION
                                                    ================================================== */}

                                                    <div>

                                                        <p className="font-semibold
                                                                      text-gray-800">

                                                            {item.name}

                                                        </p>


                                                        <p className="text-sm
                                                                      text-gray-500
                                                                      mt-1">

                                                            {item.email}

                                                        </p>

                                                    </div>



                                                    {/* ==================================================
                                                        COPY BUTTON
                                                    ================================================== */}

                                                    <button

                                                        onClick={() =>
                                                            handleCopyLink(
                                                                item.activationLink,
                                                                item.email
                                                            )
                                                        }

                                                        className="flex
                                                                   items-center
                                                                   justify-center
                                                                   gap-2
                                                                   bg-blue-600
                                                                   text-white
                                                                   px-4
                                                                   py-2
                                                                   rounded-lg
                                                                   font-semibold
                                                                   hover:bg-blue-700
                                                                   transition
                                                                   whitespace-nowrap">

                                                        <ContentCopyIcon
                                                            fontSize="small"
                                                        />

                                                        {copiedEmail === item.email
                                                            ? "Copied!"
                                                            : "Copy Link"
                                                        }

                                                    </button>

                                                </div>



                                                {/* ==================================================
                                                    ACTIVATION URL
                                                ================================================== */}

                                                <div className="mt-4
                                                                bg-white
                                                                border
                                                                border-gray-200
                                                                rounded-lg
                                                                p-3
                                                                overflow-x-auto">

                                                    <p className="text-sm
                                                                  text-blue-700
                                                                  break-all">

                                                        {item.activationLink}

                                                    </p>

                                                </div>

                                            </div>

                                        )

                                    )}

                                </div>

                            </div>

                        )}

                    </div>

                )}



                {/* ==================================================
                    PREVIEW RESULTS
                ================================================== */}

                {preview && (

                    <div className="bg-white
                                    rounded-2xl
                                    shadow-sm
                                    border
                                    border-gray-100
                                    p-6">


                        {/* ==================================================
                            PREVIEW HEADER
                        ================================================== */}

                        <div className="flex
                                        items-center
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
                                               font-semibold
                                               text-gray-800">

                                    Import Preview

                                </h3>

                                <p className="text-sm text-gray-500">

                                    Review the records before importing.

                                </p>

                            </div>

                        </div>



                        {/* ==================================================
                            SUMMARY CARDS
                        ================================================== */}

                        <div className="grid
                                        grid-cols-1
                                        sm:grid-cols-2
                                        lg:grid-cols-4
                                        gap-4
                                        mb-8">


                            {/* TOTAL */}

                            <div className="bg-gray-50
                                            rounded-xl
                                            p-5">

                                <p className="text-sm text-gray-500">

                                    Total Records

                                </p>

                                <p className="text-3xl
                                              font-bold
                                              text-gray-800
                                              mt-2">

                                    {preview.summary?.totalRecords || 0}

                                </p>

                            </div>



                            {/* VALID */}

                            <div className="bg-green-50
                                            rounded-xl
                                            p-5">

                                <p className="text-sm text-green-700">

                                    Valid Records

                                </p>

                                <p className="text-3xl
                                              font-bold
                                              text-green-700
                                              mt-2">

                                    {preview.summary?.validRecords || 0}

                                </p>

                            </div>



                            {/* DUPLICATES */}

                            <div className="bg-yellow-50
                                            rounded-xl
                                            p-5">

                                <p className="text-sm text-yellow-700">

                                    Duplicates

                                </p>

                                <p className="text-3xl
                                              font-bold
                                              text-yellow-700
                                              mt-2">

                                    {preview.summary?.duplicateRecords || 0}

                                </p>

                            </div>



                            {/* INVALID */}

                            <div className="bg-red-50
                                            rounded-xl
                                            p-5">

                                <p className="text-sm text-red-700">

                                    Invalid Records

                                </p>

                                <p className="text-3xl
                                              font-bold
                                              text-red-700
                                              mt-2">

                                    {preview.summary?.invalidRecords || 0}

                                </p>

                            </div>

                        </div>



                        {/* ==================================================
                            VALID RECORDS
                        ================================================== */}

                        {preview.validRecords?.length > 0 && (

                            <div className="mb-8">

                                <div className="flex
                                                items-center
                                                gap-2
                                                mb-4">

                                    <CheckCircleIcon
                                        className="text-green-600"
                                    />

                                    <h4 className="font-semibold
                                                   text-gray-800">

                                        Valid Records

                                    </h4>

                                </div>



                                <div className="overflow-x-auto
                                                border
                                                border-gray-200
                                                rounded-xl">

                                    <table className="w-full text-sm">

                                        <thead className="bg-gray-50">

                                            <tr>

                                                <th className="text-left
                                                               px-4
                                                               py-3
                                                               text-gray-600">

                                                    Row

                                                </th>

                                                <th className="text-left
                                                               px-4
                                                               py-3
                                                               text-gray-600">

                                                    Name

                                                </th>

                                                <th className="text-left
                                                               px-4
                                                               py-3
                                                               text-gray-600">

                                                    Email

                                                </th>

                                            </tr>

                                        </thead>


                                        <tbody>

                                            {preview.validRecords.map(

                                                (record, index) => (

                                                    <tr
                                                        key={index}
                                                        className="border-t
                                                                   border-gray-100">

                                                        <td className="px-4
                                                                       py-3">

                                                            {record.row}

                                                        </td>

                                                        <td className="px-4
                                                                       py-3
                                                                       font-medium
                                                                       text-gray-800">

                                                            {record.name}

                                                        </td>

                                                        <td className="px-4
                                                                       py-3
                                                                       text-gray-600">

                                                            {record.email}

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

                        {preview.duplicateRecords?.length > 0 && (

                            <div className="mb-8">

                                <div className="flex
                                                items-center
                                                gap-2
                                                mb-4">

                                    <WarningIcon
                                        className="text-yellow-600"
                                    />

                                    <h4 className="font-semibold
                                                   text-gray-800">

                                        Duplicate Records

                                    </h4>

                                </div>



                                <div className="overflow-x-auto
                                                border
                                                border-gray-200
                                                rounded-xl">

                                    <table className="w-full text-sm">

                                        <thead className="bg-yellow-50">

                                            <tr>

                                                <th className="text-left
                                                               px-4
                                                               py-3">

                                                    Row

                                                </th>

                                                <th className="text-left
                                                               px-4
                                                               py-3">

                                                    Name

                                                </th>

                                                <th className="text-left
                                                               px-4
                                                               py-3">

                                                    Email

                                                </th>

                                                <th className="text-left
                                                               px-4
                                                               py-3">

                                                    Reason

                                                </th>

                                            </tr>

                                        </thead>


                                        <tbody>

                                            {preview.duplicateRecords.map(

                                                (record, index) => (

                                                    <tr
                                                        key={index}
                                                        className="border-t
                                                                   border-gray-100">

                                                        <td className="px-4 py-3">

                                                            {record.row}

                                                        </td>

                                                        <td className="px-4 py-3">

                                                            {record.name}

                                                        </td>

                                                        <td className="px-4 py-3">

                                                            {record.email}

                                                        </td>

                                                        <td className="px-4 py-3
                                                                       text-yellow-700">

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



                        {/* ==================================================
                            INVALID RECORDS
                        ================================================== */}

                        {preview.invalidRecords?.length > 0 && (

                            <div>

                                <div className="flex
                                                items-center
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



                                <div className="overflow-x-auto
                                                border
                                                border-gray-200
                                                rounded-xl">

                                    <table className="w-full text-sm">

                                        <thead className="bg-red-50">

                                            <tr>

                                                <th className="text-left
                                                               px-4
                                                               py-3">

                                                    Row

                                                </th>

                                                <th className="text-left
                                                               px-4
                                                               py-3">

                                                    Name

                                                </th>

                                                <th className="text-left
                                                               px-4
                                                               py-3">

                                                    Email

                                                </th>

                                                <th className="text-left
                                                               px-4
                                                               py-3">

                                                    Reason

                                                </th>

                                            </tr>

                                        </thead>


                                        <tbody>

                                            {preview.invalidRecords.map(

                                                (record, index) => (

                                                    <tr
                                                        key={index}
                                                        className="border-t
                                                                   border-gray-100">

                                                        <td className="px-4 py-3">

                                                            {record.row}

                                                        </td>

                                                        <td className="px-4 py-3">

                                                            {record.name}

                                                        </td>

                                                        <td className="px-4 py-3">

                                                            {record.email}

                                                        </td>

                                                        <td className="px-4 py-3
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



                        {/* ==================================================
                            IMPORT ACTION
                        ================================================== */}

                        {preview.summary?.validRecords > 0 && (

                            <div className="mt-8
                                            pt-6
                                            border-t
                                            border-gray-200">

                                <div className="flex
                                                flex-col
                                                sm:flex-row
                                                sm:items-center
                                                sm:justify-between
                                                gap-4">


                                    <div>

                                        <p className="font-semibold
                                                      text-gray-800">

                                            Ready to Import

                                        </p>

                                        <p className="text-sm
                                                      text-gray-500
                                                      mt-1">

                                            {preview.summary.validRecords} valid
                                            patient record(s) will be added
                                            to the database.

                                        </p>

                                    </div>


                                    <button

                                        onClick={handleImport}

                                        disabled={importing}

                                        className="flex
                                                   items-center
                                                   justify-center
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
                                                   transition">

                                        <CheckCircleIcon
                                            fontSize="small"
                                        />

                                        {importing
                                            ? "Importing..."
                                            : "Import Valid Records"
                                        }

                                    </button>

                                </div>

                            </div>

                        )}



                        {/* ==================================================
                            PREVIEW NOTICE
                        ================================================== */}

                        <div className="mt-8
                                        p-4
                                        bg-blue-50
                                        border
                                        border-blue-200
                                        rounded-xl">

                            <p className="text-sm text-blue-800">

                                <strong>Review before importing:</strong>{" "}

                                Only valid records will be imported.
                                Duplicate and invalid records will not
                                be added to the database.

                            </p>

                        </div>

                    </div>

                )}

            </main>

        </div>

    );

}


export default AdminImport;

