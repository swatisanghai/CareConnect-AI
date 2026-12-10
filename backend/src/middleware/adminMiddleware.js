// =========================================================
// ADMIN AUTHORIZATION MIDDLEWARE
// =========================================================

// This middleware checks whether the authenticated user
// has the ADMIN role.
//
// IMPORTANT:
//
// authMiddleware must run BEFORE this middleware.
//
// authMiddleware verifies the JWT.
//
// adminMiddleware then checks the user's role.
//
// =========================================================


// =========================================================
// ADMIN MIDDLEWARE
// =========================================================

const adminMiddleware = (req, res, next) => {

    // -----------------------------------------------------
    // CHECK AUTHENTICATED USER
    // -----------------------------------------------------

    // authMiddleware should already have attached
    // the authenticated user's information to req.user.

    if (!req.user) {

        return res.status(401).json({

            message:
                "Authentication required"

        });

    }


    // -----------------------------------------------------
    // CHECK ADMIN ROLE
    // -----------------------------------------------------

    if (req.user.role !== "ADMIN") {

        return res.status(403).json({

            message:
                "Administrator access required"

        });

    }


    // -----------------------------------------------------
    // CONTINUE REQUEST
    // -----------------------------------------------------

    // The authenticated user is an administrator.

    next();

};


// =========================================================
// EXPORT
// =========================================================

module.exports = adminMiddleware;