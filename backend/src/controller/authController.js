// =========================================================
// AUTHENTICATION CONTROLLER
// =========================================================

// Import bcryptjs.
// Used to hash passwords and compare passwords.
const bcrypt = require("bcryptjs");

// Import jsonwebtoken.
// Used to create authentication tokens.
const jwt = require("jsonwebtoken");

// Import crypto.
// Used to securely hash patient activation tokens.
const crypto = require("crypto");

// Import the shared Prisma Client.
const prisma = require("../prisma");


// =========================================================
// REGISTER USER
// =========================================================
//
// POST /api/auth/register
//
// Creates a new patient account.
//
// Public registration always creates a PATIENT account.
// The role is controlled by the backend.
//
// =========================================================

const register = async (req, res) => {

    try {

        // -------------------------------------------------
        // GET DATA FROM REQUEST
        // -------------------------------------------------

        const {
            name,
            email,
            password
        } = req.body;


        // -------------------------------------------------
        // VALIDATION
        // -------------------------------------------------

        if (!name || !email || !password) {

            return res.status(400).json({
                message: "All fields are required"
            });

        }


        // -------------------------------------------------
        // CHECK EXISTING USER
        // -------------------------------------------------

        const existingUser = await prisma.user.findUnique({

            where: {
                email: email
            }

        });


        if (existingUser) {

            return res.status(409).json({
                message: "Email is already registered"
            });

        }


        // -------------------------------------------------
        // HASH PASSWORD
        // -------------------------------------------------

        const hashedPassword = await bcrypt.hash(
            password,
            10
        );


        // -------------------------------------------------
        // CREATE PATIENT
        // -------------------------------------------------
        //
        // Public registration always creates a PATIENT.
        //
        // The role is NOT taken from the request.
        //
        // -------------------------------------------------

        const user = await prisma.user.create({

            data: {

                name: name,

                email: email,

                password: hashedPassword,

                role: "PATIENT"

            }

        });


        // -------------------------------------------------
        // REMOVE PASSWORD
        // -------------------------------------------------

        const {
            password: _,
            ...userWithoutPassword
        } = user;


        // -------------------------------------------------
        // RESPONSE
        // -------------------------------------------------

        return res.status(201).json({

            message: "User registered successfully",

            user: userWithoutPassword

        });


    } catch (error) {

        console.error(
            "Registration error:",
            error
        );

        return res.status(500).json({

            message:
                "Something went wrong while registering"

        });

    }

};


// =========================================================
// DOCTOR REGISTER
// =========================================================
//
// POST /api/auth/doctor-register
//
// Creates a doctor application.
//
// IMPORTANT:
// The role and status are controlled by the backend.
//
// A doctor application is created as:
//
// role   = DOCTOR
// status = PENDING
//
// The doctor cannot access approved doctor functionality
// until an administrator approves the account.
//
// =========================================================

const doctorRegister = async (req, res) => {

    try {

        // -------------------------------------------------
        // GET DATA FROM REQUEST
        // -------------------------------------------------

        const {
            name,
            email,
            password
        } = req.body;


        // -------------------------------------------------
        // VALIDATION
        // -------------------------------------------------

        if (!name || !email || !password) {

            return res.status(400).json({

                message:
                    "All fields are required"

            });

        }


        // -------------------------------------------------
        // CHECK EXISTING USER
        // -------------------------------------------------

        const existingUser = await prisma.user.findUnique({

            where: {
                email: email
            }

        });


        if (existingUser) {

            return res.status(409).json({

                message:
                    "Email is already registered"

            });

        }


        // -------------------------------------------------
        // HASH PASSWORD
        // -------------------------------------------------

        const hashedPassword = await bcrypt.hash(
            password,
            10
        );


        // -------------------------------------------------
        // CREATE DOCTOR APPLICATION
        // -------------------------------------------------
        //
        // IMPORTANT:
        //
        // We do NOT take role or status from req.body.
        //
        // The backend decides:
        //
        // role   = DOCTOR
        // status = PENDING
        //
        // -------------------------------------------------

        const doctor = await prisma.user.create({

            data: {

                name: name,

                email: email,

                password: hashedPassword,

                role: "DOCTOR",

                status: "PENDING"

            }

        });


        // -------------------------------------------------
        // REMOVE PASSWORD
        // -------------------------------------------------

        const {
            password: _,
            ...doctorWithoutPassword
        } = doctor;


        // -------------------------------------------------
        // RESPONSE
        // -------------------------------------------------

        return res.status(201).json({

            message:
                "Doctor registration submitted successfully. Your application is pending approval.",

            user: doctorWithoutPassword

        });


    } catch (error) {

        console.error(
            "Doctor registration error:",
            error
        );

        return res.status(500).json({

            message:
                "Something went wrong while submitting the doctor registration"

        });

    }

};


// =========================================================
// LOGIN USER
// =========================================================
//
// POST /api/auth/login
//
// Authenticates the user and returns a JWT.
//
// =========================================================

const login = async (req, res) => {

    try {

        // -------------------------------------------------
        // GET LOGIN DATA
        // -------------------------------------------------

        const {
            email,
            password
        } = req.body;


        // -------------------------------------------------
        // VALIDATION
        // -------------------------------------------------

        if (!email || !password) {

            return res.status(400).json({

                message:
                    "Email and password are required"

            });

        }


        // -------------------------------------------------
        // FIND USER
        // -------------------------------------------------

        const user = await prisma.user.findUnique({

            where: {
                email: email
            }

        });


        // -------------------------------------------------
        // USER NOT FOUND
        // -------------------------------------------------

        if (!user) {

            return res.status(401).json({

                message:
                    "Invalid email or password"

            });

        }


        // -------------------------------------------------
        // BLOCK INACTIVE USERS
        // -------------------------------------------------
        //
        // Administrators can deactivate user accounts.
        //
        // An INACTIVE account must not be allowed to
        // authenticate and receive a new JWT.
        //
        // This applies to:
        //
        // PATIENT
        // DOCTOR
        // ADMIN
        //
        // -------------------------------------------------

        if (user.status === "INACTIVE") {

            return res.status(403).json({

                message:
                    "Your account has been deactivated. Please contact an administrator."

            });

        }


        // -------------------------------------------------
        // CHECK PASSWORD
        // -------------------------------------------------

        const passwordMatch =
            await bcrypt.compare(
                password,
                user.password
            );


        if (!passwordMatch) {

            return res.status(401).json({

                message:
                    "Invalid email or password"

            });

        }


        // -------------------------------------------------
        // CHECK ACCOUNT STATUS
        // -------------------------------------------------
        //
        // Doctor accounts must be approved before login.
        //
        // PATIENT accounts are normally ACTIVE.
        //
        // -------------------------------------------------

        if (
            user.role === "DOCTOR" &&
            user.status !== "ACTIVE"
        ) {

            if (user.status === "PENDING") {

                return res.status(403).json({

                    message:
                        "Your doctor account is pending approval."

                });

            }


            if (user.status === "REJECTED") {

                return res.status(403).json({

                    message:
                        "Your doctor registration has not been approved."

                });

            }


            return res.status(403).json({

                message:
                    "Your account is not active."

            });

        }


        // -------------------------------------------------
        // CHECK JWT SECRET
        // -------------------------------------------------

        if (!process.env.JWT_SECRET) {

            console.error(
                "JWT_SECRET is missing from .env"
            );

            return res.status(500).json({

                message:
                    "Server authentication configuration error"

            });

        }


        // -------------------------------------------------
        // CREATE JWT
        // -------------------------------------------------

        const token = jwt.sign(

            {
                id: user.id,
                role: user.role
            },

            process.env.JWT_SECRET,

            {
                expiresIn: "1d"
            }

        );


        // -------------------------------------------------
        // REMOVE PASSWORD
        // -------------------------------------------------

        const {
            password: _,
            ...userWithoutPassword
        } = user;


        // -------------------------------------------------
        // RESPONSE
        // -------------------------------------------------

        return res.status(200).json({

            message: "Login successful",

            token: token,

            user: userWithoutPassword

        });


    } catch (error) {

        console.error(
            "Login error:",
            error
        );

        return res.status(500).json({

            message:
                "Something went wrong while logging in"

        });

    }

};


// =========================================================
// GET CURRENT USER PROFILE
// =========================================================
//
// GET /api/auth/profile
//
// Protected route.
//
// authMiddleware must run before this function.
//
// =========================================================

const getProfile = async (req, res) => {

    try {

        // -------------------------------------------------
        // CHECK AUTHENTICATED USER
        // -------------------------------------------------

        if (!req.user || !req.user.id) {

            return res.status(401).json({

                message:
                    "Authentication required"

            });

        }


        // -------------------------------------------------
        // FIND USER
        // -------------------------------------------------

        const user = await prisma.user.findUnique({

            where: {

                id: Number(req.user.id)

            }

        });


        // -------------------------------------------------
        // USER NOT FOUND
        // -------------------------------------------------

        if (!user) {

            return res.status(404).json({

                message:
                    "User not found"

            });

        }


        // -------------------------------------------------
        // REMOVE PASSWORD
        // -------------------------------------------------

        const {
            password: _,
            ...userWithoutPassword
        } = user;


        // -------------------------------------------------
        // RESPONSE
        // -------------------------------------------------

        return res.status(200).json({

            user: userWithoutPassword

        });


    } catch (error) {

        console.error(
            "Profile error:",
            error
        );

        return res.status(500).json({

            message:
                "Something went wrong"

        });

    }

};


// =========================================================
// ACTIVATE PATIENT ACCOUNT
// =========================================================
//
// POST /api/auth/activate-account
//
// Activates a patient account created through bulk import.
//
// The patient receives a temporary activation token.
// The token is hashed before being compared with the
// database value.
//
// A successful activation:
//
// - Sets a new password
// - Changes status to ACTIVE
// - Sets mustResetPassword to false
// - Marks the activation token as used
//
// =========================================================

const activateAccount = async (req, res) => {

    try {

        // -------------------------------------------------
        // GET DATA FROM REQUEST
        // -------------------------------------------------

        const {
            token,
            password
        } = req.body;


        // -------------------------------------------------
        // VALIDATION
        // -------------------------------------------------

        if (!token || !password) {

            return res.status(400).json({

                message:
                    "Activation token and password are required"

            });

        }


        // -------------------------------------------------
        // PASSWORD VALIDATION
        // -------------------------------------------------

        if (password.length < 8) {

            return res.status(400).json({

                message:
                    "Password must be at least 8 characters long"

            });

        }


        // -------------------------------------------------
        // HASH ACTIVATION TOKEN
        // -------------------------------------------------
        //
        // The raw token is never stored in the database.
        //
        // We hash the token received from the activation
        // link and compare it with tokenHash.
        //
        // -------------------------------------------------

        const tokenHash =
            crypto
                .createHash("sha256")
                .update(token)
                .digest("hex");


        // -------------------------------------------------
        // FIND ACTIVATION TOKEN
        // -------------------------------------------------

        const activationToken =
            await prisma.patientActivationToken.findUnique({

                where: {

                    tokenHash: tokenHash

                },

                include: {

                    user: true

                }

            });


        // -------------------------------------------------
        // TOKEN NOT FOUND
        // -------------------------------------------------

        if (!activationToken) {

            return res.status(400).json({

                message:
                    "Invalid or expired activation link"

            });

        }


        // -------------------------------------------------
        // CHECK TOKEN USED
        // -------------------------------------------------

        if (activationToken.used) {

            return res.status(400).json({

                message:
                    "This activation link has already been used"

            });

        }


        // -------------------------------------------------
        // CHECK TOKEN EXPIRATION
        // -------------------------------------------------

        if (
            activationToken.expiresAt <=
            new Date()
        ) {

            return res.status(400).json({

                message:
                    "This activation link has expired"

            });

        }


        // -------------------------------------------------
        // CHECK USER STATUS
        // -------------------------------------------------

        if (
            activationToken.user.status !==
            "PENDING_ACTIVATION"
        ) {

            return res.status(400).json({

                message:
                    "This account is not awaiting activation"

            });

        }


        // -------------------------------------------------
        // HASH NEW PASSWORD
        // -------------------------------------------------

        const hashedPassword =
            await bcrypt.hash(
                password,
                10
            );


        // -------------------------------------------------
        // ACTIVATE ACCOUNT
        // -------------------------------------------------
        //
        // Use a transaction so the account update and
        // token update succeed or fail together.
        //
        // -------------------------------------------------

        await prisma.$transaction([

            prisma.user.update({

                where: {

                    id: activationToken.userId

                },

                data: {

                    password: hashedPassword,

                    status: "ACTIVE",

                    mustResetPassword: false

                }

            }),


            prisma.patientActivationToken.update({

                where: {

                    id: activationToken.id

                },

                data: {

                    used: true

                }

            })

        ]);


        // -------------------------------------------------
        // RESPONSE
        // -------------------------------------------------

        return res.status(200).json({

            message:
                "Account activated successfully. You can now log in."

        });


    } catch (error) {

        console.error(
            "Account activation error:",
            error
        );

        return res.status(500).json({

            message:
                "Something went wrong while activating the account"

        });

    }

};


// =========================================================
// EXPORT
// =========================================================

module.exports = {

    register,

    doctorRegister,

    login,

    getProfile,

    activateAccount

};
