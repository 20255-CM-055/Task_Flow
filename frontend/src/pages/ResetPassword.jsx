
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../services/api";

function ResetPassword() {
    const location = useLocation();
    const navigate = useNavigate();

    const email = location.state?.email || "";

    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [otpVerified, setOtpVerified] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        try {
            setLoading(true);

            const response = await API.post("/auth/verify-reset-otp", {
                email,
                otp
            });

            setOtpVerified(true);
            setMessage(response.data.message);

        } catch (err) {
            setError(
                err.response?.data?.message || "OTP verification failed."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");

        try {
            setLoading(true);

            const response = await API.post("/auth/reset-password", {
                email,
                newPassword
            });

            setMessage(response.data.message);

            setTimeout(() => {
                navigate("/login");
            }, 1500);

        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to reset password."
            );
        } finally {
            setLoading(false);
        }
    };

    if (!email) {
        return (
            <div className="auth-container">
                <div className="auth-card">
                    <p>Please start from the Forgot Password page.</p>
                    <button onClick={() => navigate("/forgot-password")}>
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h1>Reset Password</h1>
                <p>Reset password for {email}</p>

                {!otpVerified ? (
                    <form onSubmit={handleVerifyOTP}>
                        <label>Enter OTP</label>
                        <input
                            type="text"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            placeholder="Enter 6-digit OTP"
                            maxLength="6"
                            required
                        />

                        <button type="submit" disabled={loading}>
                            {loading ? "Verifying..." : "Verify OTP"}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleResetPassword}>
                        <label>New Password</label>
                        <input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Enter new password"
                            minLength="8"
                            required
                        />

                        <button type="submit" disabled={loading}>
                            {loading ? "Resetting..." : "Reset Password"}
                        </button>
                    </form>
                )}

                {error && <p className="error-message">{error}</p>}
                {message && <p>{message}</p>}
            </div>
        </div>
    );
}

export default ResetPassword;
