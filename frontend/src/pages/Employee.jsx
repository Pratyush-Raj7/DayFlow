import { useNavigate } from "react-router-dom";

function Employee() {
    const navigate = useNavigate();

    const employees = [
        {
            id: 1,
            name: "John Doe",
            email: "john@dayflow.com",
            role: "EMPLOYEE",
            status: "Present"
        },
        {
            id: 2,
            name: "Jane Smith",
            email: "jane@dayflow.com",
            role: "EMPLOYEE",
            status: "Present"
        },
        {
            id: 3,
            name: "Robert Brown",
            email: "robert@dayflow.com",
            role: "EMPLOYEE",
            status: "Absent"
        },
        {
            id: 4,
            name: "Emily Davis",
            email: "emily@dayflow.com",
            role: "EMPLOYEE",
            status: "Present"
        }
    ];

    return (
        <div className="employees-page">

            <h1>Employees</h1>

            <p className="page-subtitle">
                View employee information and profiles.
            </p>

            <div className="employees-toolbar">

                <button className="employee-filter active">
                    All
                </button>

                <input
                    type="text"
                    placeholder="Search employees..."
                />

            </div>

            <div className="employee-grid">

                {employees.map((employee) => (

                    <div
                        key={employee.id}
                        className="employee-card"
                        onClick={() =>
                            navigate(`/employees/${employee.id}`)
                        }
                    >

                        <div className="employee-card-top">

                            <div className="employee-avatar">
                                {employee.name.charAt(0)}
                            </div>

                            <span
                                className={`status-dot ${
                                    employee.status === "Present"
                                        ? "present"
                                        : "absent"
                                }`}
                            />

                        </div>

                        <h3>{employee.name}</h3>

                        <p>{employee.email}</p>

                        <span className="employee-role">
                            {employee.role}
                        </span>

                        <div className="employee-status">
                            {employee.status}
                        </div>

                    </div>

                ))}

            </div>

        </div>
    );
}

export default Employee;