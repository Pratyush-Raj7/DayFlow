function Dashboard() {
    const user = JSON.parse(localStorage.getItem("user"));

    const isHR = user?.role === "HR";

    return (
        <div className="dashboard">

            <div className="page-heading">
                <div>
                    <h1>Dashboard</h1>
                    <p>
                        Welcome back to DayFlow.
                    </p>
                </div>
            </div>

            <div className="welcome-card">
                <h2>
                    Welcome, {user?.email}
                </h2>

                <p>
                    You are logged in as{" "}
                    <strong>{user?.role}</strong>.
                </p>
            </div>

            <div className="dashboard-grid">

                <div className="dashboard-card">
                    <h3>Employees</h3>
                    <p>
                        Manage employee information
                        and profiles.
                    </p>
                </div>

                <div className="dashboard-card">
                    <h3>Attendance</h3>
                    <p>
                        View your attendance and
                        working hours.
                    </p>
                </div>

                <div className="dashboard-card">
                    <h3>Time Off</h3>
                    <p>
                        Manage leave requests
                        and time off.
                    </p>
                </div>

                {isHR && (
                    <div className="dashboard-card">
                        <h3>Salary</h3>
                        <p>
                            Manage employee salary
                            information.
                        </p>
                    </div>
                )}

            </div>

        </div>
    );
}

export default Dashboard;