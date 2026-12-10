const multer = require("multer");

// ==================================================
// FILE STORAGE
// ==================================================

// Store uploaded files temporarily in memory.
// We will process the CSV and then discard it.
const storage = multer.memoryStorage();


// ==================================================
// FILE FILTER
// ==================================================

const fileFilter = (req, file, cb) => {

    const allowedTypes = [
        "text/csv",
        "application/vnd.ms-excel"
    ];

    if (allowedTypes.includes(file.mimetype)) {

        cb(null, true);

    } else {

        cb(
            new Error("Only CSV files are allowed."),
            false
        );

    }

};


// ==================================================
// UPLOAD CONFIGURATION
// ==================================================

const uploadMiddleware = multer({

    storage,

    fileFilter,

    limits: {

        // Maximum file size: 10 MB
        fileSize: 10 * 1024 * 1024

    }

});


module.exports = uploadMiddleware;