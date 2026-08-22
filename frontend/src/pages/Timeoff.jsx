import { useEffect, useState } from "react";

function Timeoff() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        leaveType: "PAID",
        startDate: "",
        endDate: "",
        remarks: ""
    });

    const token = localStorage.getItem("token");

    // ================================
    // LOAD MY TIME OFF REQUESTS
    // ================================

    const loadRequests = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                "http://localhost:3000/api/timeoff/me",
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

            setRequests(data.requests || data.leaves || []);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRequests();
    }, []);

    // ================================
    // FORM CHANGE
    // ================================

    const handleChange = (event) => {
        setForm({
            ...form,
            [event.target.name]: event.target.value
        });
    };

    // ================================
    // SUBMIT REQUEST
    // ================================

    const handleSubmit = async (event) => {
        event.preventDefault();

        setSubmitting(true);
        setMessage("");
        setError("");

        try {
            const response = await fetch(
                "http://localhost:3000/api/timeoff",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(form)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to submit request"
                );
            }

            setMessage(
                "Time off request submitted successfully."
            );

            setForm({
                leaveType: "PAID",
                startDate: "",
                endDate: "",
                remarks: ""
            });

            setShowForm(false);

            await loadRequests();

        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    // ================================
    // FORMAT DATE
    // ================================

    const formatDate = (date) => {
        if (!date) {
            return "-";
        }

        return new Date(`${date}T00:00:00`)
            .toLocaleDateString();
    };

    // ================================
    // STATUS CLASS
    // ================================

    const getStatusClass = (status) => {
        return `timeoff-status ${
            status?.toLowerCase() || ""
        }`;
    };

    return (
        <div className="dashboard">

            {/* Page Heading */}

            <div className="page-heading timeoff-header">

                <div>
                    <h1>Time Off</h1>

                    <p>
                        Manage your leave requests.
                    </p>
                </div>

                <button
                    className="primary-button"
                    onClick={() => {
                        setShowForm(!showForm);
                        setMessage("");
                        setError("");
                    }}
                >
                    {showForm
                        ? "Cancel"
                        : "Request Time Off"}
                </button>

            </div>


            {/* Success Message */}

            {message && (
                <div className="timeoff-success">
                    {message}
                </div>
            )}


            {/* Error Message */}

            {error && (
                <div className="error-message">
                    {error}
                </div>
            )}


            {/* Request Form */}

            {showForm && (
                <div className="welcome-card timeoff-card">

                    <h2>
                        Request Time Off
                    </h2>

                    <form
                        className="timeoff-form"
                        onSubmit={handleSubmit}
                    >

                        {/* Leave Type */}

                        <div className="form-group">

                            <label>
                                Leave Type
                            </label>

                            <select
                                name="leaveType"
                                value={form.leaveType}
                                onChange={handleChange}
                                required
                            >
                                <option value="PAID">
                                    Paid Leave
                                </option>

                                <option value="SICK">
                                    Sick Leave
                                </option>

                                <option value="UNPAID">
                                    Unpaid Leave
                                </option>

                            </select>

                        </div>


                        {/* Dates */}

                        <div className="form-row">

                            <div className="form-group">

                                <label>
                                    Start Date
                                </label>

                                <input
                                    type="date"
                                    name="startDate"
                                    value={form.startDate}
                                    onChange={handleChange}
                                    required
                                />

                            </div>


                            <div className="form-group">

                                <label>
                                    End Date
                                </label>

                                <input
                                    type="date"
                                    name="endDate"
                                    value={form.endDate}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                        </div>


                        {/* Remarks */}

                        <div className="form-group">

                            <label>
                                Remarks
                            </label>

                            <textarea
                                name="remarks"
                                value={form.remarks}
                                onChange={handleChange}
                                placeholder="Add a note..."
                                rows="4"
                            />

                        </div>


                        {/* Submit */}

                        <button
                            type="submit"
                            className="primary-button"
                            disabled={submitting}
                        >
                            {submitting
                                ? "Submitting..."
                                : "Submit Request"}
                        </button>

                    </form>

                </div>
            )}


            {/* Request History */}

            <div className="welcome-card timeoff-card">

                <h2>
                    My Time Off Requests
                </h2>

                {loading ? (

                    <p>
                        Loading requests...
                    </p>

                ) : requests.length === 0 ? (

                    <div className="empty-state">

                        <h3>
                            No time off requests
                        </h3>

                        <p>
                            You haven't submitted any
                            leave requests yet.
                        </p>

                    </div>

                ) : (

                    <div className="table-container">

                        <table>

                            <thead>

                                <tr>
                                    <th>Type</th>
                                    <th>Start Date</th>
                                    <th>End Date</th>
                                    <th>Remarks</th>
                                    <th>Status</th>
                                    <th>Review Comment</th>
                                </tr>

                            </thead>

                            <tbody>

                                {requests.map((request) => (

                                    <tr key={request.id}>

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
                                                className={getStatusClass(
                                                    request.status
                                                )}
                                            >
                                                {request.status}
                                            </span>
                                        </td>

                                        <td>
                                            {request.review_comment || "-"}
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

export default Timeoff;