const prisma = require("../prisma");

// =========================================================
// GET ALL DOCTORS
// =========================================================

const getDoctors = async (req, res) => {

    try {

        const doctors = await prisma.user.findMany({

            where: {

                role: "DOCTOR",

                status: "ACTIVE"

            },

            select: {

                id: true,

                name: true,

                email: true,

                role: true

            }

        });


        res.json({

            doctors

        });


    } catch (error) {

        console.error("Error fetching doctors:", error);

        res.status(500).json({

            message: "Unable to fetch doctors"

        });

    }

};



// =========================================================
// UPDATE MY PROFILE
// =========================================================

const updateProfile = async (req, res) => {

    try {

        const userId = req.user.id;

        const { name, email } = req.body;


        // -----------------------------------------
        // Validate input
        // -----------------------------------------

        if (!name || !name.trim()) {

            return res.status(400).json({

                message: "Name is required."

            });

        }


        if (!email || !email.trim()) {

            return res.status(400).json({

                message: "Email is required."

            });

        }


        const trimmedName = name.trim();

        const trimmedEmail = email.trim().toLowerCase();


        // -----------------------------------------
        // Basic email validation
        // -----------------------------------------

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(trimmedEmail)) {

            return res.status(400).json({

                message: "Please provide a valid email address."

            });

        }


        // -----------------------------------------
        // Check whether email is already used
        // -----------------------------------------

        const existingUser = await prisma.user.findFirst({

            where: {

                email: trimmedEmail,

                NOT: {

                    id: userId

                }

            }

        });


        if (existingUser) {

            return res.status(409).json({

                message: "This email address is already in use."

            });

        }


        // -----------------------------------------
        // Update logged-in user's profile
        // -----------------------------------------

        const updatedUser = await prisma.user.update({

            where: {

                id: userId

            },

            data: {

                name: trimmedName,

                email: trimmedEmail

            },

            select: {

                id: true,

                name: true,

                email: true,

                role: true

            }

        });


        res.status(200).json({

            message: "Profile updated successfully.",

            user: updatedUser

        });


    } catch (error) {

        console.error("Error updating profile:", error);


        // Prisma unique constraint

        if (error.code === "P2002") {

            return res.status(409).json({

                message: "This email address is already in use."

            });

        }


        res.status(500).json({

            message: "Unable to update profile."

        });

    }

};



// =========================================================
// EXPORTS
// =========================================================

module.exports = {

    getDoctors,

    updateProfile

};