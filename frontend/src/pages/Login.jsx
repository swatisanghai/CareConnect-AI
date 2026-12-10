import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

function Login() {

  // --------------------------------------------------
  // STATE
  // --------------------------------------------------

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Error message
  const [error, setError] = useState("");

  // Used to redirect the user
  const navigate = useNavigate();

  // Get login function from AuthContext
  const { login } = useAuth();


  // --------------------------------------------------
  // FORM SUBMISSION
  // --------------------------------------------------

  const handleSubmit = async (event) => {

    // Prevent browser refresh
    event.preventDefault();

    // Clear previous error
    setError("");


    // --------------------------------------------------
    // SEND LOGIN REQUEST TO BACKEND
    // --------------------------------------------------

    try {

      const response = await api.post("/auth/login", {
        email,
        password
      });


      console.log("Login response:", response.data);


      // --------------------------------------------------
      // GET JWT TOKEN
      // --------------------------------------------------

      const token = response.data.token;


      // Get logged-in user information
      const user = response.data.user;


      // --------------------------------------------------
      // MAKE SURE TOKEN EXISTS
      // --------------------------------------------------

      if (!token) {

        setError(
          "Login successful, but no authentication token was received."
        );

        return;
      }


      // --------------------------------------------------
      // SAVE LOGIN INFORMATION THROUGH AUTH CONTEXT
      // --------------------------------------------------

      login(token, user);


      // --------------------------------------------------
      // REDIRECT TO DASHBOARD
      // --------------------------------------------------

      navigate("/dashboard");


    } catch (error) {

      console.error("Login error:", error);

      setError(
        error.response?.data?.message ||
        "Invalid email or password."
      );
    }
  };


  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (

    <div className="min-h-screen flex items-center justify-center bg-gray-100">

      {/* Login card */}

      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">


        {/* ------------------------------------------
            HEADING
        ------------------------------------------- */}

        <div className="text-center mb-8">

          <h1 className="text-3xl font-bold text-gray-800">
            Welcome Back
          </h1>

          <p className="text-gray-500 mt-2">
            Sign in to your healthcare account
          </p>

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
            LOGIN FORM
        ------------------------------------------- */}

        <form onSubmit={handleSubmit}>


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
              placeholder="Enter your email"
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

          <div className="mb-6">

            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Password
            </label>

            <input
              id="password"
              type="password"
              placeholder="Enter your password"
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
              LOGIN BUTTON
          ----------------------------------------- */}

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded-lg
                       font-semibold hover:bg-blue-700 transition"
          >
            Login
          </button>

        </form>


        {/* ------------------------------------------
            REGISTER LINK
        ------------------------------------------- */}

        <p className="text-center text-sm text-gray-600 mt-6">

          Don't have an account?{" "}

          <Link
            to="/register"
            className="text-blue-600 font-semibold hover:underline"
          >
            Register
          </Link>

        </p>

      </div>

    </div>
  );
}

export default Login;