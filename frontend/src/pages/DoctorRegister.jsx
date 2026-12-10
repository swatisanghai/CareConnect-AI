import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";

function DoctorRegister() {

  // --------------------------------------------------
  // STATE
  // --------------------------------------------------

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Stores error message
  const [error, setError] = useState("");

  // Stores success message
  const [success, setSuccess] = useState("");

  // Used to redirect the user
  const navigate = useNavigate();


  // --------------------------------------------------
  // FORM SUBMISSION
  // --------------------------------------------------

  const handleSubmit = async (event) => {

    // Prevent browser refresh
    event.preventDefault();

    // Clear previous messages
    setError("");
    setSuccess("");


    // --------------------------------------------------
    // PASSWORD VALIDATION
    // --------------------------------------------------

    if (password !== confirmPassword) {

      setError("Passwords do not match.");

      return;
    }


    // --------------------------------------------------
    // SEND DOCTOR APPLICATION TO BACKEND
    // --------------------------------------------------

    try {

      const response = await api.post(
        "/auth/doctor-register",
        {
          name,
          email,
          password
        }
      );


      // Doctor application submitted
      console.log(
        "Doctor registration response:",
        response.data
      );


      setSuccess(
        "Doctor registration submitted successfully. Your application is now pending approval."
      );


      // Clear form
      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");


      // Redirect to login after a short delay
      setTimeout(() => {
        navigate("/login");
      }, 2500);


    } catch (error) {

      console.error(
        "Doctor registration error:",
        error
      );


      // Display backend error message if available
      setError(
        error.response?.data?.message ||
        "Doctor registration failed. Please try again."
      );

    }

  };


  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (

    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 py-8">

      {/* Doctor registration card */}

      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">


        {/* ------------------------------------------
            HEADING
        ------------------------------------------- */}

        <div className="text-center mb-8">

          <h1 className="text-3xl font-bold text-gray-800">
            Doctor Registration
          </h1>

          <p className="text-gray-500 mt-2">
            Submit your application for professional review
          </p>

        </div>


        {/* ------------------------------------------
            INFORMATION MESSAGE
        ------------------------------------------- */}

        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg text-sm">

          Doctor accounts require approval before
          accessing doctor features.

        </div>


        {/* ------------------------------------------
            ERROR MESSAGE
        ------------------------------------------- */}

        {error && (

          <div className="mb-5 p-3 bg-red-100 border border-red-300 text-red-700 rounded-lg text-sm">

            {error}

          </div>

        )}


        {/* ------------------------------------------
            SUCCESS MESSAGE
        ------------------------------------------- */}

        {success && (

          <div className="mb-5 p-3 bg-green-100 border border-green-300 text-green-700 rounded-lg text-sm">

            {success}

          </div>

        )}


        {/* ------------------------------------------
            REGISTRATION FORM
        ------------------------------------------- */}

        <form onSubmit={handleSubmit}>


          {/* ----------------------------------------
              NAME
          ----------------------------------------- */}

          <div className="mb-5">

            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Full Name
            </label>

            <input
              id="name"
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

          </div>


          {/* ----------------------------------------
              EMAIL
          ----------------------------------------- */}

          <div className="mb-5">

            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Email
            </label>

            <input
              id="email"
              type="email"
              placeholder="Enter your professional email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

          </div>


          {/* ----------------------------------------
              PASSWORD
          ----------------------------------------- */}

          <div className="mb-5">

            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Password
            </label>

            <input
              id="password"
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

          </div>


          {/* ----------------------------------------
              CONFIRM PASSWORD
          ----------------------------------------- */}

          <div className="mb-6">

            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Confirm Password
            </label>

            <input
              id="confirmPassword"
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(event) =>
                setConfirmPassword(event.target.value)
              }
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

          </div>


          {/* ----------------------------------------
              SUBMIT BUTTON
          ----------------------------------------- */}

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded-lg
                       font-semibold hover:bg-blue-700 transition"
          >
            Submit Doctor Application
          </button>

        </form>


        {/* ------------------------------------------
            PATIENT REGISTRATION LINK
        ------------------------------------------- */}

        <p className="text-center text-sm text-gray-600 mt-6">

          Not a doctor?{" "}

          <Link
            to="/register"
            className="text-blue-600 font-semibold hover:underline"
          >
            Register as a patient
          </Link>

        </p>


        {/* ------------------------------------------
            LOGIN LINK
        ------------------------------------------- */}

        <p className="text-center text-sm text-gray-600 mt-3">

          Already have an account?{" "}

          <Link
            to="/login"
            className="text-blue-600 font-semibold hover:underline"
          >
            Login
          </Link>

        </p>

      </div>

    </div>
  );
}

export default DoctorRegister;