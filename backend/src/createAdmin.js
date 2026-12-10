// =========================================================
// CREATE ADMIN ACCOUNT
// =========================================================
//
// This script creates the first administrator account.
//
// IMPORTANT:
//
// Admin accounts are NOT created through public
// registration.
//
// This script should be run manually by the developer
// or system administrator.
//
// =========================================================


// =========================================================
// IMPORT DEPENDENCIES
// =========================================================
require("dotenv").config({ path: "../.env" });
const bcrypt = require("bcryptjs");

const prisma = require("./prisma");


// =========================================================
// CREATE ADMIN
// =========================================================

const createAdmin = async () => {

    try {

        // -------------------------------------------------
        // GET ADMIN INFORMATION FROM ENVIRONMENT VARIABLES
        // -------------------------------------------------

        const name = process.env.ADMIN_NAME;

        const email = process.env.ADMIN_EMAIL;

        const password = process.env.ADMIN_PASSWORD;


        // -------------------------------------------------
        // VALIDATE ENVIRONMENT VARIABLES
        // -------------------------------------------------

        if (!name || !email || !password) {

            console.error(
                "ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD must be provided."
            );

            process.exit(1);

        }


        // -------------------------------------------------
        // CHECK WHETHER EMAIL ALREADY EXISTS
        // -------------------------------------------------

        const existingUser =
            await prisma.user.findUnique({

                where: {
                    email: email
                }

            });


        if (existingUser) {

            console.error(
                "A user with this email already exists."
            );

            process.exit(1);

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
        // CREATE ADMIN USER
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
        // DISPLAY RESULT
        // -------------------------------------------------

        console.log(
            "Admin account created successfully."
        );

        console.log(
            adminWithoutPassword
        );


    } catch (error) {

        console.error(
            "Error creating admin account:",
            error
        );

    } finally {

        // -------------------------------------------------
        // CLOSE PRISMA CONNECTION
        // -------------------------------------------------

        await prisma.$disconnect();

    }

};


// =========================================================
// RUN SCRIPT
// =========================================================

createAdmin();