// Import Express 
const express = require("express"); 
 
// Import CORS 
const cors = require("cors"); 
 
// Load variables from .env 
require("dotenv").config(); 
 
// Shared Prisma Client 
const prisma = require("./prisma"); 
 
// Authentication routes 
const authRoutes = require("./routes/authRoutes"); 
 
// Appointment routes 
const appointmentRoutes = require("./routes/appointmentRoutes"); 
 
// User routes 
const userRoutes = require("./routes/userRoutes"); 
 
// Medical record routes
const medicalRoutes = 
    require("./routes/medicalRoutes"); 
 
// Admin setup routes
const adminSetupRoutes =
    require("./routes/adminSetupRoutes");

// Admin Routes
const adminRoutes =
    require("./routes/adminRoutes");    

//Notification Routes

const notificationRoutes = 
      require("./routes/notificationRoutes");  

// Doctor Availability Routes
const availabilityRoutes =
    require("./routes/availabilityRoutes");      



// --------------------------------------------------------- 
// EXPRESS SERVER 
// --------------------------------------------------------- 
 
const app = express(); 
 
 
// --------------------------------------------------------- 
// MIDDLEWARE 
// --------------------------------------------------------- 
 
// Allow frontend requests 
app.use(cors()); 
 
// Allow JSON request bodies 
app.use(express.json()); 
 

 
// --------------------------------------------------------- 
// AUTHENTICATION ROUTES 
// --------------------------------------------------------- 
 
// All authentication routes begin with: 
// 
// /api/auth 
// 
// Examples: 
// 
// POST /api/auth/register 
// POST /api/auth/login 
// GET  /api/auth/profile 
 
app.use("/api/auth", authRoutes); 
 
app.use("/api/users", userRoutes); 
 
app.use( 
    "/api/medical-records", 
    medicalRoutes 
); 

app.use(
    "/api/notifications",
     notificationRoutes
    );

app.use("/api/availability", availabilityRoutes);

// AI Routes
const aiRoutes =
    require("./routes/aiRoutes");


const doctorDashboardRoutes =
    require("./routes/doctorDashboardRoutes");    


    




// ---------------------------------------------------------
// ADMIN SETUP ROUTES
// ---------------------------------------------------------
//
// Used only for creating the FIRST administrator.
//
// POST /api/admin/setup
//
// Once an ADMIN account exists, the controller blocks
// further attempts to use this setup endpoint.
//
// ---------------------------------------------------------

app.use(
    "/api/admin/setup",
    adminSetupRoutes
);
 
 
app.use(
    "/api/admin",
    adminRoutes
);

app.use(
    "/api/doctor",
    doctorDashboardRoutes
);

// AI Routes
app.use(
    "/api/ai",
    aiRoutes
);
// --------------------------------------------------------- 
// APPOINTMENT ROUTES 
// --------------------------------------------------------- 
 
// All appointment routes begin with: 
// 
// /api/appointments 
// 
// Examples: 
// 
// GET  /api/appointments 
// POST /api/appointments 
 
app.use("/api/appointments", appointmentRoutes); 
 
 
// --------------------------------------------------------- 
// BASIC TEST ROUTE 
// --------------------------------------------------------- 
 
app.get("/", (req, res) => { 
 
    res.json({ 
        message: "Healthcare API is running" 
    }); 
 
}); 
 
 
// --------------------------------------------------------- 
// DATABASE TEST ROUTE 
// --------------------------------------------------------- 
 
app.get("/test-db", async (req, res) => { 
 
    try { 
 
        // Test that Prisma can communicate with PostgreSQL 
        const users = await prisma.user.findMany(); 
 
        res.json({ 
            message: "Database connection successful", 
            users 
        }); 
 
    } catch (error) { 
 
        console.error("Database error:", error); 
 
        res.status(500).json({ 
            message: "Database connection failed" 
        }); 
 
    } 
 
}); 
 
 
// --------------------------------------------------------- 
// START SERVER 
// --------------------------------------------------------- 
 
const PORT = process.env.PORT || 5000; 
 
app.listen(PORT, () => { 
 
    console.log( 
        `Server running on http://localhost:${PORT}` 
    ); 
 
});