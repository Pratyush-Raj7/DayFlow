import { useEffect, useState } from "react";

function Attendance() {
    const user = JSON.parse(localStorage.getItem("user"));

    const [today, setToday] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");

    const getResponse = async (response) => {
        const text = await response.text();

        let data;

        try {
            data = text ? JSON.parse(text) : {};
        } catch {
            throw new Error(
                `Server returned an invalid response (${response.status})`
            );
        }

        if (!response.ok) {
            throw new Error(
                data.message || `Request failed (${response.status})`
            );
        }

        return data;
    };

    const loadAttendance = async () => {
        try {
            setLoading(true);
            setError("");

            if (user?.role === "HR") {
                const response = await fetch(
                    "http://localhost:3000/api/attendance/all",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await getResponse(response);

                setHistory(data.attendance || []);
                return;
            }

            const response = await fetch(
                "http://localhost:3000/api/attendance/me",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await getResponse(response);

            const records = data.attendance || [];

            setHistory(records);

            const todayDate = new Date()
                .toISOString()
                .split("T")[0];

            const todayRecord = records.find(
                (record) => record.date === todayDate
            );

            setToday(todayRecord || null);

        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAttendance();
    }, []);

    const checkIn = async () => {
        try {
            setActionLoading(true);
            setError("");

            const response = await fetch(
                "http://localhost:3000/api/attendance/check-in",
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            );

            await getResponse(response);

            await loadAttendance();

        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    const checkOut = async () => {
        try {
            setActionLoading(true);
            setError("");

            const response = await fetch(
                "http://localhost:3000/api/attendance/check-out",
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            );

            await getResponse(response);

            await loadAttendance();

        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    const formatTime = (value) => {
        if (!value) return "—";

        return new Date(value).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const formatDate = (value) => {
        if (!value) return "—";

        return new Date(value + "T00:00:00").toLocaleDateString();
    };

    if (loading) {
        return (
            <div className="attendance-page">
                <h1>Attendance</h1>
                <p>Loading attendance...</p>
            </div>
        );
    }

    return (
        <div className="attendance-page">

            <div className="attendance-header">
                <div>
                    <h1>Attendance</h1>
                    <p>
                        {user?.role === "HR"
                            ? "View employee attendance records."
                            : "Track your daily attendance and working hours."}
                    </p>
                </div>
            </div>

            {error && (
                <div className="attendance-error">
                    {error}
                </div>
            )}

            {/* ================= EMPLOYEE VIEW ================= */}

            {user?.role !== "HR" && (
                <>
                    <div className="today-attendance-card">

                        <div>
                            <h2>Today's Attendance</h2>

                            <p className="attendance-date">
                                {new Date().toLocaleDateString([], {
                                    weekday: "long",
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric"
                                })}
                            </p>
                        </div>

                        <div className="attendance-status">
                            {!today && (
                                <span className="status-badge not-checked">
                                    NOT CHECKED IN
                                </span>
                            )}

                            {today && !today.check_out && (
                                <span className="status-badge working">
                                    WORKING
                                </span>
                            )}

                            {today?.check_out && (
                                <span className="status-badge completed">
                                    COMPLETED
                                </span>
                            )}
                        </div>

                    </div>

                    <div className="attendance-grid">

                        <div className="attendance-card">
                            <h3>Status</h3>
                            <strong>
                                {today?.status || "NOT PRESENT"}
                            </strong>
                        </div>

                        <div className="attendance-card">
                            <h3>Check In</h3>
                            <strong>
                                {formatTime(today?.check_in)}
                            </strong>
                        </div>

                        <div className="attendance-card">
                            <h3>Check Out</h3>
                            <strong>
                                {formatTime(today?.check_out)}
                            </strong>
                        </div>

                    </div>

                    {/* ACTION BUTTONS */}

                    {!today && (
                        <div className="attendance-action-card">
                            <h2>Start Your Workday</h2>
                            <p>
                                Check in when you start working.
                            </p>

                            <button
                                className="attendance-button"
                                onClick={checkIn}
                                disabled={actionLoading}
                            >
                                {actionLoading
                                    ? "Checking In..."
                                    : "Check In"}
                            </button>
                        </div>
                    )}

                    {today && !today.check_out && (
                        <div className="attendance-action-card">
                            <h2>You're currently checked in</h2>

                            <p>
                                Checked in at{" "}
                                <strong>
                                    {formatTime(today.check_in)}
                                </strong>
                            </p>

                            <button
                                className="checkout-button"
                                onClick={checkOut}
                                disabled={actionLoading}
                            >
                                {actionLoading
                                    ? "Checking Out..."
                                    : "Check Out"}
                            </button>
                        </div>
                    )}

                    {today?.check_out && (
                        <div className="attendance-complete">
                            Attendance completed for today.
                        </div>
                    )}

                    {/* Employee should NOT see history */}
                </>
            )}

            {/* ================= HR VIEW ================= */}

            {user?.role === "HR" && (
                <div className="attendance-history-card">

                    <div className="history-header">
                        <div>
                            <h2>Attendance History</h2>
                            <p>
                                Employee attendance records
                            </p>
                        </div>
                    </div>

                    {history.length === 0 ? (
                        <div className="empty-state">
                            No attendance records found.
                        </div>
                    ) : (
                        <div className="attendance-table-wrapper">
                            <table className="attendance-table">

                                <thead>
                                    <tr>
                                        <th>Employee</th>
                                        <th>Email</th>
                                        <th>Date</th>
                                        <th>Check In</th>
                                        <th>Check Out</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {history.map((record) => (
                                        <tr key={record.id}>

                                            <td>
                                                <strong>
                                                    {record.first_name}{" "}
                                                    {record.last_name}
                                                </strong>
                                            </td>

                                            <td>
                                                {record.email}
                                            </td>

                                            <td>
                                                {formatDate(record.date)}
                                            </td>

                                            <td>
                                                {formatTime(record.check_in)}
                                            </td>

                                            <td>
                                                {formatTime(record.check_out)}
                                            </td>

                                            <td>
                                                <span className="table-status">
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
            )}

        </div>
    );
}

export default Attendance;