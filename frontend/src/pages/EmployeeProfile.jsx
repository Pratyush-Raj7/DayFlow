import { useNavigate, useParams } from "react-router-dom";

function EmployeeProfile() {
    const { id } = useParams();
    const navigate = useNavigate();

    const employees = [
        {
            id: 1,
            name: "John Doe",
            email: "john@dayflow.com",
            role: "EMPLOYEE",
            company: "DayFlow",
            department: "Engineering",
            manager: "HR Admin",
            phone: "+91 9876543210",
            status: "Present"
        },
        {
            id: 2,
            name: "Jane Smith",
            email: "jane@dayflow.com",
            role: "EMPLOYEE",
            company: "DayFlow",
            department: "Design",
            manager: "HR Admin",
            phone: "+91 9876543211",
            status: "Present"
        },
        {
            id: 3,
            name: "Robert Brown",
            email: "robert@dayflow.com",
            role: "EMPLOYEE",
            company: "DayFlow",
            department: "Finance",
            manager: "HR Admin",
            phone: "+91 9876543212",
            status: "Absent"
        },
        {
            id: 4,
            name: "Emily Davis",
            email: "emily@dayflow.com",
            role: "EMPLOYEE",
            company: "DayFlow",
            department: "Marketing",
            manager: "HR Admin",
            phone: "+91 9876543213",
            status: "Present"
        }
    ];

    const employee = employees.find(
        (item) => item.id === Number(id)
    );

    if (!employee) {
        return (
            <div className="empty-state">
                <h2>Employee not found</h2>

                <button
                    className="primary-button"
                    onClick={() => navigate("/employees")}
                >
                    Back to Employees
                </button>
            </div>
        );
    }

    return (
        <div className="employee-profile-page">

            <button
                className="back-button"
                onClick={() => navigate("/employees")}
            >
                ← Back to Employees
            </button>

            <div className="profile-header">

                <div className="profile-avatar">
                    {employee.name.charAt(0)}
                </div>

                <div>
                    <h1>{employee.name}</h1>

                    <p>
                        {employee.role}
                    </p>
                </div>

                <span
                    className={`profile-status ${
                        employee.status === "Present"
                            ? "present"
                            : "absent"
                    }`}
                >
                    {employee.status}
                </span>

            </div>

            <div className="profile-card">

                <h2>Employee Information</h2>

                <div className="profile-grid">

                    <div>
                        <label>Full Name</label>
                        <p>{employee.name}</p>
                    </div>

                    <div>
                        <label>Email</label>
                        <p>{employee.email}</p>
                    </div>

                    <div>
                        <label>Role</label>
                        <p>{employee.role}</p>
                    </div>

                    <div>
                        <label>Company</label>
                        <p>{employee.company}</p>
                    </div>

                    <div>
                        <label>Department</label>
                        <p>{employee.department}</p>
                    </div>

                    <div>
                        <label>Manager</label>
                        <p>{employee.manager}</p>
                    </div>

                    <div>
                        <label>Phone</label>
                        <p>{employee.phone}</p>
                    </div>

                </div>

            </div>

        </div>
    );
}

export default EmployeeProfile;