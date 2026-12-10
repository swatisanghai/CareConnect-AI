// // ==================================================
// // MEDICAL RECORD CONTROLLER
// // ==================================================

// const prisma = require("../prisma");

// require("dotenv").config();


// // ==================================================
// // CREATE MEDICAL RECORD
// // ==================================================
// //
// // POST /api/medical-records
// //
// // Only a DOCTOR can create a medical record.
// //
// // The doctor must be assigned to the appointment.
// // ==================================================

// const createMedicalRecord = async (req, res) => {

//     try {

//         const {
//             patientId,
//             appointmentId,
//             diagnosis,
//             symptoms,
//             treatment,
//             medications,
//             notes
//         } = req.body;


//         // --------------------------------------------------
//         // ONLY DOCTORS CAN CREATE MEDICAL RECORDS
//         // --------------------------------------------------

//         if (req.user.role !== "DOCTOR") {

//             return res.status(403).json({

//                 message:
//                     "Only doctors can create medical records."

//             });

//         }


//         // --------------------------------------------------
//         // VALIDATE PATIENT
//         // --------------------------------------------------

//         if (!patientId) {

//             return res.status(400).json({

//                 message:
//                     "Patient ID is required."

//             });

//         }


//         // --------------------------------------------------
//         // VALIDATE PATIENT ID
//         // --------------------------------------------------

//         const selectedPatientId =
//             Number(patientId);


//         if (
//             !Number.isInteger(selectedPatientId) ||
//             selectedPatientId <= 0
//         ) {

//             return res.status(400).json({

//                 message:
//                     "Invalid patient ID."

//             });

//         }


//         // --------------------------------------------------
//         // CHECK PATIENT EXISTS
//         // --------------------------------------------------

//         const patient = await prisma.user.findUnique({

//             where: {

//                 id: selectedPatientId

//             }

//         });


//         if (!patient || patient.role !== "PATIENT") {

//             return res.status(400).json({

//                 message:
//                     "Selected user is not a valid patient."

//             });

//         }


//         // --------------------------------------------------
//         // CHECK APPOINTMENT
//         // --------------------------------------------------

//         let appointment = null;


//         if (appointmentId) {

//             const selectedAppointmentId =
//                 Number(appointmentId);


//             // --------------------------------------------------
//             // VALIDATE APPOINTMENT ID
//             // --------------------------------------------------

//             if (
//                 !Number.isInteger(selectedAppointmentId) ||
//                 selectedAppointmentId <= 0
//             ) {

//                 return res.status(400).json({

//                     message:
//                         "Invalid appointment ID."

//                 });

//             }


//             appointment =
//                 await prisma.appointment.findUnique({

//                     where: {

//                         id: selectedAppointmentId

//                     }

//                 });


//             // --------------------------------------------------
//             // APPOINTMENT NOT FOUND
//             // --------------------------------------------------

//             if (!appointment) {

//                 return res.status(404).json({

//                     message:
//                         "Appointment not found."

//                 });

//             }


//             // --------------------------------------------------
//             // VERIFY DOCTOR
//             // --------------------------------------------------

//             if (
//                 appointment.doctorId !==
//                 req.user.id
//             ) {

//                 return res.status(403).json({

//                     message:
//                         "You are not authorized to create a medical record for this appointment."

//                 });

//             }


//             // --------------------------------------------------
//             // VERIFY PATIENT
//             // --------------------------------------------------

//             if (
//                 appointment.patientId !==
//                 selectedPatientId
//             ) {

//                 return res.status(400).json({

//                     message:
//                         "The selected patient does not belong to this appointment."

//                 });

//             }


//             // --------------------------------------------------
//             // MEDICAL RECORDS ONLY FOR COMPLETED
//             // APPOINTMENTS
//             // --------------------------------------------------

//             if (
//                 appointment.status !==
//                 "COMPLETED"
//             ) {

//                 return res.status(400).json({

//                     message:
//                         "A medical record can only be created for a completed appointment."

//                 });

//             }

//         }


//         // --------------------------------------------------
//         // CREATE MEDICAL RECORD
//         // --------------------------------------------------

//         const medicalRecord =
//             await prisma.medicalRecord.create({

//                 data: {

//                     // --------------------------------------
//                     // PATIENT COMES FROM VALIDATED ID
//                     // --------------------------------------

//                     patientId:
//                         selectedPatientId,

//                     // --------------------------------------
//                     // DOCTOR COMES FROM AUTHENTICATED USER
//                     // --------------------------------------

//                     doctorId:
//                         req.user.id,

//                     // --------------------------------------
//                     // APPOINTMENT
//                     // --------------------------------------

//                     appointmentId:
//                         appointmentId
//                             ? Number(appointmentId)
//                             : null,

//                     diagnosis:
//                         diagnosis
//                             ? diagnosis.trim()
//                             : null,

//                     symptoms:
//                         symptoms
//                             ? symptoms.trim()
//                             : null,

//                     treatment:
//                         treatment
//                             ? treatment.trim()
//                             : null,

//                     medications:
//                         medications
//                             ? medications.trim()
//                             : null,

//                     notes:
//                         notes
//                             ? notes.trim()
//                             : null

//                 },

//                 include: {

//                     patient: {

//                         select: {

//                             id: true,
//                             name: true,
//                             email: true

//                         }

//                     },

//                     doctor: {

//                         select: {

//                             id: true,
//                             name: true,
//                             email: true

//                         }

//                     },

//                     appointment: true

//                 }

//             });


//         // --------------------------------------------------
//         // RESPONSE
//         // --------------------------------------------------

//         return res.status(201).json({

//             message:
//                 "Medical record created successfully.",

//             medicalRecord

//         });


//     } catch (error) {

//         console.error(
//             "Create medical record error:",
//             error
//         );


//         // --------------------------------------------------
//         // HANDLE DUPLICATE APPOINTMENT RECORD
//         // --------------------------------------------------

//         if (error.code === "P2002") {

//             return res.status(409).json({

//                 message:
//                     "A medical record already exists for this appointment."

//             });

//         }


//         return res.status(500).json({

//             message:
//                 "Failed to create medical record."

//         });

//     }

// };


// // ==================================================
// // GET MY MEDICAL RECORDS
// // ==================================================
// //
// // GET /api/medical-records
// //
// // PATIENT:
// // Returns their own medical records.
// //
// // DOCTOR:
// // Returns medical records created by that doctor.
// // ==================================================

// const getMyMedicalRecords = async (req, res) => {

//     try {

//         let whereCondition;


//         // --------------------------------------------------
//         // PATIENT
//         // --------------------------------------------------

//         if (req.user.role === "PATIENT") {

//             whereCondition = {

//                 patientId: req.user.id

//             };

//         }


//         // --------------------------------------------------
//         // DOCTOR
//         // --------------------------------------------------

//         else if (req.user.role === "DOCTOR") {

//             whereCondition = {

//                 doctorId: req.user.id

//             };

//         }


//         // --------------------------------------------------
//         // OTHER ROLES
//         // --------------------------------------------------

//         else {

//             return res.status(403).json({

//                 message:
//                     "You are not authorized to view medical records."

//             });

//         }


//         // --------------------------------------------------
//         // GET MEDICAL RECORDS
//         // --------------------------------------------------

//         const medicalRecords =
//             await prisma.medicalRecord.findMany({

//                 where: whereCondition,

//                 orderBy: {

//                     createdAt: "desc"

//                 },

//                 include: {

//                     patient: {

//                         select: {

//                             id: true,
//                             name: true,
//                             email: true

//                         }

//                     },

//                     doctor: {

//                         select: {

//                             id: true,
//                             name: true,
//                             email: true

//                         }

//                     },

//                     appointment: {

//                         select: {

//                             id: true,
//                             appointmentDate: true,
//                             reason: true,
//                             status: true

//                         }

//                     }

//                 }

//             });


//         // --------------------------------------------------
//         // RESPONSE
//         // --------------------------------------------------

//         return res.status(200).json({

//             medicalRecords

//         });


//     } catch (error) {

//         console.error(
//             "Get medical records error:",
//             error
//         );

//         return res.status(500).json({

//             message:
//                 "Failed to retrieve medical records."

//         });

//     }

// };


// // ==================================================
// // GET MEDICAL RECORD BY ID
// // ==================================================
// //
// // GET /api/medical-records/:id
// //
// // PATIENT:
// // Can view their own record.
// //
// // DOCTOR:
// // Can view records they created.
// // ==================================================

// const getMedicalRecordById = async (req, res) => {

//     try {

//         const recordId =
//             Number(req.params.id);


//         // --------------------------------------------------
//         // VALIDATE ID
//         // --------------------------------------------------

//         if (
//             !Number.isInteger(recordId) ||
//             recordId <= 0
//         ) {

//             return res.status(400).json({

//                 message:
//                     "Invalid medical record ID."

//             });

//         }


//         // --------------------------------------------------
//         // FIND RECORD
//         // --------------------------------------------------

//         const medicalRecord =
//             await prisma.medicalRecord.findUnique({

//                 where: {

//                     id: recordId

//                 },

//                 include: {

//                     patient: {

//                         select: {

//                             id: true,
//                             name: true,
//                             email: true

//                         }

//                     },

//                     doctor: {

//                         select: {

//                             id: true,
//                             name: true,
//                             email: true

//                         }

//                     },

//                     appointment: {

//                         select: {

//                             id: true,
//                             appointmentDate: true,
//                             reason: true,
//                             status: true

//                         }

//                     }

//                 }

//             });


//         // --------------------------------------------------
//         // RECORD NOT FOUND
//         // --------------------------------------------------

//         if (!medicalRecord) {

//             return res.status(404).json({

//                 message:
//                     "Medical record not found."

//             });

//         }


//         // --------------------------------------------------
//         // AUTHORIZATION
//         // --------------------------------------------------

//         const isPatient =
//             req.user.role === "PATIENT" &&
//             medicalRecord.patientId === req.user.id;


//         const isDoctor =
//             req.user.role === "DOCTOR" &&
//             medicalRecord.doctorId === req.user.id;


//         if (!isPatient && !isDoctor) {

//             return res.status(403).json({

//                 message:
//                     "You are not authorized to view this medical record."

//             });

//         }


//         // --------------------------------------------------
//         // RESPONSE
//         // --------------------------------------------------

//         return res.status(200).json({

//             medicalRecord

//         });


//     } catch (error) {

//         console.error(
//             "Get medical record error:",
//             error
//         );

//         return res.status(500).json({

//             message:
//                 "Failed to retrieve medical record."

//         });

//     }

// };


// // ==================================================
// // UPDATE MEDICAL RECORD
// // ==================================================
// //
// // PUT /api/medical-records/:id
// //
// // Only a DOCTOR can update a medical record.
// //
// // The doctor must be the doctor who originally
// // created the medical record.
// //
// // Patient and appointment information cannot
// // be changed during an update.
// // ==================================================

// const updateMedicalRecord = async (req, res) => {

//     try {

//         const recordId =
//             Number(req.params.id);

//         const {
//             diagnosis,
//             symptoms,
//             treatment,
//             medications,
//             notes
//         } = req.body;


//         // --------------------------------------------------
//         // VALIDATE ID
//         // --------------------------------------------------

//         if (
//             !Number.isInteger(recordId) ||
//             recordId <= 0
//         ) {

//             return res.status(400).json({

//                 message:
//                     "Invalid medical record ID."

//             });

//         }


//         // --------------------------------------------------
//         // ONLY DOCTORS CAN UPDATE
//         // --------------------------------------------------

//         if (req.user.role !== "DOCTOR") {

//             return res.status(403).json({

//                 message:
//                     "Only doctors can update medical records."

//             });

//         }


//         // --------------------------------------------------
//         // FIND EXISTING MEDICAL RECORD
//         // --------------------------------------------------

//         const existingRecord =
//             await prisma.medicalRecord.findUnique({

//                 where: {

//                     id: recordId

//                 },

//                 include: {

//                     appointment: true

//                 }

//             });


//         // --------------------------------------------------
//         // RECORD NOT FOUND
//         // --------------------------------------------------

//         if (!existingRecord) {

//             return res.status(404).json({

//                 message:
//                     "Medical record not found."

//             });

//         }


//         // --------------------------------------------------
//         // VERIFY DOCTOR
//         // --------------------------------------------------

//         if (
//             existingRecord.doctorId !==
//             req.user.id
//         ) {

//             return res.status(403).json({

//                 message:
//                     "You are not authorized to update this medical record."

//             });

//         }


//         // --------------------------------------------------
//         // VERIFY APPOINTMENT STATUS
//         // --------------------------------------------------

//         if (
//             existingRecord.appointment &&
//             existingRecord.appointment.status !==
//                 "COMPLETED"
//         ) {

//             return res.status(400).json({

//                 message:
//                     "A medical record can only be updated for a completed appointment."

//             });

//         }


//         // --------------------------------------------------
//         // UPDATE MEDICAL RECORD
//         // --------------------------------------------------

//         const updatedMedicalRecord =
//             await prisma.medicalRecord.update({

//                 where: {

//                     id: recordId

//                 },

//                 data: {

//                     diagnosis:
//                         diagnosis !== undefined
//                             ? diagnosis.trim() || null
//                             : existingRecord.diagnosis,

//                     symptoms:
//                         symptoms !== undefined
//                             ? symptoms.trim() || null
//                             : existingRecord.symptoms,

//                     treatment:
//                         treatment !== undefined
//                             ? treatment.trim() || null
//                             : existingRecord.treatment,

//                     medications:
//                         medications !== undefined
//                             ? medications.trim() || null
//                             : existingRecord.medications,

//                     notes:
//                         notes !== undefined
//                             ? notes.trim() || null
//                             : existingRecord.notes

//                 },

//                 include: {

//                     patient: {

//                         select: {

//                             id: true,
//                             name: true,
//                             email: true

//                         }

//                     },

//                     doctor: {

//                         select: {

//                             id: true,
//                             name: true,
//                             email: true

//                         }

//                     },

//                     appointment: true

//                 }

//             });


//         // --------------------------------------------------
//         // RESPONSE
//         // --------------------------------------------------

//         return res.status(200).json({

//             message:
//                 "Medical record updated successfully.",

//             medicalRecord:
//                 updatedMedicalRecord

//         });


//     } catch (error) {

//         console.error(
//             "Update medical record error:",
//             error
//         );

//         return res.status(500).json({

//             message:
//                 "Failed to update medical record."

//         });

//     }

// };


// // ==================================================
// // EXPORT
// // ==================================================

// module.exports = {

//     createMedicalRecord,

//     getMyMedicalRecords,

//     getMedicalRecordById,

//     updateMedicalRecord

// };

// ==================================================
// MEDICAL RECORD CONTROLLER
// ==================================================

const prisma = require("../prisma");

require("dotenv").config();


// ==================================================
// CREATE MEDICAL RECORD
// ==================================================
//
// POST /api/medical-records
//
// Only a DOCTOR can create a medical record.
//
// The doctor must be assigned to the appointment.
// ==================================================

const createMedicalRecord = async (req, res) => {

    try {

        const {
            patientId,
            appointmentId,
            diagnosis,
            symptoms,
            treatment,
            medications,
            notes
        } = req.body;


        // --------------------------------------------------
        // ONLY DOCTORS CAN CREATE MEDICAL RECORDS
        // --------------------------------------------------

        if (req.user.role !== "DOCTOR") {

            return res.status(403).json({

                message:
                    "Only doctors can create medical records."

            });

        }


        // --------------------------------------------------
        // VALIDATE PATIENT
        // --------------------------------------------------

        if (!patientId) {

            return res.status(400).json({

                message:
                    "Patient ID is required."

            });

        }


        // --------------------------------------------------
        // VALIDATE PATIENT ID
        // --------------------------------------------------

        const selectedPatientId =
            Number(patientId);


        if (
            !Number.isInteger(selectedPatientId) ||
            selectedPatientId <= 0
        ) {

            return res.status(400).json({

                message:
                    "Invalid patient ID."

            });

        }


        // --------------------------------------------------
        // CHECK PATIENT EXISTS
        // --------------------------------------------------

        const patient = await prisma.user.findUnique({

            where: {

                id: selectedPatientId

            }

        });


        if (!patient || patient.role !== "PATIENT") {

            return res.status(400).json({

                message:
                    "Selected user is not a valid patient."

            });

        }


        // --------------------------------------------------
        // CHECK APPOINTMENT
        // --------------------------------------------------

        let appointment = null;


        if (appointmentId) {

            const selectedAppointmentId =
                Number(appointmentId);


            // --------------------------------------------------
            // VALIDATE APPOINTMENT ID
            // --------------------------------------------------

            if (
                !Number.isInteger(selectedAppointmentId) ||
                selectedAppointmentId <= 0
            ) {

                return res.status(400).json({

                    message:
                        "Invalid appointment ID."

                });

            }


            appointment =
                await prisma.appointment.findUnique({

                    where: {

                        id: selectedAppointmentId

                    }

                });


            // --------------------------------------------------
            // APPOINTMENT NOT FOUND
            // --------------------------------------------------

            if (!appointment) {

                return res.status(404).json({

                    message:
                        "Appointment not found."

                });

            }


            // --------------------------------------------------
            // VERIFY DOCTOR
            // --------------------------------------------------

            if (
                appointment.doctorId !==
                req.user.id
            ) {

                return res.status(403).json({

                    message:
                        "You are not authorized to create a medical record for this appointment."

                });

            }


            // --------------------------------------------------
            // VERIFY PATIENT
            // --------------------------------------------------

            if (
                appointment.patientId !==
                selectedPatientId
            ) {

                return res.status(400).json({

                    message:
                        "The selected patient does not belong to this appointment."

                });

            }


            // --------------------------------------------------
            // MEDICAL RECORDS ONLY FOR COMPLETED
            // APPOINTMENTS
            // --------------------------------------------------

            if (
                appointment.status !==
                "COMPLETED"
            ) {

                return res.status(400).json({

                    message:
                        "A medical record can only be created for a completed appointment."

                });

            }

        }


        // --------------------------------------------------
        // CREATE MEDICAL RECORD
        // --------------------------------------------------

        const medicalRecord =
            await prisma.medicalRecord.create({

                data: {

                    // --------------------------------------
                    // PATIENT COMES FROM VALIDATED ID
                    // --------------------------------------

                    patientId:
                        selectedPatientId,

                    // --------------------------------------
                    // DOCTOR COMES FROM AUTHENTICATED USER
                    // --------------------------------------

                    doctorId:
                        req.user.id,

                    // --------------------------------------
                    // APPOINTMENT
                    // --------------------------------------

                    appointmentId:
                        appointmentId
                            ? Number(appointmentId)
                            : null,

                    diagnosis:
                        diagnosis
                            ? diagnosis.trim()
                            : null,

                    symptoms:
                        symptoms
                            ? symptoms.trim()
                            : null,

                    treatment:
                        treatment
                            ? treatment.trim()
                            : null,

                    medications:
                        medications
                            ? medications.trim()
                            : null,

                    notes:
                        notes
                            ? notes.trim()
                            : null

                },

                include: {

                    patient: {

                        select: {

                            id: true,
                            name: true,
                            email: true

                        }

                    },

                    doctor: {

                        select: {

                            id: true,
                            name: true,
                            email: true

                        }

                    },

                    appointment: true

                }

            });


        // --------------------------------------------------
        // RESPONSE
        // --------------------------------------------------

        return res.status(201).json({

            message:
                "Medical record created successfully.",

            medicalRecord

        });


    } catch (error) {

        console.error(
            "Create medical record error:",
            error
        );


        // --------------------------------------------------
        // HANDLE DUPLICATE APPOINTMENT RECORD
        // --------------------------------------------------

        if (error.code === "P2002") {

            return res.status(409).json({

                message:
                    "A medical record already exists for this appointment."

            });

        }


        return res.status(500).json({

            message:
                "Failed to create medical record."

        });

    }

};


// ==================================================
// GET MY MEDICAL RECORDS
// ==================================================
//
// GET /api/medical-records
//
// PATIENT:
// Returns their own medical records.
//
// DOCTOR:
// Returns medical records created by that doctor.
// ==================================================

const getMyMedicalRecords = async (req, res) => {

    try {

        let whereCondition;


        // --------------------------------------------------
        // PATIENT
        // --------------------------------------------------

        if (req.user.role === "PATIENT") {

            whereCondition = {

                patientId: req.user.id

            };

        }


        // --------------------------------------------------
        // DOCTOR
        // --------------------------------------------------

        else if (req.user.role === "DOCTOR") {

            whereCondition = {

                doctorId: req.user.id

            };

        }


        // --------------------------------------------------
        // OTHER ROLES
        // --------------------------------------------------

        else {

            return res.status(403).json({

                message:
                    "You are not authorized to view medical records."

            });

        }


        // --------------------------------------------------
        // GET MEDICAL RECORDS
        // --------------------------------------------------

        const medicalRecords =
            await prisma.medicalRecord.findMany({

                where: whereCondition,

                orderBy: {

                    createdAt: "desc"

                },

                include: {

                    patient: {

                        select: {

                            id: true,
                            name: true,
                            email: true

                        }

                    },

                    doctor: {

                        select: {

                            id: true,
                            name: true,
                            email: true

                        }

                    },

                    appointment: {

                        select: {

                            id: true,
                            appointmentDate: true,
                            reason: true,
                            status: true

                        }

                    }

                }

            });


        // --------------------------------------------------
        // RESPONSE
        // --------------------------------------------------

        return res.status(200).json({

            medicalRecords

        });


    } catch (error) {

        console.error(
            "Get medical records error:",
            error
        );

        return res.status(500).json({

            message:
                "Failed to retrieve medical records."

        });

    }

};


// ==================================================
// GET MEDICAL RECORD BY ID
// ==================================================
//
// GET /api/medical-records/:id
//
// PATIENT:
// Can view their own record.
//
// DOCTOR:
// Can view records they created.
// ==================================================

const getMedicalRecordById = async (req, res) => {

    try {

        const recordId =
            Number(req.params.id);


        // --------------------------------------------------
        // VALIDATE ID
        // --------------------------------------------------

        if (
            !Number.isInteger(recordId) ||
            recordId <= 0
        ) {

            return res.status(400).json({

                message:
                    "Invalid medical record ID."

            });

        }


        // --------------------------------------------------
        // FIND RECORD
        // --------------------------------------------------

        const medicalRecord =
            await prisma.medicalRecord.findUnique({

                where: {

                    id: recordId

                },

                include: {

                    patient: {

                        select: {

                            id: true,
                            name: true,
                            email: true

                        }

                    },

                    doctor: {

                        select: {

                            id: true,
                            name: true,
                            email: true

                        }

                    },

                    appointment: {

                        select: {

                            id: true,
                            appointmentDate: true,
                            reason: true,
                            status: true

                        }

                    }

                }

            });


        // --------------------------------------------------
        // RECORD NOT FOUND
        // --------------------------------------------------

        if (!medicalRecord) {

            return res.status(404).json({

                message:
                    "Medical record not found."

            });

        }


        // --------------------------------------------------
        // AUTHORIZATION
        // --------------------------------------------------

        const isPatient =
            req.user.role === "PATIENT" &&
            medicalRecord.patientId === req.user.id;


        const isDoctor =
            req.user.role === "DOCTOR" &&
            medicalRecord.doctorId === req.user.id;


        if (!isPatient && !isDoctor) {

            return res.status(403).json({

                message:
                    "You are not authorized to view this medical record."

            });

        }


        // --------------------------------------------------
        // RESPONSE
        // --------------------------------------------------

        return res.status(200).json({

            medicalRecord

        });


    } catch (error) {

        console.error(
            "Get medical record error:",
            error
        );

        return res.status(500).json({

            message:
                "Failed to retrieve medical record."

        });

    }

};


// ==================================================
// UPDATE MEDICAL RECORD
// ==================================================
//
// PUT /api/medical-records/:id
//
// Only a DOCTOR can update a medical record.
//
// The doctor must be the doctor who originally
// created the medical record.
//
// Patient and appointment information cannot
// be changed during an update.
// ==================================================

const updateMedicalRecord = async (req, res) => {

    try {

        const recordId =
            Number(req.params.id);

        const {
            diagnosis,
            symptoms,
            treatment,
            medications,
            notes
        } = req.body;


        // --------------------------------------------------
        // VALIDATE ID
        // --------------------------------------------------

        if (
            !Number.isInteger(recordId) ||
            recordId <= 0
        ) {

            return res.status(400).json({

                message:
                    "Invalid medical record ID."

            });

        }


        // --------------------------------------------------
        // ONLY DOCTORS CAN UPDATE
        // --------------------------------------------------

        if (req.user.role !== "DOCTOR") {

            return res.status(403).json({

                message:
                    "Only doctors can update medical records."

            });

        }


        // --------------------------------------------------
        // FIND EXISTING MEDICAL RECORD
        // --------------------------------------------------

        const existingRecord =
            await prisma.medicalRecord.findUnique({

                where: {

                    id: recordId

                },

                include: {

                    appointment: true

                }

            });


        // --------------------------------------------------
        // RECORD NOT FOUND
        // --------------------------------------------------

        if (!existingRecord) {

            return res.status(404).json({

                message:
                    "Medical record not found."

            });

        }


        // --------------------------------------------------
        // VERIFY DOCTOR
        // --------------------------------------------------

        if (
            existingRecord.doctorId !==
            req.user.id
        ) {

            return res.status(403).json({

                message:
                    "You are not authorized to update this medical record."

            });

        }


        // --------------------------------------------------
        // VERIFY APPOINTMENT STATUS
        // --------------------------------------------------

        if (
            existingRecord.appointment &&
            existingRecord.appointment.status !==
                "COMPLETED"
        ) {

            return res.status(400).json({

                message:
                    "A medical record can only be updated for a completed appointment."

            });

        }


        // --------------------------------------------------
        // UPDATE MEDICAL RECORD
        // --------------------------------------------------

        const updatedMedicalRecord =
            await prisma.medicalRecord.update({

                where: {

                    id: recordId

                },

                data: {

                    diagnosis:
                        diagnosis !== undefined
                            ? diagnosis.trim() || null
                            : existingRecord.diagnosis,

                    symptoms:
                        symptoms !== undefined
                            ? symptoms.trim() || null
                            : existingRecord.symptoms,

                    treatment:
                        treatment !== undefined
                            ? treatment.trim() || null
                            : existingRecord.treatment,

                    medications:
                        medications !== undefined
                            ? medications.trim() || null
                            : existingRecord.medications,

                    notes:
                        notes !== undefined
                            ? notes.trim() || null
                            : existingRecord.notes

                },

                include: {

                    patient: {

                        select: {

                            id: true,
                            name: true,
                            email: true

                        }

                    },

                    doctor: {

                        select: {

                            id: true,
                            name: true,
                            email: true

                        }

                    },

                    appointment: true

                }

            });


        // --------------------------------------------------
        // RESPONSE
        // --------------------------------------------------

        return res.status(200).json({

            message:
                "Medical record updated successfully.",

            medicalRecord:
                updatedMedicalRecord

        });


    } catch (error) {

        console.error(
            "Update medical record error:",
            error
        );

        return res.status(500).json({

            message:
                "Failed to update medical record."

        });

    }

};


// ==================================================
// NEW: DELETE MEDICAL RECORD
// ==================================================
//
// DELETE /api/medical-records/:id
//
// Only a DOCTOR can delete a medical record.
//
// The doctor must be the doctor who originally
// created the medical record.
// ==================================================

const deleteMedicalRecord = async (req, res) => {

    try {

        const recordId =
            Number(req.params.id);


        // --------------------------------------------------
        // VALIDATE ID
        // --------------------------------------------------

        if (
            !Number.isInteger(recordId) ||
            recordId <= 0
        ) {

            return res.status(400).json({

                message:
                    "Invalid medical record ID."

            });

        }


        // --------------------------------------------------
        // ONLY DOCTORS CAN DELETE
        // --------------------------------------------------

        if (req.user.role !== "DOCTOR") {

            return res.status(403).json({

                message:
                    "Only doctors can delete medical records."

            });

        }


        // --------------------------------------------------
        // FIND EXISTING MEDICAL RECORD
        // --------------------------------------------------

        const existingRecord =
            await prisma.medicalRecord.findUnique({

                where: {

                    id: recordId

                }

            });


        // --------------------------------------------------
        // RECORD NOT FOUND
        // --------------------------------------------------

        if (!existingRecord) {

            return res.status(404).json({

                message:
                    "Medical record not found."

            });

        }


        // --------------------------------------------------
        // VERIFY DOCTOR
        // --------------------------------------------------

        if (
            existingRecord.doctorId !==
            req.user.id
        ) {

            return res.status(403).json({

                message:
                    "You are not authorized to delete this medical record."

            });

        }


        // --------------------------------------------------
        // DELETE MEDICAL RECORD
        // --------------------------------------------------

        await prisma.medicalRecord.delete({

            where: {

                id: recordId

            }

        });


        // --------------------------------------------------
        // RESPONSE
        // --------------------------------------------------

        return res.status(200).json({

            message:
                "Medical record deleted successfully."

        });


    } catch (error) {

        console.error(
            "Delete medical record error:",
            error
        );


        return res.status(500).json({

            message:
                "Failed to delete medical record."

        });

    }

};


// ==================================================
// EXPORT
// ==================================================

module.exports = {

    createMedicalRecord,

    getMyMedicalRecords,

    getMedicalRecordById,

    updateMedicalRecord,

    // NEW
    deleteMedicalRecord

};