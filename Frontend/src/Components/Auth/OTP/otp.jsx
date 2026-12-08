
import { useState, useEffect, useRef } from "react";
import AdminLogin from "../LogIn/login.jsx";
import {
  requestPasswordReset,
  resendAdminOtp,
  verifyAdminOtp,
} from "../../../API/adminApi.js";
import "./otp.css";

const OTPVerification = ({ children }) => {
  return <div className="otp-page">{children}</div>;
};

// Breadcrumb
OTPVerification.Breadcrumb = () => (
  <div className="otp-breadcrumb">
    <span>Admin</span>
    <span>/</span>
    <strong>Authentication &amp; Security</strong>
  </div>
);

// Email Badge
OTPVerification.EmailBadge = ({ email }) => {
  const [name, domain] = email.split("@");
  const maskedEmail = `${name?.slice(0, 1)}***@${domain}`;

  return (
    <div className="otp-email-badge">
      <span>✉</span>
      <strong>{maskedEmail}</strong>
    </div>
  );
};

// OTP Inputs
OTPVerification.Inputs = ({ otp, setOtp, inputRefs, disabled }) => {
  const handleChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;

    const updated = [...otp];
    updated[index] = value;
    setOtp(updated);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();

    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pasted) return;

    const updated = Array(6).fill("");

    pasted.split("").forEach((digit, index) => {
      updated[index] = digit;
    });

    setOtp(updated);
    inputRefs.current[Math.min(pasted.length, 5)]?.focus();
  };

  return (
    <div className="otp-input-container">
      {otp.map((digit, index) => (
        <input
          key={index}
          ref={(el) => (inputRefs.current[index] = el)}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={1}
          value={digit}
          disabled={disabled}
          onChange={(e) => handleChange(e.target.value, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          onPaste={handlePaste}
          aria-label={`OTP digit ${index + 1}`}
        />
      ))}
    </div>
  );
};

// Timer
OTPVerification.Timer = ({ seconds }) => {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return (
    <p className="otp-timer">
      Code expires in{" "}
      <strong>
        {String(minutes).padStart(2, "0")}:
        {String(remaining).padStart(2, "0")}
      </strong>
    </p>
  );
};

// Security Message
OTPVerification.SecurityMessage = () => (
  <div className="otp-security-message">
    <span className="security-icon">♢</span>
    <span className="security-divider"></span>
    <p>Never share your verification code.</p>
  </div>
);

// OTP Form
OTPVerification.Form = function OTPForm({
  email = "",
  demoMode = false,
  onVerify,
  onResend,
  onChangeEmail,
  onBack,
}) {
  const [otp, setOtp] = useState(Array(6).fill(""));
  const [seconds, setSeconds] = useState(299);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editEmail, setEditEmail] = useState(false);
  const [currentEmail, setCurrentEmail] = useState(email);
  const [newEmail, setNewEmail] = useState(email);

  const inputRefs = useRef([]);

  // Countdown
  useEffect(() => {
    if (seconds <= 0) return;

    const timer = setTimeout(() => {
      setSeconds((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [seconds]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  // Verify OTP
  const handleVerify = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (otp.join("").length !== 6) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }

    if (seconds === 0) {
      setError("OTP expired. Please resend a new code.");
      return;
    }

    setLoading(true);

    try {
      if (onVerify) {
        await onVerify(otp.join(""), currentEmail);
      } else {
        await verifyAdminOtp(currentEmail, otp.join(""));
      }

      setSuccess("OTP verified successfully!");
    } catch (err) {
      setError(err.message || "Invalid OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResend = async () => {
    if (seconds > 0 || resending) return;

    setError("");
    setSuccess("");
    setResending(true);

    try {
      if (onResend) {
        await onResend(currentEmail);
      } else {
        await resendAdminOtp(currentEmail);
      }

      setOtp(Array(6).fill(""));
      setSeconds(299);
      inputRefs.current[0]?.focus();
      setSuccess("A new verification code has been sent.");
    } catch (err) {
      setError(err.message || "Unable to resend OTP.");
    } finally {
      setResending(false);
    }
  };

  // Change Email
  const handleChangeEmail = async (e) => {
    e.preventDefault();

    if (!AdminLogin.validateEmailAddress(newEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      if (onChangeEmail) {
        await onChangeEmail(newEmail.trim().toLowerCase());
      } else {
        await requestPasswordReset(newEmail.trim().toLowerCase());
      }

      setEditEmail(false);
      setCurrentEmail(newEmail.trim().toLowerCase());
      setOtp(Array(6).fill(""));
      setSeconds(299);
      setSuccess("Verification code sent to your new email.");
      setError("");
    } catch (err) {
      setError(err.message || "Unable to change email.");
    }
  };

  return (
    <section className="otp-card">
      <button
        type="button"
        className="otp-back-button"
        onClick={onBack}
      >
        ← Back to forgot password
      </button>

      <div className="otp-heading">
        <h1>OTP Verification</h1>
        <p>Enter the 6-digit code sent to your email.</p>
      </div>

      <OTPVerification.EmailBadge email={currentEmail} />
      {demoMode && (
        <p className="otp-demo-notice" role="note">
          Development demo: the code is printed in the browser console.
        </p>
      )}

      {editEmail ? (
        <form className="otp-email-edit" onSubmit={handleChangeEmail}>
          <label htmlFor="new-email">New email address</label>
          <input
            id="new-email"
            type="email"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            required
          />

          <div className="otp-email-actions">
            <button type="button" onClick={() => setEditEmail(false)}>
              Cancel
            </button>
            <button type="submit">Update Email</button>
          </div>
        </form>
      ) : (
        <>
          <form onSubmit={handleVerify}>
            <OTPVerification.Inputs
              otp={otp}
              setOtp={(value) => {
                setOtp(value);
                setError("");
                setSuccess("");
              }}
              inputRefs={inputRefs}
              disabled={loading}
            />

            <OTPVerification.Timer seconds={seconds} />

            {error && <p className="otp-error">{error}</p>}
            {success && <p className="otp-success">{success}</p>}

            <button
              type="submit"
              className="otp-verify-button"
              disabled={loading || seconds === 0}
            >
              {loading ? "Verifying..." : "Verify Code"}
            </button>
          </form>

          <div className="otp-resend-section">
            <p>
              Didn’t receive the code?{" "}
              <button
                type="button"
                className="otp-resend-link"
                disabled={seconds > 0 || resending}
                onClick={handleResend}
              >
                {resending ? "Sending..." : "Resend code"}
              </button>
            </p>

            <button
              type="button"
              className="change-email-link"
              onClick={() => {
                setEditEmail(true);
                setError("");
                setSuccess("");
              }}
            >
              Change email address
            </button>
          </div>
        </>
      )}

      <OTPVerification.SecurityMessage />
    </section>
  );
};

// Content
OTPVerification.Content = ({ children }) => (
  <main className="otp-main-content">
    <OTPVerification.Breadcrumb />
    {children}
  </main>
);

export default OTPVerification;
