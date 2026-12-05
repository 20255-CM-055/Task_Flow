
import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import API from "../services/api";

function VerifyOTP() {
    const location = useLocation();
    const navigate = useNavigate();

    const [email, setEmail] = useState(
        location.state?.email || ""
    );
    const [otp, setOtp] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");
        setLoading(true);

        try {
            const response = await API.post("/auth/verify-email", {
                email,
                otp
            });

            setMessage(response.data.message);

            setTimeout(() => {
                navigate("/login");
            }, 1500);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "OTP verification failed."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleResendOTP = async () => {
        setError("");
        setMessage("");

        try {
            const response = await API.post("/auth/resend-otp", {
                email
            });

            setMessage(response.data.message);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to resend OTP."
            );
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <h1>Verify Your Email</h1>

                <p className="auth-subtitle">
                    Enter the six-digit OTP sent to your email.
                </p>

                {message && (
                    <p className="success-message">{message}</p>
                )}

                {error && (
                    <p className="error-message">{error}</p>
                )}

                <form onSubmit={handleSubmit}>
                    <label>Email Address</label>

                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label>Verification Code</label>

                    <input
                        type="text"
                        placeholder="Enter 6-digit OTP"
                        value={otp}
                        onChange={(e) =>
                            setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                        }
                        maxLength="6"
                        required
                    />

                    <button
                        type="submit"
                        disabled={loading || otp.length !== 6}
                    >
                        {loading ? "Verifying..." : "Verify Email"}
                    </button>
                </form>

                <button
                    type="button"
                    className="resend-button"
                    onClick={handleResendOTP}
                >
                    Resend OTP
                </button>

                <p className="auth-footer">
                    Already verified?{" "}
                    <Link to="/login">Sign in</Link>
                </p>
            </div>
        </div>
    );
}

export default VerifyOTP;
