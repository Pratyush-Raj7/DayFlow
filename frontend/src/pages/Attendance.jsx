import { useEffect, useState } from "react";

function Attendance() {
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const token = localStorage.getItem("token");

    const loadAttendance = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                "http://localhost:3000/api/attendance/me",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to load attendance"
                );
            }

            setAttendance(data.attendance || []);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAttendance();
    }, []);

    // ================================
    // CHECK IN
    // ================================

    const handleCheckIn = async () => {
        try {
            setActionLoading(true);
            setError("");
            setMessage("");

            const response = await fetch(
                "http://localhost:3000/api/attendance/check-in",
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Check-in failed"
                );
            }

            setMessage("Checked in successfully.");

            await loadAttendance();

        } catch (err) {
            setError(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    // ================================
    // CHECK OUT
    // ================================

    const handleCheckOut = async () => {
        try {
            setActionLoading(true);
            setError("");
            setMessage("");

            const response = await fetch(
                "http://localhost:3000/api/attendance/check-out",
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Check-out failed"
                );
            }

            setMessage("Checked out successfully.");

            await loadAttendance();

        } catch (err) {
            setError(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    // ================================
    // DATE
    // ================================

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(`${date}T00:00:00`)
            .toLocaleDateString();
    };

    // ================================
    // TIME
    // ================================

    const formatTime = (time) => {
        if (!time) return "-";

        return new Date(time).toLocaleTimeString(
            [],
            {
                hour: "2-digit",
                minute: "2-digit"
            }
        );
    };

    // Today's attendance
    const today = new Date()
        .toISOString()
        .split("T")[0];

    const todayAttendance = attendance.find(
        (record) => record.date === today
    );

    const checkedIn =
        todayAttendance?.check_in;

    const checkedOut =
        todayAttendance?.check_out;

    return (
        <div className="dashboard">

            {/* Heading */}

            <div className="page-heading">
                <h1>Attendance</h1>

                <p>
                    Track your daily attendance
                    and working hours.
                </p>
            </div>


            {/* Messages */}

            {message && (
                <div className="timeoff-success">
                    {message}
                </div>
            )}

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}


            {/* Today's Attendance */}

            <div className="welcome-card attendance-today">

                <div>
                    <h2>
                        Today's Attendance
                    </h2>

                    <p>
                        {today}
                    </p>
                </div>


                <div className="attendance-actions">

                    {!checkedIn && (
                        <button
                            className="success-button"
                            onClick={handleCheckIn}
                            disabled={actionLoading}
                        >
                            {actionLoading
                                ? "Processing..."
                                : "Check In"}
                        </button>
                    )}


                    {checkedIn && !checkedOut && (
                        <button
                            className="primary-button"
                            onClick={handleCheckOut}
                            disabled={actionLoading}
                        >
                            {actionLoading
                                ? "Processing..."
                                : "Check Out"}
                        </button>
                    )}


                    {checkedIn && checkedOut && (
                        <span className="attendance-complete">
                            Attendance Completed
                        </span>
                    )}

                </div>

            </div>


            {/* Today's Summary */}

            {todayAttendance && (
                <div className="dashboard-grid">

                    <div className="dashboard-card">
                        <h3>Status</h3>

                        <p>
                            {todayAttendance.status}
                        </p>
                    </div>

                    <div className="dashboard-card">
                        <h3>Check In</h3>

                        <p>
                            {formatTime(
                                todayAttendance.check_in
                            )}
                        </p>
                    </div>

                    <div className="dashboard-card">
                        <h3>Check Out</h3>

                        <p>
                            {formatTime(
                                todayAttendance.check_out
                            )}
                        </p>
                    </div>

                </div>
            )}


            {/* Attendance History */}

            <div className="welcome-card">

                <h2>
                    Attendance History
                </h2>

                {loading ? (

                    <p>
                        Loading attendance...
                    </p>

                ) : attendance.length === 0 ? (

                    <div className="empty-state">

                        <h3>
                            No attendance records
                        </h3>

                        <p>
                            Your attendance records
                            will appear here.
                        </p>

                    </div>

                ) : (

                    <div className="table-container">

                        <table>

                            <thead>

                                <tr>
                                    <th>Date</th>
                                    <th>Check In</th>
                                    <th>Check Out</th>
                                    <th>Status</th>
                                </tr>

                            </thead>

                            <tbody>

                                {attendance.map(
                                    (record) => (

                                    <tr key={record.id}>

                                        <td>
                                            {formatDate(
                                                record.date
                                            )}
                                        </td>

                                        <td>
                                            {formatTime(
                                                record.check_in
                                            )}
                                        </td>

                                        <td>
                                            {formatTime(
                                                record.check_out
                                            )}
                                        </td>

                                        <td>
                                            <span
                                                className={`timeoff-status ${
                                                    record.status.toLowerCase()
                                                }`}
                                            >
                                                {record.status}
                                            </span>
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </div>
    );
}

export default Attendance;