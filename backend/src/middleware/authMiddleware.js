// =========================================================
// AUTHENTICATION MIDDLEWARE
// =========================================================
//
// This middleware:
//
// 1. Checks that a JWT was provided.
// 2. Verifies the JWT.
// 3. Finds the current user in the database.
// 4. Checks that the account is still active.
// 5. Attaches the current user information to req.user.
//
// This is important because a JWT can remain valid even
// after an administrator deactivates an account.
//
// =========================================================


// =========================================================
// IMPORT JSON WEB TOKEN
// =========================================================

const jwt = require("jsonwebtoken");


// =========================================================
// IMPORT PRISMA
// =========================================================

const prisma = require("../prisma");


// =========================================================
// AUTHENTICATION MIDDLEWARE
// =========================================================

const authMiddleware = async (req, res, next) => {

    try {

        // -------------------------------------------------
        // GET AUTHORIZATION HEADER
        // -------------------------------------------------

        const authHeader =
            req.headers.authorization;


        // -------------------------------------------------
        // CHECK AUTHORIZATION HEADER
        // -------------------------------------------------

        if (!authHeader) {

            return res.status(401).json({

                message:
                    "Authentication required"

            });

        }


        // -------------------------------------------------
        // GET TOKEN
        // -------------------------------------------------

        const token =
            authHeader.split(" ")[1];


        // -------------------------------------------------
        // CHECK TOKEN
        // -------------------------------------------------

        if (!token) {

            return res.status(401).json({

                message:
                    "Authentication token missing"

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
        // VERIFY JWT
        // -------------------------------------------------

        const decoded =
            jwt.verify(
                token,
                process.env.JWT_SECRET
            );


        // -------------------------------------------------
        // FIND CURRENT USER
        // -------------------------------------------------
        //
        // We do not rely only on the information stored
        // inside the JWT.
        //
        // The database contains the current account status
        // and current role.
        //
        // -------------------------------------------------

        const user =
            await prisma.user.findUnique({

                where: {

                    id: Number(decoded.id)

                },

                select: {

                    id: true,

                    name: true,

                    email: true,

                    role: true,

                    status: true

                }

            });


        // -------------------------------------------------
        // USER NO LONGER EXISTS
        // -------------------------------------------------

        if (!user) {

            return res.status(401).json({

                message:
                    "User account no longer exists"

            });

        }


        // -------------------------------------------------
        // BLOCK INACTIVE USERS
        // -------------------------------------------------
        //
        // This is the important security check.
        //
        // Even if the JWT has not expired, an account that
        // has been deactivated must no longer be allowed
        // to access protected resources.
        //
        // -------------------------------------------------

        if (user.status === "INACTIVE") {

            return res.status(403).json({

                message:
                    "Your account has been deactivated. Please contact an administrator."

            });

        }


        // -------------------------------------------------
        // CHECK ROLE
        // -------------------------------------------------
        //
        // The role stored in the database is the current
        // authoritative role.
        //
        // If the role was changed after the JWT was issued,
        // we do not continue using the old role from the JWT.
        //
        // -------------------------------------------------

        if (user.role !== decoded.role) {

            return res.status(403).json({

                message:
                    "Your account permissions have changed. Please log in again."

            });

        }


        // -------------------------------------------------
        // ATTACH CURRENT USER
        // -------------------------------------------------
        //
        // Use the database values rather than relying on
        // potentially stale JWT role information.
        //
        // -------------------------------------------------

        req.user = {

            id: user.id,

            role: user.role

        };


        // -------------------------------------------------
        // CONTINUE
        // -------------------------------------------------

        next();


    } catch (error) {

        console.error(
            "Authentication middleware error:",
            error
        );


        // -------------------------------------------------
        // JWT ERROR
        // -------------------------------------------------

        if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError"
        ) {

            return res.status(401).json({

                message:
                    "Invalid or expired token"

            });

        }


        // -------------------------------------------------
        // OTHER ERROR
        // -------------------------------------------------

        return res.status(500).json({

            message:
                "Authentication verification failed"

        });

    }

};


// =========================================================
// EXPORT
// =========================================================

module.exports = authMiddleware;