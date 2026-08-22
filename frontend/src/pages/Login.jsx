import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

const API_URL = "http://localhost:3000/api/auth";

function Login() {
    const navigate = useNavigate();

    const [mode, setMode] = useState("login");

    // Login
    const [loginEmail, setLoginEmail] = useState("");
    const [loginPassword, setLoginPassword] = useState("");

    // Create employee
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [employeeEmail, setEmployeeEmail] = useState("");
    const [phone, setPhone] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [createdEmployee, setCreatedEmployee] = useState(null);

    // --------------------------------------------------
    // LOGIN
    // --------------------------------------------------

    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await fetch(
                `${API_URL}/login`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: loginEmail.trim(),
                        password: loginPassword
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Login failed"
                );
            }

            // Save authentication
            localStorage.setItem(
                "token",
                data.token
            );

            localStorage.setItem(
                "user",
                JSON.stringify(data.user)
            );

            // First-login password change
            if (
                data.user?.role === "EMPLOYEE" &&
                data.user?.mustChangePassword
            ) {
                navigate("/change-password");
                return;
            }

            navigate("/dashboard");

        } catch (err) {
            console.error("LOGIN ERROR:", err);

            if (
                err.name === "TypeError" &&
                err.message === "Failed to fetch"
            ) {
                setError(
                    "Unable to connect to DayFlow server. Make sure the backend is running on port 3000."
                );
            } else {
                setError(
                    err.message || "Login failed"
                );
            }
        } finally {
            setLoading(false);
        }
    };


    // --------------------------------------------------
    // CREATE EMPLOYEE
    // --------------------------------------------------

    const handleCreateEmployee = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");
        setCreatedEmployee(null);
        setLoading(true);

        try {
            const token =
                localStorage.getItem("token");

            if (!token) {
                throw new Error(
                    "You must be logged in as HR to create an employee."
                );
            }

            const user =
                JSON.parse(
                    localStorage.getItem("user") || "null"
                );

            if (user?.role !== "HR") {
                throw new Error(
                    "Only HR can create employee accounts."
                );
            }

            const response = await fetch(
                `${API_URL}/create-employee`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        firstName: firstName.trim(),
                        lastName: lastName.trim(),
                        email: employeeEmail.trim(),
                        phone: phone.trim()
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Failed to create employee"
                );
            }

            setCreatedEmployee({
                employeeId: data.employeeId,
                temporaryPassword:
                    data.temporaryPassword
            });

            setSuccess(
                "Employee account created successfully."
            );

            // Clear form
            setFirstName("");
            setLastName("");
            setEmployeeEmail("");
            setPhone("");

        } catch (err) {
            console.error(
                "CREATE EMPLOYEE ERROR:",
                err
            );

            if (
                err.name === "TypeError" &&
                err.message === "Failed to fetch"
            ) {
                setError(
                    "Unable to connect to DayFlow server. Make sure the backend is running on port 3000."
                );
            } else {
                setError(
                    err.message ||
                    "Failed to create employee"
                );
            }
        } finally {
            setLoading(false);
        }
    };


    // --------------------------------------------------
    // SWITCH MODE
    // --------------------------------------------------

    const switchMode = (newMode) => {
        setMode(newMode);
        setError("");
        setSuccess("");
        setCreatedEmployee(null);
    };


    // --------------------------------------------------
    // LOGOUT / CHANGE ACCOUNT
    // --------------------------------------------------

    const handleChangeAccount = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setMode("login");
        setLoginEmail("");
        setLoginPassword("");
        setError("");
        setSuccess("");
        setCreatedEmployee(null);
    };


    return (
        <div className="login-page">

            <div className="login-card">

                {/* --------------------------------------- */}
                {/* HEADER */}
                {/* --------------------------------------- */}

                <div className="login-header">

                    <div className="login-logo">
                        D
                    </div>

                    <h1>DayFlow</h1>

                    <p>
                        Human Resource Management System
                    </p>

                </div>


                {/* --------------------------------------- */}
                {/* TABS */}
                {/* --------------------------------------- */}

                <div className="auth-tabs">

                    <button
                        type="button"
                        className={
                            mode === "login"
                                ? "auth-tab active"
                                : "auth-tab"
                        }
                        onClick={() =>
                            switchMode("login")
                        }
                    >
                        Sign In
                    </button>

                    <button
                        type="button"
                        className={
                            mode === "signup"
                                ? "auth-tab active"
                                : "auth-tab"
                        }
                        onClick={() =>
                            switchMode("signup")
                        }
                    >
                        Sign Up
                    </button>

                </div>


                {/* --------------------------------------- */}
                {/* ERROR */}
                {/* --------------------------------------- */}

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}


                {/* --------------------------------------- */}
                {/* SUCCESS */}
                {/* --------------------------------------- */}

                {success && (
                    <div className="success-message">
                        {success}
                    </div>
                )}


                {/* ======================================= */}
                {/* LOGIN */}
                {/* ======================================= */}

                {mode === "login" && (

                    <form
                        className="auth-form"
                        onSubmit={handleLogin}
                    >

                        <div className="form-title">
                            <h2>Welcome back</h2>

                            <p>
                                Sign in to your DayFlow account
                            </p>
                        </div>


                        <div className="form-group">

                            <label>
                                Email or Employee ID
                            </label>

                            <input
                                type="text"
                                value={loginEmail}
                                onChange={(e) =>
                                    setLoginEmail(
                                        e.target.value
                                    )
                                }
                                placeholder="Enter email or employee ID"
                                required
                            />

                        </div>


                        <div className="form-group">

                            <label>
                                Password
                            </label>

                            <input
                                type="password"
                                value={loginPassword}
                                onChange={(e) =>
                                    setLoginPassword(
                                        e.target.value
                                    )
                                }
                                placeholder="Enter password"
                                required
                            />

                        </div>


                        <button
                            type="submit"
                            className="primary-button"
                            disabled={loading}
                        >
                            {loading
                                ? "Signing in..."
                                : "Sign In"}
                        </button>


                        <p className="switch-text">

                            Don't have an account?

                            <button
                                type="button"
                                onClick={() =>
                                    switchMode("signup")
                                }
                            >
                                Sign Up
                            </button>

                        </p>

                    </form>
                )}


                {/* ======================================= */}
                {/* SIGN UP / CREATE EMPLOYEE */}
                {/* ======================================= */}

                {mode === "signup" && (

                    <form
                        className="auth-form"
                        onSubmit={
                            handleCreateEmployee
                        }
                    >

                        <div className="form-title">

                            <h2>
                                Create Employee
                            </h2>

                            <p>
                                HR can create a new employee
                                account
                            </p>

                        </div>


                        {/* -------------------------------- */}
                        {/* HR NOTICE */}
                        {/* -------------------------------- */}

                        <div className="hr-notice">

                            <strong>
                                HR access required
                            </strong>

                            <span>
                                You must already be signed
                                in as HR to create an
                                employee account.
                            </span>

                        </div>


                        <div className="form-row">

                            <div className="form-group">

                                <label>
                                    First Name
                                </label>

                                <input
                                    type="text"
                                    value={firstName}
                                    onChange={(e) =>
                                        setFirstName(
                                            e.target.value
                                        )
                                    }
                                    placeholder="First name"
                                    required
                                />

                            </div>


                            <div className="form-group">

                                <label>
                                    Last Name
                                </label>

                                <input
                                    type="text"
                                    value={lastName}
                                    onChange={(e) =>
                                        setLastName(
                                            e.target.value
                                        )
                                    }
                                    placeholder="Last name"
                                    required
                                />

                            </div>

                        </div>


                        <div className="form-group">

                            <label>
                                Employee Email
                            </label>

                            <input
                                type="email"
                                value={employeeEmail}
                                onChange={(e) =>
                                    setEmployeeEmail(
                                        e.target.value
                                    )
                                }
                                placeholder="employee@company.com"
                                required
                            />

                        </div>


                        <div className="form-group">

                            <label>
                                Phone
                                <span className="optional">
                                    Optional
                                </span>
                            </label>

                            <input
                                type="tel"
                                value={phone}
                                onChange={(e) =>
                                    setPhone(
                                        e.target.value
                                    )
                                }
                                placeholder="Phone number"
                            />

                        </div>


                        <div className="password-notice">

                            <span className="notice-icon">
                                🔐
                            </span>

                            <div>

                                <strong>
                                    Password generated automatically
                                </strong>

                                <p>
                                    DayFlow will generate a
                                    secure temporary password.
                                    The employee will be required
                                    to change it on first login.
                                </p>

                            </div>

                        </div>


                        <button
                            type="submit"
                            className="primary-button"
                            disabled={loading}
                        >
                            {loading
                                ? "Creating employee..."
                                : "Create Employee"}
                        </button>


                        {/* -------------------------------- */}
                        {/* GENERATED CREDENTIALS */}
                        {/* -------------------------------- */}

                        {createdEmployee && (

                            <div className="credentials-card">

                                <div className="credentials-header">

                                    <div>
                                        ✓
                                    </div>

                                    <div>
                                        <h3>
                                            Employee Created
                                        </h3>

                                        <p>
                                            Save these credentials
                                            securely.
                                        </p>
                                    </div>

                                </div>


                                <div className="credential-item">

                                    <span>
                                        Employee ID
                                    </span>

                                    <strong>
                                        {
                                            createdEmployee
                                                .employeeId
                                        }
                                    </strong>

                                </div>


                                <div className="credential-item">

                                    <span>
                                        Temporary Password
                                    </span>

                                    <strong>
                                        {
                                            createdEmployee
                                                .temporaryPassword
                                        }
                                    </strong>

                                </div>


                                <p className="credential-warning">

                                    ⚠ The employee must change
                                    this password after their
                                    first login.

                                </p>

                            </div>

                        )}


                        <p className="switch-text">

                            Already have an account?

                            <button
                                type="button"
                                onClick={() =>
                                    switchMode("login")
                                }
                            >
                                Sign In
                            </button>

                        </p>


                        {/* If someone isn't HR */}
                        <button
                            type="button"
                            className="secondary-button"
                            onClick={
                                handleChangeAccount
                            }
                        >
                            Change HR Account
                        </button>

                    </form>
                )}

            </div>

        </div>
    );
}

export default Login;