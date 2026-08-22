import { useEffect, useState } from "react";

function Employee() {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Get logged-in user
    const user = JSON.parse(
        localStorage.getItem("user") || "{}"
    );

    const isHR = user.role === "HR";

    const [form, setForm] = useState({
        email: "",
        password: "",
        employeeId: "",
        firstName: "",
        lastName: "",
        phone: "",
        address: "",
        jobTitle: "",
        department: ""
    });

    const token = localStorage.getItem("token");

    // ==========================================
    // LOAD EMPLOYEES
    // ==========================================

    const loadEmployees = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                "http://localhost:3000/api/employees",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Failed to load employees"
                );
            }

            setEmployees(data.employees || []);

        } catch (err) {
            setError(err.message);

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadEmployees();
    }, []);

    // ==========================================
    // FORM CHANGE
    // ==========================================

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // ==========================================
    // CREATE EMPLOYEE
    // ==========================================

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        // Extra frontend protection
        if (!isHR) {
            setError(
                "Only HR can create employees."
            );
            return;
        }

        try {
            const response = await fetch(
                "http://localhost:3000/api/employees",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },

                    body: JSON.stringify(form)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Failed to create employee"
                );
            }

            setSuccess(
                "Employee created successfully."
            );

            // Reset form
            setForm({
                email: "",
                password: "",
                employeeId: "",
                firstName: "",
                lastName: "",
                phone: "",
                address: "",
                jobTitle: "",
                department: ""
            });

            setShowForm(false);

            // Refresh employee list
            await loadEmployees();

        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="dashboard">

            {/* ======================================
                PAGE HEADER
            ====================================== */}

            <div className="page-heading">

                <div>
                    <h1>Employees</h1>

                    <p>
                        Manage your organization's
                        employees.
                    </p>
                </div>

                {/* HR ONLY */}
                {isHR && (
                    <button
                        className="primary-button"
                        onClick={() => {
                            setShowForm(!showForm);
                            setError("");
                            setSuccess("");
                        }}
                    >
                        {showForm
                            ? "Cancel"
                            : "+ Add Employee"}
                    </button>
                )}

            </div>


            {/* ======================================
                SUCCESS MESSAGE
            ====================================== */}

            {success && (
                <div className="success-message">
                    {success}
                </div>
            )}


            {/* ======================================
                ERROR MESSAGE
            ====================================== */}

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}


            {/* ======================================
                ADD EMPLOYEE FORM - HR ONLY
            ====================================== */}

            {isHR && showForm && (

                <div className="welcome-card">

                    <h2>Add Employee</h2>

                    <form onSubmit={handleSubmit}>

                        <div className="form-grid">

                            {/* First Name */}
                            <div className="form-group">

                                <label>
                                    First Name
                                </label>

                                <input
                                    name="firstName"
                                    value={
                                        form.firstName
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    required
                                />

                            </div>


                            {/* Last Name */}
                            <div className="form-group">

                                <label>
                                    Last Name
                                </label>

                                <input
                                    name="lastName"
                                    value={
                                        form.lastName
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    required
                                />

                            </div>


                            {/* Employee ID */}
                            <div className="form-group">

                                <label>
                                    Employee ID
                                </label>

                                <input
                                    name="employeeId"
                                    value={
                                        form.employeeId
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    placeholder="EMP002"
                                    required
                                />

                            </div>


                            {/* Email */}
                            <div className="form-group">

                                <label>
                                    Email
                                </label>

                                <input
                                    type="email"
                                    name="email"
                                    value={
                                        form.email
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    required
                                />

                            </div>


                            {/* Password */}
                            <div className="form-group">

                                <label>
                                    Temporary Password
                                </label>

                                <input
                                    type="password"
                                    name="password"
                                    value={
                                        form.password
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    required
                                />

                            </div>


                            {/* Phone */}
                            <div className="form-group">

                                <label>
                                    Phone
                                </label>

                                <input
                                    name="phone"
                                    value={
                                        form.phone
                                    }
                                    onChange={
                                        handleChange
                                    }
                                />

                            </div>


                            {/* Job Title */}
                            <div className="form-group">

                                <label>
                                    Job Title
                                </label>

                                <input
                                    name="jobTitle"
                                    value={
                                        form.jobTitle
                                    }
                                    onChange={
                                        handleChange
                                    }
                                />

                            </div>


                            {/* Department */}
                            <div className="form-group">

                                <label>
                                    Department
                                </label>

                                <input
                                    name="department"
                                    value={
                                        form.department
                                    }
                                    onChange={
                                        handleChange
                                    }
                                />

                            </div>


                            {/* Address */}
                            <div className="form-group">

                                <label>
                                    Address
                                </label>

                                <input
                                    name="address"
                                    value={
                                        form.address
                                    }
                                    onChange={
                                        handleChange
                                    }
                                />

                            </div>

                        </div>


                        {/* Create Button */}
                        <button
                            type="submit"
                            className="primary-button"
                        >
                            Create Employee
                        </button>

                    </form>

                </div>
            )}


            {/* ======================================
                EMPLOYEE TABLE
            ====================================== */}

            <div className="welcome-card">

                <h2>All Employees</h2>

                {loading ? (

                    <p>
                        Loading employees...
                    </p>

                ) : employees.length === 0 ? (

                    <p>
                        No employees found.
                    </p>

                ) : (

                    <div className="table-container">

                        <table>

                            <thead>

                                <tr>

                                    <th>
                                        Employee ID
                                    </th>

                                    <th>
                                        Name
                                    </th>

                                    <th>
                                        Email
                                    </th>

                                    <th>
                                        Job Title
                                    </th>

                                    <th>
                                        Department
                                    </th>

                                    <th>
                                        Phone
                                    </th>

                                </tr>

                            </thead>


                            <tbody>

                                {employees.map(
                                    (employee) => (

                                        <tr
                                            key={
                                                employee.id
                                            }
                                        >

                                            <td>
                                                {
                                                    employee.employee_id
                                                }
                                            </td>


                                            <td>
                                                {
                                                    employee.first_name
                                                }{" "}
                                                {
                                                    employee.last_name
                                                }
                                            </td>


                                            <td>
                                                {
                                                    employee.email
                                                }
                                            </td>


                                            <td>
                                                {
                                                    employee.job_title ||
                                                    "-"
                                                }
                                            </td>


                                            <td>
                                                {
                                                    employee.department ||
                                                    "-"
                                                }
                                            </td>


                                            <td>
                                                {
                                                    employee.phone ||
                                                    "-"
                                                }
                                            </td>

                                        </tr>

                                    )
                                )}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </div>
    );
}

export default Employee;