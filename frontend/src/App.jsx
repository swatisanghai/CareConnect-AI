import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import DoctorRegister from "./pages/DoctorRegister";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Appointments from "./pages/Appointments";

import ProtectedRoute from "./components/ProtectedRoute";

import NewAppointment from "./pages/NewAppointment";
import AppointmentDetails from "./pages/AppointmentDetails";

import CreateMedicalRecord from "./pages/CreateMedicalRecord";
import MedicalRecords from "./pages/MedicalRecords";
import MedicalRecordDetails from "./pages/MedicalRecordDetails";
import EditProfile from "./pages/EditProfile";
import AdminSetup from "./pages/AdminSetup";
import AdminUsers from "./pages/AdminUsers";
import AdminDoctors from "./pages/AdminDoctors";
import AdminImport from "./pages/AdminImport";
import ActivateAccount from "./pages/ActivateAccount";
import AdminImportHistory from "./pages/AdminImportHistory";
import AdminDoctorImport from "./pages/AdminDoctorImport";
import DoctorAvailability from "./pages/DoctorAvailability";


function App() {

    return (

        <Routes>

            {/* ==========================================
                LOGIN
            ========================================== */}

            <Route
                path="/login"
                element={<Login />}
            />


            {/* ==========================================
                PATIENT REGISTER
            ========================================== */}

            <Route
                path="/register"
                element={<Register />}
            />

            {/* ==========================================
                ADMIN REGISTER
            ========================================== */}

            <Route
                path="/admin/setup"
                element={<AdminSetup />}
            />

            <Route
                path="/admin/users"
                element={
                    <ProtectedRoute>
                        <AdminUsers />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/doctors"
                element={
                    <ProtectedRoute>
                        <AdminDoctors />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/import"
                element={
                    <ProtectedRoute>
                        <AdminImport />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/activate-account"
                element={
                    <ActivateAccount />
                }
            />

            
            <Route
                path="/admin/import-history"
                element={
                    <ProtectedRoute>
                        <AdminImportHistory />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/import/doctors"
                element={
                    <ProtectedRoute>
                        <AdminDoctorImport />
                    </ProtectedRoute>
                }
            />




            {/* ==========================================
                DOCTOR REGISTER
            ========================================== */}

            <Route
                path="/doctor-register"
                element={<DoctorRegister />}
            />

            


            {/* ==========================================
                DASHBOARD
            ========================================== */}

            <Route
                path="/dashboard"
                element={

                    <ProtectedRoute>

                        <Dashboard />

                    </ProtectedRoute>

                }
            />

            <Route
                path="/doctor/availability"
                element={
                    <ProtectedRoute>
                        <DoctorAvailability />
                    </ProtectedRoute>
                }
            />ss


            {/* ==========================================
                PROFILE
            ========================================== */}

            <Route
                path="/profile"
                element={

                    <ProtectedRoute>

                        <Profile />

                    </ProtectedRoute>

                }
            />

            <Route
                path="/profile/edit"
                element={
                    <ProtectedRoute>
                        <EditProfile />
                    </ProtectedRoute>
                }
            />


            {/* ==========================================
                APPOINTMENTS
            ========================================== */}

            <Route
                path="/appointments"
                element={

                    <ProtectedRoute>

                        <Appointments />

                    </ProtectedRoute>

                }
            />


            {/* ==========================================
                APPOINTMENT DETAILS
            ========================================== */}

            <Route
                path="/appointments/:id"
                element={

                    <ProtectedRoute>

                        <AppointmentDetails />

                    </ProtectedRoute>

                }
            />


            {/* ==========================================
                NEW APPOINTMENT
            ========================================== */}

            <Route
                path="/appointments/new"
                element={

                    <ProtectedRoute>

                        <NewAppointment />

                    </ProtectedRoute>

                }
            />


            {/* ==========================================
                MEDICAL RECORDS
            ========================================== */}

            <Route
                path="/medical-records"
                element={

                    <ProtectedRoute>

                        <MedicalRecords />

                    </ProtectedRoute>

                }
            />


            {/* ==========================================
                CREATE MEDICAL RECORD
            ========================================== */}

            <Route
                path="/medical-records/create/:appointmentId"
                element={

                    <ProtectedRoute>

                        <CreateMedicalRecord />

                    </ProtectedRoute>

                }
            />


            {/* ==========================================
                MEDICAL RECORD DETAILS
            ========================================== */}

            <Route
                path="/medical-records/:id"
                element={

                    <ProtectedRoute>

                        <MedicalRecordDetails />

                    </ProtectedRoute>

                }
            />


            {/* ==========================================
                DEFAULT
            ========================================== */}

            <Route
                path="/"
                element={

                    <Navigate
                        to="/login"
                        replace
                    />

                }
            />

        </Routes>

    );

}


export default App;