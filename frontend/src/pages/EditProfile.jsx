import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import SaveIcon from "@mui/icons-material/Save";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditIcon from "@mui/icons-material/Edit";


const EditProfile = () => {

    const navigate = useNavigate();
    const { user } = useAuth();

    const [formData, setFormData] = useState({
        name: "",
        email: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");


    // =========================================================
    // LOAD CURRENT PROFILE
    // =========================================================

    useEffect(() => {

        const fetchProfile = async () => {

            try {

                setLoading(true);
                setError("");

                const response = await api.get("/auth/profile");

                const profile = response.data.user;

                setFormData({
                    name: profile.name || "",
                    email: profile.email || ""
                });

            } catch (err) {

                console.error("Error fetching profile:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load your profile."
                );

            } finally {

                setLoading(false);

            }
        };

        fetchProfile();

    }, []);


    // =========================================================
    // HANDLE INPUT CHANGES
    // =========================================================

    const handleChange = (event) => {

        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));

        setError("");
        setSuccess("");
    };


    // =========================================================
    // SAVE PROFILE
    // =========================================================

    const handleSubmit = async (event) => {

        event.preventDefault();

        setError("");
        setSuccess("");

        if (!formData.name.trim()) {

            setError("Name is required.");
            return;
        }

        if (!formData.email.trim()) {

            setError("Email is required.");
            return;
        }

        try {

            setSaving(true);

            const response = await api.put(
                "/users/profile",
                {
                    name: formData.name.trim(),
                    email: formData.email.trim()
                }
            );

            setSuccess(
                response.data.message ||
                "Profile updated successfully."
            );

            // Update local AuthContext if available
            // This keeps the dashboard/header information
            // synchronized with the updated profile.
            if (response.data.user && user) {

                localStorage.setItem(
                    "user",
                    JSON.stringify(response.data.user)
                );
            }

            // Return to profile page after a short delay
            setTimeout(() => {
                navigate("/profile");
            }, 1000);

        } catch (err) {

            console.error("Error updating profile:", err);

            setError(
                err.response?.data?.message ||
                "Unable to update your profile."
            );

        } finally {

            setSaving(false);

        }
    };


    // =========================================================
    // LOADING
    // =========================================================

    if (loading) {

        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">

                <div className="text-center">

                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-4"></div>

                    <p className="text-gray-600">
                        Loading profile...
                    </p>

                </div>

            </div>
        );
    }


    // =========================================================
    // PAGE
    // =========================================================

    return (

        <div className="min-h-screen bg-gray-50">

            {/* =====================================================
                HEADER
            ====================================================== */}

            <header className="bg-white border-b border-gray-200 shadow-sm">

                <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">

                    <div className="flex items-center gap-3">

                        <div className="bg-blue-100 p-2 rounded-lg">

                            <EditIcon className="text-blue-600" />

                        </div>

                        <div>

                            <h1 className="text-xl font-bold text-gray-800">
                                Edit Profile
                            </h1>

                            <p className="text-sm text-gray-500">
                                Update your personal information
                            </p>

                        </div>

                    </div>


                    <button
                        onClick={() => navigate("/profile")}
                        className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition"
                    >

                        <ArrowBackIcon fontSize="small" />

                        Back to Profile

                    </button>

                </div>

            </header>


            {/* =====================================================
                MAIN CONTENT
            ====================================================== */}

            <main className="max-w-3xl mx-auto px-6 py-10">

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">

                    {/* Card Header */}

                    <div className="px-8 py-6 border-b border-gray-200">

                        <div className="flex items-center gap-4">

                            <div className="bg-blue-100 rounded-full p-4">

                                <PersonIcon
                                    className="text-blue-600"
                                    fontSize="large"
                                />

                            </div>

                            <div>

                                <h2 className="text-xl font-semibold text-gray-800">
                                    Personal Information
                                </h2>

                                <p className="text-sm text-gray-500 mt-1">
                                    Update your name and email address.
                                </p>

                            </div>

                        </div>

                    </div>


                    {/* Form */}

                    <form
                        onSubmit={handleSubmit}
                        className="p-8"
                    >

                        {/* Error */}

                        {error && (

                            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">

                                {error}

                            </div>

                        )}


                        {/* Success */}

                        {success && (

                            <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-lg">

                                {success}

                            </div>

                        )}


                        {/* Name */}

                        <div className="mb-6">

                            <label
                                htmlFor="name"
                                className="block text-sm font-medium text-gray-700 mb-2"
                            >
                                Full Name
                            </label>

                            <div className="relative">

                                <PersonIcon
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    fontSize="small"
                                />

                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    value={formData.name}
                                    onChange={handleChange}
                                    disabled={saving}
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                                    placeholder="Enter your full name"
                                />

                            </div>

                        </div>


                        {/* Email */}

                        <div className="mb-8">

                            <label
                                htmlFor="email"
                                className="block text-sm font-medium text-gray-700 mb-2"
                            >
                                Email Address
                            </label>

                            <div className="relative">

                                <EmailIcon
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                    fontSize="small"
                                />

                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    disabled={saving}
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                                    placeholder="Enter your email address"
                                />

                            </div>

                        </div>


                        {/* Buttons */}

                        <div className="flex flex-col sm:flex-row gap-3 justify-end">

                            <button
                                type="button"
                                onClick={() => navigate("/profile")}
                                disabled={saving}
                                className="px-5 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
                            >
                                Cancel
                            </button>


                            <button
                                type="submit"
                                disabled={saving}
                                className="flex items-center justify-center gap-2 px-5 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                            >

                                <SaveIcon fontSize="small" />

                                {saving ? "Saving..." : "Save Changes"}

                            </button>

                        </div>

                    </form>

                </div>

            </main>

        </div>
    );
};

export default EditProfile;