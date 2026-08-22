import { NavLink, Outlet, useNavigate } from "react-router-dom";

function Layout() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user"));
    const isHR = user?.role === "HR";

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    return (
        <div className="app-layout">

            {/* Sidebar */}
            <aside className="sidebar">

                {/* Brand */}
                <div className="brand">
                    <div className="brand-logo">
                        D
                    </div>

                    <div>
                        <h2>DayFlow</h2>
                        <span>HRMS</span>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="navigation">

                    <NavLink to="/dashboard">
                        Dashboard
                    </NavLink>

                    {isHR && (
                        <NavLink to="/employees">
                            Employees
                        </NavLink>
                    )}

                    <NavLink to="/attendance">
                        Attendance
                    </NavLink>

                    {!isHR && (
                        <NavLink to="/time-off">
                            Time Off
                        </NavLink>
                    )}

                    {isHR && (
                        <NavLink to="/hr/timeoff">
                            Leave Requests
                        </NavLink>
                    )}

                    {isHR && (
                        <NavLink to="/salary">
                            Salary
                        </NavLink>
                    )}

                </nav>

                {/* Logout */}
                <button
                    className="logout-button"
                    onClick={handleLogout}
                >
                    Logout
                </button>

            </aside>

            {/* Main content */}
            <main className="main-content">

                {/* Top bar */}
                <header className="topbar">

                    <div>
                        <h3>DayFlow HRMS</h3>
                    </div>

                    <div className="user-info">

                        <div className="avatar">
                            {user?.email?.charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <strong>
                                {user?.email}
                            </strong>

                            <span>
                                {user?.role}
                            </span>
                        </div>

                    </div>

                </header>

                {/* Page */}
                <section className="page-content">
                    <Outlet />
                </section>

            </main>

        </div>
    );
}

export default Layout;