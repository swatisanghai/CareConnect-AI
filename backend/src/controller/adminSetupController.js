// =========================================================
// ADMIN SETUP CONTROLLER
// =========================================================
//
// This controller creates the FIRST administrator account.
//
// IMPORTANT:
//
// This is a one-time setup process.
//
// The system will only allow this endpoint to create an
// administrator if no ADMIN account currently exists.
//
// Once an ADMIN exists, this endpoint can no longer be used.
//
// =========================================================


// =========================================================
// IMPORT DEPENDENCIES
// =========================================================

const bcrypt = require("bcryptjs");

const prisma = require("../prisma");


// =========================================================
// CREATE FIRST ADMIN
// =========================================================
//
// POST /api/admin/setup
//
// This endpoint is intended only for initial system setup.
//
// =========================================================

const createFirstAdmin = async (req, res) => {

    try {

        // -------------------------------------------------
        // CHECK WHETHER AN ADMIN ALREADY EXISTS
        // -------------------------------------------------

        const existingAdmin =
            await prisma.user.findFirst({

                where: {
                    role: "ADMIN"
                }

            });


        // -------------------------------------------------
        // BLOCK SETUP IF ADMIN ALREADY EXISTS
        // -------------------------------------------------

        if (existingAdmin) {

            return res.status(403).json({

                message:
                    "Initial administrator setup has already been completed."

            });

        }


        // -------------------------------------------------
        // GET ADMIN INFORMATION
        // -------------------------------------------------

        const {
            name,
            email,
            password
        } = req.body;


        // -------------------------------------------------
        // VALIDATE REQUIRED FIELDS
        // -------------------------------------------------

        if (!name || !email || !password) {

            return res.status(400).json({

                message:
                    "Name, email and password are required."

            });

        }


        // -------------------------------------------------
        // CHECK PASSWORD LENGTH
        // -------------------------------------------------

        if (password.length < 8) {

            return res.status(400).json({

                message:
                    "Password must be at least 8 characters long."

            });

        }


        // -------------------------------------------------
        // CHECK WHETHER EMAIL IS ALREADY REGISTERED
        // -------------------------------------------------

        const existingUser =
            await prisma.user.findUnique({

                where: {
                    email: email
                }

            });


        if (existingUser) {

            return res.status(409).json({

                message:
                    "A user with this email already exists."

            });

        }


        // -------------------------------------------------
        // HASH PASSWORD
        // -------------------------------------------------

        const hashedPassword =
            await bcrypt.hash(
                password,
                10
            );


        // -------------------------------------------------
        // CREATE ADMIN
        // -------------------------------------------------

        const admin =
            await prisma.user.create({

                data: {

                    name: name,

                    email: email,

                    password: hashedPassword,

                    role: "ADMIN",

                    status: "ACTIVE"

                }

            });


        // -------------------------------------------------
        // REMOVE PASSWORD FROM RESPONSE
        // -------------------------------------------------

        const {
            password: _,
            ...adminWithoutPassword
        } = admin;


        // -------------------------------------------------
        // SEND RESPONSE
        // -------------------------------------------------

        return res.status(201).json({

            message:
                "Administrator account created successfully.",

            user:
                adminWithoutPassword

        });

    } catch (error) {

        console.error(
            "Admin setup error:",
            error
        );

        return res.status(500).json({

            message:
                "Something went wrong while creating the administrator account."

        });

    }

};


// =========================================================
// EXPORT
// =========================================================

module.exports = {

    createFirstAdmin

};