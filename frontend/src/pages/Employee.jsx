import { useEffect, useState } from "react";

function Employee() {
    const user = JSON.parse(
        localStorage.getItem("user") || "{}"
    );

    const isHR = user.role === "HR";
    const token = localStorage.getItem("token");

    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showForm, setShowForm] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [credentials, setCredentials] =
        useState(null);

    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        address: "",
        jobTitle: "",
        department: ""
    });


    const loadEmployees = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                "http://localhost:3000/api/employees",
                {
                    headers: {
                        Authorization:
                            `Bearer ${token}`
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

            setEmployees(
                data.employees || []
            );

        } catch (err) {
            setError(err.message);

        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        loadEmployees();
    }, []);


    const handleChange = (event) => {
        setForm({
            ...form,
            [event.target.name]:
                event.target.value
        });
    };


    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");
        setCredentials(null);

        try {

            const response = await fetch(
                "http://localhost:3000/api/employees",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json",

                        Authorization:
                            `Bearer ${token}`
                    },

                    body: JSON.stringify(form)
                }
            );


            const data =
                await response.json();


            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Failed to create employee"
                );
            }


            setSuccess(
                "Employee created successfully."
            );


            setCredentials({
                employeeId:
                    data.employee.employeeId,

                email:
                    data.employee.email,

                password:
                    data.temporaryPassword
            });


            setForm({
                firstName: "",
                lastName: "",
                email: "",
                phone: "",
                address: "",
                jobTitle: "",
                department: ""
            });


            setShowForm(false);

            await loadEmployees();

        } catch (err) {

            setError(err.message);
        }
    };


    const copyCredentials = async () => {

        if (!credentials) return;

        const text =
`DayFlow Employee Credentials

Employee ID: ${credentials.employeeId}
Email: ${credentials.email}
Temporary Password: ${credentials.password}

Please change your password after first login.`;

        await navigator.clipboard.writeText(text);

        setSuccess(
            "Credentials copied to clipboard."
        );
    };


    if (!isHR) {
        return (
            <div className="dashboard">
                <div className="error-message">
                    Access denied.
                </div>
            </div>
        );
    }


    return (
        <div className="dashboard">

            <div className="page-heading">

                <div>
                    <h1>Employees</h1>

                    <p>
                        Manage employees and
                        their accounts.
                    </p>
                </div>

                <button
                    className="primary-button"
                    onClick={() => {
                        setShowForm(
                            !showForm
                        );

                        setError("");
                        setSuccess("");
                        setCredentials(null);
                    }}
                >
                    {showForm
                        ? "Cancel"
                        : "+ Add Employee"}
                </button>

            </div>


            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}


            {success && (
                <div className="success-message">
                    {success}
                </div>
            )}


            {/* GENERATED CREDENTIALS */}

            {credentials && (
                <div
                    className="welcome-card"
                    style={{
                        border:
                            "2px solid #c84de3",
                        marginBottom: "24px"
                    }}
                >

                    <h2>
                        Employee Created
                    </h2>

                    <p>
                        Save these credentials.
                        The employee will be
                        required to change the
                        password on first login.
                    </p>


                    <div className="credential-box">

                        <div>
                            <strong>
                                Employee ID
                            </strong>

                            <span>
                                {credentials.employeeId}
                            </span>
                        </div>


                        <div>
                            <strong>
                                Email
                            </strong>

                            <span>
                                {credentials.email}
                            </span>
                        </div>


                        <div>
                            <strong>
                                Temporary Password
                            </strong>

                            <span>
                                {credentials.password}
                            </span>
                        </div>

                    </div>


                    <button
                        className="primary-button"
                        onClick={copyCredentials}
                    >
                        Copy Credentials
                    </button>

                </div>
            )}


            {/* ADD EMPLOYEE FORM */}

            {showForm && (
                <div className="welcome-card">

                    <h2>
                        Create Employee
                    </h2>

                    <p>
                        Employee ID and temporary
                        password will be generated
                        automatically.
                    </p>


                    <form
                        onSubmit={handleSubmit}
                    >

                        <div className="form-grid">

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


                            <div className="form-group">
                                <label>
                                    Employee Email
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


                        <button
                            type="submit"
                            className="primary-button"
                        >
                            Create Employee
                        </button>

                    </form>

                </div>
            )}


            {/* EMPLOYEE LIST */}

            <div className="welcome-card">

                <h2>
                    All Employees
                </h2>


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