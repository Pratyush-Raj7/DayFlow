import { useEffect, useState } from "react";

function HRAttendance() {
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const token = localStorage.getItem("token");

    const loadAttendance = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                "http://localhost:3000/api/attendance/all",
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

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(`${date}T00:00:00`)
            .toLocaleDateString();
    };

    const formatTime = (time) => {
        if (!time) return "-";

        return new Date(time).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    return (
        <div className="dashboard">

            <div className="page-heading">
                <h1>Attendance</h1>
                <p>
                    View employee attendance records.
                </p>
            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            <div className="welcome-card">

                <h2>Employee Attendance</h2>

                {loading ? (
                    <p>Loading attendance...</p>
                ) : attendance.length === 0 ? (
                    <div className="empty-state">
                        <h3>No attendance records</h3>
                        <p>
                            Employee attendance will
                            appear here.
                        </p>
                    </div>
                ) : (
                    <div className="table-container">

                        <table>

                            <thead>
                                <tr>
                                    <th>Employee ID</th>
                                    <th>Employee</th>
                                    <th>Email</th>
                                    <th>Date</th>
                                    <th>Check In</th>
                                    <th>Check Out</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {attendance.map((record) => (
                                    <tr key={record.id}>

                                        <td>
                                            {record.employee_id}
                                        </td>

                                        <td>
                                            {record.first_name}{" "}
                                            {record.last_name}
                                        </td>

                                        <td>
                                            {record.email}
                                        </td>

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

export default HRAttendance;