import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../api/axios";

// --------------------------------------------------
// MATERIAL UI
// --------------------------------------------------

import {
    Box,
    Typography,
    Card,
    CardContent,
    Grid,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    Button,
    Alert,
    CircularProgress,
    Divider,
    IconButton,
    Stack,
    Chip
} from "@mui/material";

// --------------------------------------------------
// MATERIAL UI ICONS
// --------------------------------------------------

import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";


// ==================================================
// DAYS OF THE WEEK
// ==================================================

const days = [
    { value: 0, label: "Sunday" },
    { value: 1, label: "Monday" },
    { value: 2, label: "Tuesday" },
    { value: 3, label: "Wednesday" },
    { value: 4, label: "Thursday" },
    { value: 5, label: "Friday" },
    { value: 6, label: "Saturday" }
];


// ==================================================
// DOCTOR AVAILABILITY COMPONENT
// ==================================================

function DoctorAvailability() {

    // --------------------------------------------------
    // NAVIGATION
    // --------------------------------------------------

    const navigate = useNavigate();


    // --------------------------------------------------
    // STATE
    // --------------------------------------------------

    const [availability, setAvailability] = useState([]);

    const [dayOfWeek, setDayOfWeek] = useState(1);

    const [startTime, setStartTime] = useState("09:00");

    const [endTime, setEndTime] = useState("12:00");

    const [loading, setLoading] = useState(true);

    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");

    const [message, setMessage] = useState("");


    // ==================================================
    // LOAD AVAILABILITY
    // ==================================================

    const loadAvailability = async () => {

        try {

            setLoading(true);

            setError("");

            const response =
                await api.get("/availability");

            setAvailability(
                response.data.availability || []
            );

        } catch (error) {

            console.error(
                "Error loading availability:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to load availability."
            );

        } finally {

            setLoading(false);

        }

    };


    // --------------------------------------------------
    // LOAD WHEN PAGE OPENS
    // --------------------------------------------------

    useEffect(() => {

        loadAvailability();

    }, []);


    // ==================================================
    // ADD AVAILABILITY
    // ==================================================

    const handleAddAvailability = async (event) => {

        event.preventDefault();

        setError("");

        setMessage("");

        setSaving(true);


        try {

            await api.post(
                "/availability",
                {
                    dayOfWeek: Number(dayOfWeek),
                    startTime,
                    endTime
                }
            );


            setMessage(
                "Availability added successfully."
            );


            // Reload availability list
            await loadAvailability();


        } catch (error) {

            console.error(
                "Error adding availability:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to add availability."
            );

        } finally {

            setSaving(false);

        }

    };


    // ==================================================
    // DELETE AVAILABILITY
    // ==================================================

    const handleDelete = async (id) => {

        setError("");

        setMessage("");


        try {

            await api.delete(
                `/availability/${id}`
            );


            setMessage(
                "Availability deleted successfully."
            );


            // Reload list
            await loadAvailability();


        } catch (error) {

            console.error(
                "Error deleting availability:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to delete availability."
            );

        }

    };


    // ==================================================
    // GET DAY NAME
    // ==================================================

    const getDayName = (day) => {

        return (
            days.find(
                item => item.value === day
            )?.label || day
        );

    };


    // ==================================================
    // FORMAT TIME
    // ==================================================

    const formatTime = (time) => {

        if (!time) {
            return "";
        }


        const [hours, minutes] =
            time.split(":");


        const hour =
            Number(hours);


        const suffix =
            hour >= 12 ? "PM" : "AM";


        const displayHour =
            hour % 12 || 12;


        return `${displayHour}:${minutes} ${suffix}`;

    };


    // ==================================================
    // LOADING
    // ==================================================

    if (loading) {

        return (

            <div className="min-h-screen bg-gray-100">

                <div className="flex items-center justify-center min-h-screen">

                    <div className="bg-white rounded-2xl shadow-sm p-10 text-center">

                        <CircularProgress />

                        <p className="text-gray-500 mt-4">

                            Loading availability...

                        </p>

                    </div>

                </div>

            </div>

        );

    }


    // ==================================================
    // UI
    // ==================================================

    return (

        <div className="min-h-screen bg-gray-100">


            {/* ==================================================
                HEADER
            ================================================== */}

            <header className="bg-white shadow-sm">

                <div className="max-w-5xl mx-auto px-6 py-4">

                    <div className="flex items-center justify-between">


                        {/* ------------------------------------------
                            TITLE
                        ------------------------------------------- */}

                        <div className="flex items-center gap-3">

                            <div className="bg-blue-600 text-white p-2 rounded-lg">

                                <CalendarMonthIcon />

                            </div>


                            <div>

                                <h1 className="text-xl font-bold text-gray-800">

                                    Doctor Availability

                                </h1>

                                <p className="text-xs text-gray-500">

                                    Manage your weekly working hours

                                </p>

                            </div>

                        </div>


                        {/* ------------------------------------------
                            BACK TO DASHBOARD
                        ------------------------------------------- */}

                        <button

                            onClick={() =>
                                navigate("/dashboard")
                            }

                            className="flex items-center gap-2 
                                       px-4 py-2 
                                       text-gray-600 
                                       hover:text-blue-600 
                                       hover:bg-blue-50 
                                       rounded-lg 
                                       transition"

                        >

                            <ArrowBackIcon fontSize="small" />

                            <span className="hidden sm:inline">

                                Back to Dashboard

                            </span>

                        </button>

                    </div>

                </div>

            </header>


            {/* ==================================================
                MAIN CONTENT
            ================================================== */}

            <main className="max-w-5xl mx-auto px-6 py-10">


                {/* ==================================================
                    PAGE INTRODUCTION
                ================================================== */}

                <div className="mb-6">

                    <h2 className="text-2xl font-bold text-gray-800">

                        Manage Availability

                    </h2>

                    <p className="text-gray-500 mt-1">

                        Set the days and times when patients can
                        book appointments with you.

                    </p>

                </div>


                {/* ==================================================
                    ALERTS
                ================================================== */}

                {error && (

                    <Alert
                        severity="error"
                        sx={{ mb: 3 }}
                    >

                        {error}

                    </Alert>

                )}


                {message && (

                    <Alert
                        severity="success"
                        sx={{ mb: 3 }}
                    >

                        {message}

                    </Alert>

                )}


                {/* ==================================================
                    ADD AVAILABILITY
                ================================================== */}

                <div className="bg-white rounded-2xl shadow-sm p-7 mb-6">


                    {/* ------------------------------------------
                        CARD HEADER
                    ------------------------------------------- */}

                    <div className="flex items-center gap-3 mb-6">

                        <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">

                            <AccessTimeIcon />

                        </div>


                        <div>

                            <h3 className="text-lg font-semibold text-gray-800">

                                Set Availability

                            </h3>

                            <p className="text-sm text-gray-500">

                                Add a working period to your weekly schedule.

                            </p>

                        </div>

                    </div>


                    <Divider sx={{ mb: 4 }} />


                    {/* ------------------------------------------
                        FORM
                    ------------------------------------------- */}

                    <form
                        onSubmit={handleAddAvailability}
                    >

                        <Grid
                            container
                            spacing={3}
                            alignItems="center"
                        >


                            {/* DAY */}

                            <Grid
                                item
                                xs={12}
                                md={4}
                            >

                                <FormControl fullWidth>

                                    <InputLabel>
                                        Day
                                    </InputLabel>

                                    <Select
                                        value={dayOfWeek}
                                        label="Day"
                                        onChange={(event) =>
                                            setDayOfWeek(
                                                event.target.value
                                            )
                                        }
                                    >

                                        {days.map(day => (

                                            <MenuItem
                                                key={day.value}
                                                value={day.value}
                                            >

                                                {day.label}

                                            </MenuItem>

                                        ))}

                                    </Select>

                                </FormControl>

                            </Grid>


                            {/* START TIME */}

                            <Grid
                                item
                                xs={12}
                                md={3}
                            >

                                <TextField
                                    fullWidth
                                    label="Start Time"
                                    type="time"
                                    value={startTime}
                                    onChange={(event) =>
                                        setStartTime(
                                            event.target.value
                                        )
                                    }
                                    InputLabelProps={{
                                        shrink: true
                                    }}
                                />

                            </Grid>


                            {/* END TIME */}

                            <Grid
                                item
                                xs={12}
                                md={3}
                            >

                                <TextField
                                    fullWidth
                                    label="End Time"
                                    type="time"
                                    value={endTime}
                                    onChange={(event) =>
                                        setEndTime(
                                            event.target.value
                                        )
                                    }
                                    InputLabelProps={{
                                        shrink: true
                                    }}
                                />

                            </Grid>


                            {/* ADD BUTTON */}

                            <Grid
                                item
                                xs={12}
                                md={2}
                            >

                                <Button
                                    type="submit"
                                    fullWidth
                                    variant="contained"
                                    startIcon={
                                        <AddIcon />
                                    }
                                    disabled={saving}
                                    sx={{
                                        height: "56px",
                                        textTransform: "none",
                                        borderRadius: "8px"
                                    }}
                                >

                                    {saving
                                        ? "Adding..."
                                        : "Add"
                                    }

                                </Button>

                            </Grid>

                        </Grid>

                    </form>

                </div>


                {/* ==================================================
                    CURRENT AVAILABILITY
                ================================================== */}

                <div className="bg-white rounded-2xl shadow-sm p-7">


                    {/* ------------------------------------------
                        CARD HEADER
                    ------------------------------------------- */}

                    <div className="flex items-center justify-between mb-6">

                        <div className="flex items-center gap-3">

                            <div className="bg-green-100 text-green-600 p-3 rounded-xl">

                                <CalendarMonthIcon />

                            </div>


                            <div>

                                <h3 className="text-lg font-semibold text-gray-800">

                                    Your Availability

                                </h3>

                                <p className="text-sm text-gray-500">

                                    Your current weekly working schedule

                                </p>

                            </div>

                        </div>


                        <Chip
                            label={`${availability.length} period${
                                availability.length === 1
                                    ? ""
                                    : "s"
                            }`}
                            size="small"
                            color="primary"
                            variant="outlined"
                        />

                    </div>


                    <Divider sx={{ mb: 3 }} />


                    {/* ==================================================
                        NO AVAILABILITY
                    ================================================== */}

                    {availability.length === 0 ? (

                        <div className="bg-gray-50 rounded-xl p-8 text-center">

                            <CalendarMonthIcon
                                className="text-gray-400"
                                sx={{ fontSize: 42 }}
                            />

                            <p className="text-gray-500 mt-3">

                                No availability has been added yet.

                            </p>

                            <p className="text-gray-400 text-sm mt-1">

                                Add your working hours above.

                            </p>

                        </div>

                    ) : (

                        <div className="space-y-3">

                            {availability.map((item) => (

                                <div
                                    key={item.id}
                                    className="flex items-center justify-between 
                                               bg-gray-50 
                                               rounded-xl 
                                               p-4 
                                               border 
                                               border-gray-100"
                                >


                                    {/* ------------------------------------------
                                        DAY + TIME
                                    ------------------------------------------- */}

                                    <div className="flex items-center gap-4">

                                        <div className="bg-blue-100 text-blue-600 p-3 rounded-lg">

                                            <AccessTimeIcon />

                                        </div>


                                        <div>

                                            <p className="font-semibold text-gray-800">

                                                {getDayName(
                                                    item.dayOfWeek
                                                )}

                                            </p>

                                            <p className="text-sm text-gray-500">

                                                {formatTime(
                                                    item.startTime
                                                )}

                                                {" - "}

                                                {formatTime(
                                                    item.endTime
                                                )}

                                            </p>

                                        </div>

                                    </div>


                                    {/* ------------------------------------------
                                        DELETE
                                    ------------------------------------------- */}

                                    <IconButton
                                        onClick={() =>
                                            handleDelete(
                                                item.id
                                            )
                                        }
                                        color="error"
                                        aria-label="Delete availability"
                                    >

                                        <DeleteIcon />

                                    </IconButton>

                                </div>

                            ))}

                        </div>

                    )}

                </div>


                {/* ==================================================
                    INFORMATION
                ================================================== */}

                <div className="bg-white rounded-2xl shadow-sm p-7 mt-6">

                    <div className="flex items-start gap-4">

                        <div className="bg-purple-100 text-purple-600 p-3 rounded-xl">

                            <AccessTimeIcon />

                        </div>


                        <div>

                            <h3 className="text-lg font-semibold text-gray-800">

                                Appointment Slots

                            </h3>

                            <p className="text-sm text-gray-500 mt-1">

                                Patients will be able to select available
                                appointment times based on the working
                                hours you set here.

                            </p>

                            <p className="text-sm text-gray-500 mt-2">

                                Your availability can include multiple
                                periods on the same day, such as
                                9:00 AM - 12:00 PM and 1:00 PM - 4:00 PM.

                            </p>

                        </div>

                    </div>

                </div>

            </main>

        </div>

    );

}


export default DoctorAvailability;