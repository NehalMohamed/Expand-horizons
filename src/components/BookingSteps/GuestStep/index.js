// Module overview: first checkout step for visitors without a session (guest email or login).
import React, { useState } from "react";
import { Form } from "react-bootstrap";
import { FaUserSecret, FaSignInAlt } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { registerGuest, resetGuestState } from "../../../redux/Slices/guestSlice";
import PopUp from "../../Shared/popup/PopUp";
import LoadingPage from "../../Loader/LoadingPage";

// Component: asks for an email to continue as guest, or sends the user to login.
const GuestStep = ({ onGuestReady, returnPath }) => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const { loading, error, requireLogin } = useSelector((state) => state.guest);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [showPopup, setShowPopup] = useState(false);

  // Registers (or re-logs) the guest, then lets the checkout continue.
  const handleContinueAsGuest = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError(t("Login.GuestInvalidEmail"));
      return;
    }
    setEmailError("");
    const result = await dispatch(registerGuest(email.trim()));
    if (registerGuest.fulfilled.match(result)) {
      dispatch(resetGuestState());
      onGuestReady();
    } else {
      setShowPopup(true);
    }
  };

  // Sends the user to login and brings them back to the trip page afterwards.
  const goToLogin = () => {
    localStorage.setItem("redirect_after_login", returnPath || "/");
    dispatch(resetGuestState());
    window.location.href = "/signUp";
  };

  const closePopup = () => {
    setShowPopup(false);
    if (requireLogin) {
      goToLogin();
    } else {
      dispatch(resetGuestState());
    }
  };

  return (
    <div className="contact-step">
      <h2 className="contact-title">{t("Login.GuestEmailTitle")}</h2>

      <Form className="contact-details" onSubmit={(e) => e.preventDefault()}>
        <Form.Group className="form-group">
          <Form.Control
            type="email"
            placeholder={t("Login.GuestEmailLabel")}
            value={email}
            className={`form-input ${emailError ? "is-invalid" : ""}`}
            onChange={(e) => {
              setEmail(e.target.value);
              setEmailError("");
            }}
          />
          {emailError && <div className="error-message">{emailError}</div>}
        </Form.Group>

        <div className="disclaimer">{t("Login.GuestEmailHint")}</div>

        <div className="guest-actions">
          <button
            type="button"
            className="payment-btn"
            onClick={handleContinueAsGuest}
            disabled={loading}
          >
            <FaUserSecret />
            {t("Login.ContinueWithEmail")}
          </button>
          <button
            type="button"
            className="payment-btn"
            onClick={goToLogin}
            disabled={loading}
          >
            <FaSignInAlt />
            {t("Login.LoginAsUser")}
          </button>
        </div>
      </Form>

      {loading && <LoadingPage />}
      {showPopup && (
        <PopUp show={showPopup} closeAlert={closePopup} msg={error} type="error" />
      )}
    </div>
  );
};

export default GuestStep;
