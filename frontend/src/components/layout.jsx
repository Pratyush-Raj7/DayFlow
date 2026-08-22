import { NavLink, Outlet, useNavigate } from "react-router-dom";

function Layout() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user"));

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    return (
        <div className="app-layout">
            
            {/* Sidebar */}
            <aside className="sidebar">

                <div className="brand">
                    <div className="brand-logo">
                        D
                    </div>

                    <div>
                        <h2>DayFlow</h2>
                        <span>HRMS</span>
                    </div>
                </div>

                <nav className="navigation">

                    <NavLink to="/dashboard">
                        Dashboard
                    </NavLink>

                    <NavLink to="/employees">
                        Employees
                    </NavLink>

                    <NavLink to="/attendance">
                        Attendance
                    </NavLink>

                    <NavLink to="/time-off">
                        Time Off
                    </NavLink>

                    {user?.role === "HR" && (
                        <NavLink to="/salary">
                            Salary
                        </NavLink>
                    )}

                </nav>

                <button
                    className="logout-button"
                    onClick={handleLogout}
                >
                    Logout
                </button>

            </aside>

            {/* Main content */}
            <main className="main-content">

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

                <section className="page-content">
                    <Outlet />
                </section>

            </main>

        </div>
    );
}

export default Layout;