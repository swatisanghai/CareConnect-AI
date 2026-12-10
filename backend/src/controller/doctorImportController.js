const crypto = require("crypto");
const { parse } = require("csv-parse/sync");
const bcrypt = require("bcryptjs");

const prisma = require("../prisma");


// ==================================================
// EMAIL VALIDATION
// ==================================================

const emailPattern =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


// ==================================================
// VALIDATE DOCTOR RECORDS
// ==================================================

const validateDoctorRecords = async (records) => {

    const validRecords = [];

    const duplicateRecords = [];

    const invalidRecords = [];


    // ==================================================
    // BASIC VALIDATION
    // ==================================================

    records.forEach((record, index) => {

        const rowNumber = index + 2;

        const name =
            record.name?.trim();

        const email =
            record.email?.trim().toLowerCase();


        // ----------------------------------------------
        // REQUIRED NAME
        // ----------------------------------------------

        if (!name) {

            invalidRecords.push({
                row: rowNumber,
                name: record.name || "",
                email: record.email || "",
                reason: "Name is required."
            });

            return;

        }


        // ----------------------------------------------
        // REQUIRED EMAIL
        // ----------------------------------------------

        if (!email) {

            invalidRecords.push({
                row: rowNumber,
                name,
                email: "",
                reason: "Email is required."
            });

            return;

        }


        // ----------------------------------------------
        // EMAIL FORMAT
        // ----------------------------------------------

        if (!emailPattern.test(email)) {

            invalidRecords.push({
                row: rowNumber,
                name,
                email,
                reason: "Invalid email format."
            });

            return;

        }


        // ----------------------------------------------
        // STORE NORMALIZED RECORD
        // ----------------------------------------------

        validRecords.push({
            name,
            email
        });

    });


    // ==================================================
    // DUPLICATES INSIDE CSV FILE
    // ==================================================

    const emailCounts = new Map();


    validRecords.forEach((record) => {

        const count =
            emailCounts.get(record.email) || 0;

        emailCounts.set(
            record.email,
            count + 1
        );

    });


    const duplicateEmails =
        new Set();


    emailCounts.forEach(
        (count, email) => {

            if (count > 1) {

                duplicateEmails.add(email);

            }

        }
    );


    // Remove duplicate records from valid records
    const recordsWithoutFileDuplicates =
        validRecords.filter(
            (record) => {

                if (
                    duplicateEmails.has(
                        record.email
                    )
                ) {

                    duplicateRecords.push({
                        name: record.name,
                        email: record.email,
                        reason:
                            "Duplicate email found in uploaded file."
                    });

                    return false;

                }

                return true;

            }
        );


    // ==================================================
    // DUPLICATES AGAINST DATABASE
    // ==================================================

    const emails =
        recordsWithoutFileDuplicates.map(
            (record) => record.email
        );


    let existingDoctors = [];


    if (emails.length > 0) {

        existingDoctors =
            await prisma.user.findMany({

                where: {

                    email: {
                        in: emails
                    }

                },

                select: {

                    id: true,
                    name: true,
                    email: true,
                    role: true,
                    status: true

                }

            });

    }


    const existingEmails =
        new Set(
            existingDoctors.map(
                (doctor) =>
                    doctor.email.toLowerCase()
            )
        );


    // ==================================================
    // FINAL VALID RECORDS
    // ==================================================

    const finalValidRecords =
        recordsWithoutFileDuplicates.filter(
            (record) => {

                if (
                    existingEmails.has(
                        record.email
                    )
                ) {

                    duplicateRecords.push({
                        name: record.name,
                        email: record.email,
                        reason:
                            "Email already exists in the database."
                    });

                    return false;

                }

                return true;

            }
        );


    return {

        validRecords:
            finalValidRecords,

        duplicateRecords,

        invalidRecords

    };

};


// ==================================================
// PARSE CSV FILE
// ==================================================

const parseDoctorCsv = (buffer) => {

    let records;


    try {

        records =
            parse(
                buffer.toString("utf-8"),
                {
                    columns: true,
                    skip_empty_lines: true,
                    trim: true,
                    bom: true
                }
            );

    } catch (error) {

        throw new Error(
            `Unable to parse CSV file: ${error.message}`
        );

    }


    return records;

};


// ==================================================
// PREVIEW DOCTOR IMPORT
// ==================================================

const previewDoctorImport = async (
    req,
    res
) => {

    try {

        // ==================================================
        // FILE CHECK
        // ==================================================

        if (!req.file) {

            return res.status(400).json({

                message:
                    "Please upload a CSV file."

            });

        }


        // ==================================================
        // PARSE CSV
        // ==================================================

        const records =
            parseDoctorCsv(
                req.file.buffer
            );


        // ==================================================
        // EMPTY FILE CHECK
        // ==================================================

        if (records.length === 0) {

            return res.status(400).json({

                message:
                    "The uploaded CSV file is empty."

            });

        }


        // ==================================================
        // VALIDATE
        // ==================================================

        const validation =
            await validateDoctorRecords(
                records
            );


        // ==================================================
        // RESPONSE
        // ==================================================

        return res.status(200).json({

            message:
                "Doctor import preview generated successfully.",

            totalRecords:
                records.length,

            validRecords:
                validation.validRecords,

            duplicateRecords:
                validation.duplicateRecords,

            invalidRecords:
                validation.invalidRecords,

            summary: {

                total:
                    records.length,

                valid:
                    validation.validRecords.length,

                duplicates:
                    validation.duplicateRecords.length,

                invalid:
                    validation.invalidRecords.length

            }

        });

    } catch (error) {

        console.error(
            "Doctor import preview error:",
            error
        );


        return res.status(500).json({

            message:
                error.message ||
                "Unable to preview doctor import."

        });

    }

};


// ==================================================
// COMMIT DOCTOR IMPORT
// ==================================================

const commitDoctorImport = async (
    req,
    res
) => {

    try {

        // ==================================================
        // FILE CHECK
        // ==================================================

        if (!req.file) {

            return res.status(400).json({

                message:
                    "Please upload a CSV file."

            });

        }


        // ==================================================
        // PARSE CSV AGAIN
        // ==================================================

        const records =
            parseDoctorCsv(
                req.file.buffer
            );


        // ==================================================
        // EMPTY FILE CHECK
        // ==================================================

        if (records.length === 0) {

            return res.status(400).json({

                message:
                    "The uploaded CSV file is empty."

            });

        }


        // ==================================================
        // VALIDATE AGAIN
        // ==================================================

        const validation =
            await validateDoctorRecords(
                records
            );


        // ==================================================
        // NO VALID RECORDS
        // ==================================================

        if (
            validation.validRecords.length === 0
        ) {

            return res.status(400).json({

                message:
                    "There are no valid doctor records to import.",

                totalRecords:
                    records.length,

                validRecords: [],

                duplicateRecords:
                    validation.duplicateRecords,

                invalidRecords:
                    validation.invalidRecords

            });

        }


        // ==================================================
        // GENERATE PASSWORD HASHES
        // ==================================================

        const recordsWithPasswords = [];


        /*
         * Each imported doctor receives a unique
         * randomly generated temporary password.
         *
         * The plaintext password is never returned
         * by the API.
         *
         * The doctor will eventually use an account
         * activation / password setup flow.
         */

        for (
            const record
            of validation.validRecords
        ) {

            const temporaryPassword =
                crypto.randomBytes(32).toString("hex");


            const hashedPassword =
                await bcrypt.hash(
                    temporaryPassword,
                    12
                );


            recordsWithPasswords.push({

                name:
                    record.name,

                email:
                    record.email,

                password:
                    hashedPassword,

                role:
                    "DOCTOR",

                status:
                    "PENDING",

                mustResetPassword:
                    true

            });

        }


        // ==================================================
        // BATCH INSERT
        // ==================================================

        const batchSize = 1000;

        let importedRecords = 0;


        for (
            let i = 0;
            i < recordsWithPasswords.length;
            i += batchSize
        ) {

            const batch =
                recordsWithPasswords.slice(
                    i,
                    i + batchSize
                );


            const result =
                await prisma.user.createMany({

                    data: batch,

                    skipDuplicates: true

                });


            importedRecords +=
                result.count;

        }


        // ==================================================
        // IMPORT HISTORY
        // ==================================================

        await prisma.importHistory.create({

            data: {

                fileName:
                    req.file.originalname,

                importType:
                    "DOCTORS",

                totalRecords:
                    records.length,

                successfulRecords:
                    importedRecords,

                duplicateRecords:
                    validation.duplicateRecords.length,

                failedRecords:
                    validation.invalidRecords.length,

                status:
                    "COMPLETED",

                createdBy:
                    req.user.id

            }

        });


        // ==================================================
        // GET IMPORTED DOCTORS
        // ==================================================

        const importedEmails =
            recordsWithPasswords.map(
                (record) =>
                    record.email
            );


        const importedDoctors =
            await prisma.user.findMany({

                where: {

                    email: {
                        in: importedEmails
                    },

                    role:
                        "DOCTOR"

                },

                select: {

                    id: true,
                    name: true,
                    email: true,
                    role: true,
                    status: true,
                    mustResetPassword: true,
                    createdAt: true

                },

                orderBy: {

                    id: "desc"

                }

            });


        // ==================================================
        // RESPONSE
        // ==================================================

        return res.status(201).json({

            message:
                "Doctor import completed successfully.",

            totalRecords:
                records.length,

            importedRecords,

            duplicateRecords:
                validation.duplicateRecords,

            invalidRecords:
                validation.invalidRecords,

            importedDoctors,

            summary: {

                total:
                    records.length,

                successful:
                    importedRecords,

                duplicates:
                    validation.duplicateRecords.length,

                failed:
                    validation.invalidRecords.length

            }

        });

    } catch (error) {

        console.error(
            "Doctor import commit error:",
            error
        );


        return res.status(500).json({

            message:
                error.message ||
                "Unable to import doctors."

        });

    }

};


// ==================================================
// EXPORTS
// ==================================================

module.exports = {

    previewDoctorImport,

    commitDoctorImport

};