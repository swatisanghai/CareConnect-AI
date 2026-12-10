const crypto = require("crypto");

const { parse } = require("csv-parse/sync");

const bcrypt = require("bcryptjs");

const prisma = require("../prisma");



// ==================================================
// VALIDATE PATIENT CSV
// ==================================================

const validatePatientRecords = async (records) => {

    const requiredColumns = [

        "name",

        "email"

    ];



    const columns = Object.keys(

        records[0] || {}

    );



    const missingColumns =

        requiredColumns.filter(

            (column) =>

                !columns.includes(column)

        );



    if (missingColumns.length > 0) {

        return {

            error:

                `Missing required column(s): ${missingColumns.join(", ")}`

        };

    }



    // ==================================================
    // NORMALIZE EMAILS
    // ==================================================

    const normalizedEmails = records

        .map(

            (record) =>

                String(

                    record.email || ""

                )

                    .trim()

                    .toLowerCase()

        )

        .filter(Boolean);



    // ==================================================
    // CHECK DATABASE DUPLICATES
    // ==================================================

    const existingUsers =

        await prisma.user.findMany({

            where: {

                email: {

                    in: normalizedEmails

                }

            },

            select: {

                email: true

            }

        });



    const existingEmails =

        new Set(

            existingUsers.map(

                (user) =>

                    user.email.toLowerCase()

            )

        );



    // ==================================================
    // VALIDATION SETS
    // ==================================================

    const seenEmails =

        new Set();



    const validRecords = [];

    const duplicateRecords = [];

    const invalidRecords = [];



    // ==================================================
    // VALIDATE EACH RECORD
    // ==================================================

    records.forEach(

        (record, index) => {

            // CSV header is row 1

            const rowNumber =

                index + 2;



            const name =

                String(

                    record.name || ""

                ).trim();



            const email =

                String(

                    record.email || ""

                )

                    .trim()

                    .toLowerCase();



            // ==================================================
            // REQUIRED FIELDS
            // ==================================================

            if (!name || !email) {

                invalidRecords.push({

                    row:

                        rowNumber,

                    name,

                    email,

                    reason:

                        "Name and email are required."

                });

                return;

            }



            // ==================================================
            // EMAIL FORMAT
            // ==================================================

            const emailPattern =

                /^[^\s@]+@[^\s@]+\.[^\s@]+$/;



            if (!emailPattern.test(email)) {

                invalidRecords.push({

                    row:

                        rowNumber,

                    name,

                    email,

                    reason:

                        "Invalid email format."

                });

                return;

            }



            // ==================================================
            // DUPLICATE IN FILE
            // ==================================================

            if (seenEmails.has(email)) {

                duplicateRecords.push({

                    row:

                        rowNumber,

                    name,

                    email,

                    reason:

                        "Duplicate email in uploaded file."

                });

                return;

            }



            seenEmails.add(email);



            // ==================================================
            // DUPLICATE IN DATABASE
            // ==================================================

            if (existingEmails.has(email)) {

                duplicateRecords.push({

                    row:

                        rowNumber,

                    name,

                    email,

                    reason:

                        "Email already exists in the database."

                });

                return;

            }



            // ==================================================
            // VALID RECORD
            // ==================================================

            validRecords.push({

                row:

                    rowNumber,

                name,

                email

            });

        }

    );



    return {

        validRecords,

        duplicateRecords,

        invalidRecords

    };

};



// ==================================================
// PREVIEW PATIENT CSV IMPORT
// ==================================================

const previewPatientImport = async (

    req,

    res

) => {

    try {

        if (!req.file) {

            return res.status(400).json({

                message:

                    "Please upload a CSV file."

            });

        }



        const records =

            parse(

                req.file.buffer.toString(

                    "utf-8"

                ),

                {

                    columns: true,

                    skip_empty_lines: true,

                    trim: true,

                    bom: true

                }

            );



        if (records.length === 0) {

            return res.status(400).json({

                message:

                    "The CSV file is empty."

            });

        }



        const validation =

            await validatePatientRecords(

                records

            );



        if (validation.error) {

            return res.status(400).json({

                message:

                    validation.error

            });

        }



        return res.status(200).json({

            message:

                "Patient CSV preview generated successfully.",



            summary: {

                totalRecords:

                    records.length,

                validRecords:

                    validation.validRecords.length,

                duplicateRecords:

                    validation.duplicateRecords.length,

                invalidRecords:

                    validation.invalidRecords.length

            },



            validRecords:

                validation.validRecords,



            duplicateRecords:

                validation.duplicateRecords,



            invalidRecords:

                validation.invalidRecords

        });

    } catch (error) {

        console.error(

            "Patient CSV preview error:",

            error

        );



        return res.status(500).json({

            message:

                "Unable to preview patient import.",

            error:

                error.message

        });

    }

};



// ==================================================
// COMMIT PATIENT CSV IMPORT
// ==================================================

const commitPatientImport = async (

    req,

    res

) => {

    try {

        // ==================================================
        // CHECK FILE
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

            parse(

                req.file.buffer.toString(

                    "utf-8"

                ),

                {

                    columns: true,

                    skip_empty_lines: true,

                    trim: true,

                    bom: true

                }

            );



        if (records.length === 0) {

            return res.status(400).json({

                message:

                    "The CSV file is empty."

            });

        }



        // ==================================================
        // RE-VALIDATE ON SERVER
        // ==================================================

        const validation =

            await validatePatientRecords(

                records

            );



        if (validation.error) {

            return res.status(400).json({

                message:

                    validation.error

            });

        }



        const validRecords =

            validation.validRecords;



        if (validRecords.length === 0) {

            return res.status(400).json({

                message:

                    "There are no valid patient records to import.",

                summary: {

                    totalRecords:

                        records.length,

                    importedRecords:

                        0,

                    duplicateRecords:

                        validation.duplicateRecords.length,

                    invalidRecords:

                        validation.invalidRecords.length

                }

            });

        }



        // ==================================================
        // GENERATE PASSWORD HASHES
        // ==================================================

        const recordsToCreate = [];



        for (

            const record of validRecords

        ) {

            // Generate a random temporary secret.

            // The actual value is NEVER returned.

            const temporaryPassword =

                crypto.randomBytes(32)

                    .toString("hex");



            const hashedPassword =

                await bcrypt.hash(

                    temporaryPassword,

                    12

                );



            recordsToCreate.push({

                name:

                    record.name,

                email:

                    record.email,

                password:

                    hashedPassword,

                role:

                    "PATIENT",

                status:

                    "PENDING_ACTIVATION",

                mustResetPassword:

                    true

            });

        }



        // ==================================================
        // BATCH INSERT PATIENTS
        // ==================================================

        const batchSize = 1000;

        let importedRecords = 0;



        for (

            let i = 0;

            i < recordsToCreate.length;

            i += batchSize

        ) {

            const batch =

                recordsToCreate.slice(

                    i,

                    i + batchSize

                );



            const result =

                await prisma.user.createMany({

                    data:

                        batch,

                    skipDuplicates:

                        true

                });



            importedRecords +=

                result.count;

        }



        // ==================================================
        // FIND IMPORTED PATIENTS
        // ==================================================

        const importedEmails =

            recordsToCreate.map(

                (record) =>

                    record.email

            );



        const importedUsers =

            await prisma.user.findMany({

                where: {

                    email: {

                        in:

                            importedEmails

                    }

                },

                select: {

                    id: true,

                    name: true,

                    email: true

                }

            });



        // ==================================================
        // GENERATE ACTIVATION TOKENS
        // ==================================================

        const activationLinks = [];



        for (

            const user of importedUsers

        ) {

            // ==================================================
            // GENERATE RANDOM TOKEN
            // ==================================================

            const rawToken =

                crypto.randomBytes(32)

                    .toString("hex");



            // ==================================================
            // HASH TOKEN
            // ==================================================

            const tokenHash =

                crypto

                    .createHash("sha256")

                    .update(rawToken)

                    .digest("hex");



            // ==================================================
            // TOKEN EXPIRATION
            // ==================================================

            const expiresAt =

                new Date(

                    Date.now() +

                    24 * 60 * 60 * 1000

                );



            // ==================================================
            // STORE TOKEN HASH
            // ==================================================

            await prisma.patientActivationToken.create({

                data: {

                    tokenHash,

                    userId:

                        user.id,

                    expiresAt,

                    used:

                        false

                }

            });



            // ==================================================
            // CREATE LOCAL ACTIVATION LINK
            // ==================================================

            const frontendUrl =

                process.env.FRONTEND_URL ||

                "http://localhost:5173";



            const activationLink =

                `${frontendUrl}/activate-account?token=${rawToken}`;



            activationLinks.push({

                name:

                    user.name,

                email:

                    user.email,

                activationLink

            });

        }



        // ==================================================
        // SAVE IMPORT HISTORY
        // ==================================================

        await prisma.importHistory.create({

            data: {

                fileName:

                    req.file.originalname,

                importType:

                    "PATIENTS",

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
        // RESPONSE
        // ==================================================

        return res.status(201).json({

            message:

                "Patient CSV import completed successfully.",



            summary: {

                totalRecords:

                    records.length,

                importedRecords,

                duplicateRecords:

                    validation.duplicateRecords.length,

                invalidRecords:

                    validation.invalidRecords.length

            },



            // ==================================================
            // DEVELOPMENT ONLY
            // ==================================================

            // These links are returned temporarily so we can

            // test the activation flow locally.

            //

            // Later, these will be sent by email instead.

            // ==================================================

            activationLinks

        });

    } catch (error) {

        console.error(

            "Patient CSV commit error:",

            error

        );



        return res.status(500).json({

            message:

                "Unable to import patient records.",

            error:

                error.message

        });

    }

};



// ==================================================
// EXPORTS
// ==================================================

module.exports = {

    previewPatientImport,

    commitPatientImport

};

