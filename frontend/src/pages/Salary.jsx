import { useEffect, useState } from "react";

function Salary() {
    const user = JSON.parse(
        localStorage.getItem("user") || "{}"
    );

    const token = localStorage.getItem("token");

    const [salaries, setSalaries] = useState([]);
    const [salary, setSalary] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [editingEmployee, setEditingEmployee] = useState(null);

    const [form, setForm] = useState({
        basicSalary: "",
        allowances: "",
        deductions: "",
        effectiveFrom: ""
    });

    const isHR = user.role === "HR";

    const loadSalary = async () => {
        try {
            setLoading(true);
            setError("");

            const url = isHR
                ? "http://localhost:3000/api/salary/all"
                : "http://localhost:3000/api/salary/me";

            const response = await fetch(url, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to load salary"
                );
            }

            if (isHR) {
                setSalaries(data.salaries || []);
            } else {
                setSalary(data.salary);
            }

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadSalary();
    }, []);

    const openEdit = (employee) => {
        setEditingEmployee(employee);

        setForm({
            basicSalary: employee.basic_salary || "",
            allowances: employee.allowances || "",
            deductions: employee.deductions || "",
            effectiveFrom: employee.effective_from || ""
        });
    };

    const handleChange = (event) => {
        setForm({
            ...form,
            [event.target.name]: event.target.value
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            setError("");

            const response = await fetch(
                `http://localhost:3000/api/salary/${editingEmployee.id}`,
                {
                    method: "PUT",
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
                    data.message || "Failed to update salary"
                );
            }

            setEditingEmployee(null);

            setForm({
                basicSalary: "",
                allowances: "",
                deductions: "",
                effectiveFrom: ""
            });

            await loadSalary();

        } catch (err) {
            setError(err.message);
        }
    };

    const money = (value) => {
        return Number(value || 0).toLocaleString(
            undefined,
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }
        );
    };

    if (loading) {
        return (
            <div className="dashboard">
                <h1>Salary</h1>
                <p>Loading salary information...</p>
            </div>
        );
    }

    return (
        <div className="dashboard">

            <div className="page-heading">
                <div>
                    <h1>Salary</h1>

                    <p>
                        {isHR
                            ? "Manage employee salary structures."
                            : "View your salary information."
                        }
                    </p>
                </div>
            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {/* ================= HR ================= */}

            {isHR && (
                <div className="welcome-card">

                    <h2>Employee Salaries</h2>

                    {salaries.length === 0 ? (
                        <p>No employees found.</p>
                    ) : (
                        <div className="salary-table-wrapper">

                            <table className="salary-table">

                                <thead>
                                    <tr>
                                        <th>Employee</th>
                                        <th>Department</th>
                                        <th>Basic</th>
                                        <th>Allowances</th>
                                        <th>Deductions</th>
                                        <th>Net Salary</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {salaries.map((employee) => (
                                        <tr key={employee.id}>

                                            <td>
                                                <strong>
                                                    {employee.first_name}{" "}
                                                    {employee.last_name}
                                                </strong>

                                                <br />

                                                <small>
                                                    {employee.employee_id}
                                                </small>
                                            </td>

                                            <td>
                                                {employee.department || "-"}
                                            </td>

                                            <td>
                                                {money(employee.basic_salary)}
                                            </td>

                                            <td>
                                                {money(employee.allowances)}
                                            </td>

                                            <td>
                                                {money(employee.deductions)}
                                            </td>

                                            <td>
                                                <strong>
                                                    {money(employee.net_salary)}
                                                </strong>
                                            </td>

                                            <td>
                                                <button
                                                    className="primary-button"
                                                    onClick={() =>
                                                        openEdit(employee)
                                                    }
                                                >
                                                    Edit Salary
                                                </button>
                                            </td>

                                        </tr>
                                    ))}

                                </tbody>

                            </table>

                        </div>
                    )}

                </div>
            )}

            {/* ================= EMPLOYEE ================= */}

            {!isHR && salary && (
                <div className="welcome-card">

                    <h2>My Salary</h2>

                    <div className="salary-details">

                        <div>
                            <span>Employee ID</span>
                            <strong>
                                {salary.employee_id}
                            </strong>
                        </div>

                        <div>
                            <span>Job Title</span>
                            <strong>
                                {salary.job_title || "-"}
                            </strong>
                        </div>

                        <div>
                            <span>Department</span>
                            <strong>
                                {salary.department || "-"}
                            </strong>
                        </div>

                        <div>
                            <span>Basic Salary</span>
                            <strong>
                                {money(salary.basic_salary)}
                            </strong>
                        </div>

                        <div>
                            <span>Allowances</span>
                            <strong>
                                {money(salary.allowances)}
                            </strong>
                        </div>

                        <div>
                            <span>Deductions</span>
                            <strong>
                                {money(salary.deductions)}
                            </strong>
                        </div>

                        <div className="salary-net">
                            <span>Net Salary</span>
                            <strong>
                                {money(salary.net_salary)}
                            </strong>
                        </div>

                        <div>
                            <span>Effective From</span>
                            <strong>
                                {salary.effective_from || "-"}
                            </strong>
                        </div>

                    </div>

                </div>
            )}

            {/* ================= EDIT FORM ================= */}

            {isHR && editingEmployee && (
                <div className="salary-modal">

                    <div className="salary-modal-content">

                        <h2>
                            Edit Salary
                        </h2>

                        <p>
                            {editingEmployee.first_name}{" "}
                            {editingEmployee.last_name}
                        </p>

                        <form onSubmit={handleSubmit}>

                            <label>
                                Basic Salary
                            </label>

                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                name="basicSalary"
                                value={form.basicSalary}
                                onChange={handleChange}
                                required
                            />

                            <label>
                                Allowances
                            </label>

                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                name="allowances"
                                value={form.allowances}
                                onChange={handleChange}
                            />

                            <label>
                                Deductions
                            </label>

                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                name="deductions"
                                value={form.deductions}
                                onChange={handleChange}
                            />

                            <label>
                                Effective From
                            </label>

                            <input
                                type="date"
                                name="effectiveFrom"
                                value={form.effectiveFrom}
                                onChange={handleChange}
                            />

                            <div className="salary-form-actions">

                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={() =>
                                        setEditingEmployee(null)
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="primary-button"
                                >
                                    Save Salary
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}

        </div>
    );
}

export default Salary;