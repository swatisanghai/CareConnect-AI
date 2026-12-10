import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

// Material UI Icons
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import EmailIcon from "@mui/icons-material/Email";
import BadgeIcon from "@mui/icons-material/Badge";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import EditIcon from "@mui/icons-material/Edit";


function Profile() {

  // --------------------------------------------------
  // AUTHENTICATION
  // --------------------------------------------------

  const { user } = useAuth();

  // Used for navigation
  const navigate = useNavigate();


  // --------------------------------------------------
  // STATE
  // --------------------------------------------------

  const [profile, setProfile] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  // --------------------------------------------------
  // GET PROFILE
  // --------------------------------------------------

  useEffect(() => {

    const fetchProfile = async () => {

      try {

        setLoading(true);

        setError("");


        // --------------------------------------------
        // CALL BACKEND
        // --------------------------------------------

        const response = await api.get("/auth/profile");


        console.log("Profile response:", response.data);


        // --------------------------------------------
        // STORE USER INFORMATION
        // --------------------------------------------

        setProfile(response.data.user);

      } catch (error) {

        console.error("Profile error:", error);


        // --------------------------------------------
        // ERROR MESSAGE
        // --------------------------------------------

        setError(
          error.response?.data?.message ||
          "Unable to load your profile."
        );

      } finally {

        setLoading(false);

      }

    };


    fetchProfile();

  }, []);


  // --------------------------------------------------
  // LOADING
  // --------------------------------------------------

  if (loading) {

    return (

      <div className="min-h-screen bg-gray-100 flex items-center justify-center">

        <div className="text-center">

          <div className="animate-spin rounded-full h-10 w-10
                          border-b-2 border-blue-600 mx-auto">
          </div>

          <p className="text-gray-500 mt-4">
            Loading your profile...
          </p>

        </div>

      </div>

    );

  }


  // --------------------------------------------------
  // ERROR
  // --------------------------------------------------

  if (error) {

    return (

      <div className="min-h-screen bg-gray-100
                      flex items-center justify-center px-4">

        <div className="bg-white rounded-2xl shadow-sm
                        p-8 max-w-md w-full text-center">

          <div className="bg-red-100 text-red-600
                          w-14 h-14 rounded-full
                          flex items-center justify-center
                          mx-auto mb-4">

            <AccountCircleIcon fontSize="large" />

          </div>


          <h2 className="text-xl font-semibold text-gray-800">

            Unable to Load Profile

          </h2>


          <p className="text-gray-500 mt-2">

            {error}

          </p>


          <button
            onClick={() => navigate("/dashboard")}
            className="mt-6 bg-blue-600 text-white
                       px-5 py-2.5 rounded-lg
                       hover:bg-blue-700 transition"
          >

            Back to Dashboard

          </button>

        </div>

      </div>

    );

  }


  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (

    <div className="min-h-screen bg-gray-100">


      {/* ==================================================
          HEADER
      ================================================== */}

      <header className="bg-white shadow-sm">

        <div className="max-w-5xl mx-auto px-6 py-4">

          <div className="flex items-center justify-between">


            {/* ------------------------------------------
                APPLICATION NAME
            ------------------------------------------- */}

            <div className="flex items-center gap-3">

              <div className="bg-blue-600 text-white
                              p-2 rounded-lg">

                <LocalHospitalIcon />

              </div>


              <div>

                <h1 className="text-xl font-bold text-gray-800">

                  Healthcare

                </h1>

                <p className="text-xs text-gray-500">

                  Appointment System

                </p>

              </div>

            </div>


            {/* ------------------------------------------
                BACK TO DASHBOARD
            ------------------------------------------- */}

            <button
              onClick={() => navigate("/dashboard")}
              className="flex items-center gap-2
                         text-gray-600
                         hover:text-blue-600
                         transition"
            >

              <ArrowBackIcon fontSize="small" />

              <span className="hidden sm:inline">
                Dashboard
              </span>

            </button>


          </div>

        </div>

      </header>


      {/* ==================================================
          MAIN CONTENT
      ================================================== */}

      <main className="max-w-5xl mx-auto px-6 py-10">


        {/* ------------------------------------------
            PAGE TITLE
        ------------------------------------------- */}

        <div className="mb-8">

          <h2 className="text-3xl font-bold text-gray-800">

            My Profile

          </h2>

          <p className="text-gray-500 mt-2">

            View your account information.

          </p>

        </div>


        {/* ==================================================
            PROFILE CARD
        ================================================== */}

        <div className="bg-white rounded-2xl shadow-sm
                        border border-gray-100 overflow-hidden">


          {/* ------------------------------------------
              PROFILE HEADER
          ------------------------------------------- */}

          <div className="bg-blue-600 px-8 py-8">

            <div className="flex items-center gap-5">

              <AccountCircleIcon
                sx={{
                  fontSize: 80,
                  color: "white"
                }}
              />

              <div>

                <h3 className="text-2xl font-bold text-white">

                  {profile?.name || user?.name || "User"}

                </h3>

                <p className="text-blue-100 mt-1">

                  {profile?.role || user?.role || "PATIENT"}

                </p>

              </div>

            </div>

          </div>


          {/* ------------------------------------------
              PROFILE INFORMATION
          ------------------------------------------- */}

          <div className="p-8">


            {/* EMAIL */}

            <div className="flex items-center gap-4
                            py-5 border-b border-gray-100">

              <div className="bg-blue-100 text-blue-600
                              p-3 rounded-xl">

                <EmailIcon />

              </div>


              <div>

                <p className="text-sm text-gray-500">

                  Email Address

                </p>

                <p className="text-gray-800 font-semibold mt-1">

                  {profile?.email || "Not available"}

                </p>

              </div>

            </div>


            {/* FULL NAME */}

            <div className="flex items-center gap-4
                            py-5 border-b border-gray-100">

              <div className="bg-green-100 text-green-600
                              p-3 rounded-xl">

                <BadgeIcon />

              </div>


              <div>

                <p className="text-sm text-gray-500">

                  Full Name

                </p>

                <p className="text-gray-800 font-semibold mt-1">

                  {profile?.name || "Not available"}

                </p>

              </div>

            </div>


            {/* ACCOUNT TYPE */}

            <div className="flex items-center gap-4
                            py-5">

              <div className="bg-purple-100 text-purple-600
                              p-3 rounded-xl">

                <AccountCircleIcon />

              </div>


              <div>

                <p className="text-sm text-gray-500">

                  Account Type

                </p>

                <p className="text-gray-800 font-semibold mt-1">

                  {profile?.role || "PATIENT"}

                </p>

              </div>

            </div>


            {/* ------------------------------------------
                EDIT PROFILE BUTTON
            ------------------------------------------- */}

            <div className="mt-6 pt-6
                            border-t border-gray-100">

              <button
                onClick={() => navigate("/profile/edit")}
                className="flex items-center justify-center
                           gap-2 w-full sm:w-auto
                           bg-blue-600 text-white
                           px-6 py-3 rounded-lg
                           font-semibold
                           hover:bg-blue-700
                           transition"
              >

                <EditIcon fontSize="small" />

                Edit Profile

              </button>

            </div>


          </div>

        </div>

      </main>

    </div>

  );
}


export default Profile;