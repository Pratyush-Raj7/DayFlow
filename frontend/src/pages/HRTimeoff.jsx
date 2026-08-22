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
                "http://localhost:3000/api/timeoff",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to load requests"
                );
            }

            setRequests(data.leaves || data.requests || []);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRequests();
    }, []);

    const reviewRequest = async (id, status) => {
        const comment = window.prompt(
            `Enter a review comment for this ${status.toLowerCase()} request:`
        );

        if (comment === null) {
            return;
        }

        try {
            setProcessingId(id);
            setError("");
            setMessage("");

            const response = await fetch(
                `http://localhost:3000/api/timeoff/${id}/review`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        status,
                        reviewComment: comment
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to review request"
                );
            }

            setMessage(
                `Leave request ${status.toLowerCase()} successfully.`
            );

            await loadRequests();

        } catch (err) {
            setError(err.message);
        } finally {
            setProcessingId(null);
        }
    };

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(`${date}T00:00:00`)
            .toLocaleDateString();
    };

    return (
        <div className="dashboard">

            <div className="page-heading">
                <h1>Time Off Requests</h1>

                <p>
                    Review and manage employee leave requests.
                </p>
            </div>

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

            <div className="welcome-card">

                <h2>
                    Employee Requests
                </h2>

                {loading ? (

                    <p>
                        Loading requests...
                    </p>

                ) : requests.length === 0 ? (

                    <div className="empty-state">

                        <h3>
                            No leave requests
                        </h3>

                        <p>
                            There are currently no employee
                            time off requests.
                        </p>

                    </div>

                ) : (

                    <div className="table-container">

                        <table>

                            <thead>

                                <tr>
                                    <th>Employee</th>
                                    <th>Email</th>
                                    <th>Type</th>
                                    <th>Start</th>
                                    <th>End</th>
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
                                            {formatDate(
                                                request.start_date
                                            )}
                                        </td>

                                        <td>
                                            {formatDate(
                                                request.end_date
                                            )}
                                        </td>

                                        <td>
                                            {request.remarks || "-"}
                                        </td>

                                        <td>
                                            <span
                                                className={`timeoff-status ${
                                                    request.status?.toLowerCase()
                                                }`}
                                            >
                                                {request.status}
                                            </span>
                                        </td>

                                        <td>

                                            {request.status ===
                                                "PENDING" ? (

                                                <div className="hr-actions">

                                                    <button
                                                        className="success-button"
                                                        disabled={
                                                            processingId ===
                                                            request.id
                                                        }
                                                        onClick={() =>
                                                            reviewRequest(
                                                                request.id,
                                                                "APPROVED"
                                                            )
                                                        }
                                                    >
                                                        Approve
                                                    </button>

                                                    <button
                                                        className="danger-button"
                                                        disabled={
                                                            processingId ===
                                                            request.id
                                                        }
                                                        onClick={() =>
                                                            reviewRequest(
                                                                request.id,
                                                                "REJECTED"
                                                            )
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