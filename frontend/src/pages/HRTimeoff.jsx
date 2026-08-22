import { useEffect, useState } from "react";

function HRTimeoff() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [processingId, setProcessingId] = useState(null);

    const token = localStorage.getItem("token");

    const loadRequests = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                "http://localhost:3000/api/timeoff/all",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to load time off requests"
                );
            }

            setRequests(data.requests || []);

        } catch (err) {
            console.error("TIME OFF ERROR:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRequests();
    }, []);

    const updateRequest = async (id, action) => {
        try {
            setProcessingId(id);
            setError("");
            setMessage("");

            const response = await fetch(
                `http://localhost:3000/api/timeoff/${id}/${action}`,
                {
                    method: "PUT",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        comment:
                            action === "approve"
                                ? "Approved by HR"
                                : "Rejected by HR"
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || `Failed to ${action} request`
                );
            }

            setMessage(
                action === "approve"
                    ? "Time off request approved."
                    : "Time off request rejected."
            );

            await loadRequests();

        } catch (err) {
            console.error("UPDATE TIME OFF ERROR:", err);
            setError(err.message);
        } finally {
            setProcessingId(null);
        }
    };

    const getStatusClass = (status) => {
        if (status === "APPROVED") {
            return "status-approved";
        }

        if (status === "REJECTED") {
            return "status-rejected";
        }

        return "status-pending";
    };

    return (
        <div className="dashboard">

            <div className="page-heading">
                <h1>Time Off</h1>
                <p>
                    Review and manage employee leave requests.
                </p>
            </div>

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {message && (
                <div className="success-message">
                    {message}
                </div>
            )}

            <div className="welcome-card">

                <h2>Employee Time Off Requests</h2>

                {loading ? (
                    <p>Loading requests...</p>
                ) : requests.length === 0 ? (
                    <div className="empty-state">
                        <h3>No time off requests</h3>
                        <p>
                            There are currently no employee
                            leave requests.
                        </p>
                    </div>
                ) : (
                    <div className="table-container">

                        <table>

                            <thead>
                                <tr>
                                    <th>Employee</th>
                                    <th>Email</th>
                                    <th>Leave Type</th>
                                    <th>Start Date</th>
                                    <th>End Date</th>
                                    <th>Remarks</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>

                                {requests.map((request) => (

                                    <tr key={request.id}>

                                        <td>
                                            {request.first_name}{" "}
                                            {request.last_name}
                                        </td>

                                        <td>
                                            {request.email}
                                        </td>

                                        <td>
                                            {request.leave_type}
                                        </td>

                                        <td>
                                            {request.start_date}
                                        </td>

                                        <td>
                                            {request.end_date}
                                        </td>

                                        <td>
                                            {request.remarks || "-"}
                                        </td>

                                        <td>
                                            <span
                                                className={getStatusClass(
                                                    request.status
                                                )}
                                            >
                                                {request.status}
                                            </span>
                                        </td>

                                        <td>

                                            {request.status ===
                                            "PENDING" ? (
                                                <div className="action-buttons">

                                                    <button
                                                        onClick={() =>
                                                            updateRequest(
                                                                request.id,
                                                                "approve"
                                                            )
                                                        }
                                                        disabled={
                                                            processingId ===
                                                            request.id
                                                        }
                                                    >
                                                        {processingId ===
                                                        request.id
                                                            ? "Processing..."
                                                            : "Approve"}
                                                    </button>

                                                    <button
                                                        onClick={() =>
                                                            updateRequest(
                                                                request.id,
                                                                "reject"
                                                            )
                                                        }
                                                        disabled={
                                                            processingId ===
                                                            request.id
                                                        }
                                                    >
                                                        Reject
                                                    </button>

                                                </div>
                                            ) : (
                                                <span>
                                                    Reviewed
                                                </span>
                                            )}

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

export default HRTimeoff;