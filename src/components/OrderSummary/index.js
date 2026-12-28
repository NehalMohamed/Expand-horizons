// Module overview: OrderSummary component and its UI interaction logic.
import React, { useState, useEffect } from "react";
import {
  FaStar,
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaUsers,
  FaIdCard,
  FaMoneyBillWave,
  FaGift,
  FaShoppingCart,
  FaRegCalendarCheck,
  FaPlus,
  FaExchangeAlt,
} from "react-icons/fa";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import {
  getBookingSummary,
  clearRefresh,
} from "../../redux/Slices/bookingSummarySlice";
import LoadingPage from "../Loader/LoadingPage";
import PopUp from "../Shared/popup/PopUp";
import {
  getCompanyCurrencyCode,
  getCurrencySymbol,
} from "../../utils/companyCurrency";

// Component: renders order summary UI and related interactions.
const OrderSummary = ({ availabilityData, preview }) => {
  const [showGiftCode, setShowGiftCode] = useState(false);
  const [giftCode, setGiftCode] = useState("");
  const { t } = useTranslation();

  const dispatch = useDispatch();
  const currentLang =
    useSelector((state) => state.language.currentLang) || "en";
  const { summaryData, loading, error, shouldRefresh } = useSelector(
    (state) => state.bookingSummary,
  );
  const companyCurrencySymbol = getCurrencySymbol(
    summaryData?.currency_code || getCompanyCurrencyCode(),
  );

  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const [popupType, setPopupType] = useState("alert");

  // Fetches booking summary and syncs local state.
  const fetchBookingSummary = () => {
    var bookingId = availabilityData?.idOut;
    if (bookingId) {
      const user = JSON.parse(localStorage.getItem("user"));
      const clientId = user?.id;

      dispatch(
        getBookingSummary({
          booking_id: bookingId,
          client_id: clientId,
          lang_code: currentLang,
        }),
      );
    }
  };

  useEffect(() => {
    fetchBookingSummary();
  }, [availabilityData, dispatch]);

  useEffect(() => {
    if (shouldRefresh) {
      fetchBookingSummary();
      dispatch(clearRefresh()); // Clear the refresh flag after fetching
    }
  }, [shouldRefresh, dispatch]);

  useEffect(() => {
    if (error) {
      setPopupMessage(error || t("bookings.summaryError"));
      setPopupType("alert");
      setShowPopup(true);
    }
  }, [error, t]);

  // Renders stars output.
  const renderStars = (rating) => {
    if (!rating) return null;

    const stars = [];
    const fullStars = Math.floor(rating);

    for (let i = 1; i <= 5; i++) {
      stars.push(
        <FaStar
          key={i}
          className={i <= fullStars ? "star-filled" : "star-empty"}
        />,
      );
    }
    return stars;
  };

  // Event handler for gift code click.
  const handleGiftCodeClick = () => {
    setShowGiftCode(true);
  };

  // Event handler for redeem.
  const handleRedeem = () => {
    // Handle redeem logic here
    //console.log("Redeeming gift code:", giftCode);
    setShowGiftCode(false);
  };

  // Formats date time for display or API payloads.
  const formatDateTime = (dateTimeString) => {
    if (!dateTimeString) return t("bookings.dateToBeConfirmed");
    try {
      const date = new Date(dateTimeString);
      const formattedDate = date.toLocaleDateString(undefined, {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      const formattedTime = date.toLocaleTimeString(undefined, {
        hour: "2-digit",
        minute: "2-digit",
      });
      return `${formattedDate} at ${formattedTime}`;
    } catch (error) {
      return dateTimeString;
    }
  };

  // Returns participants text.
  const getParticipantsText = () => {
    if (!summaryData) return "";

    let text = `${summaryData.total_pax || 0} ${t("bookings.adults")}`;
    if (summaryData.child_num > 0) {
      text += `, ${summaryData.child_num} ${t("bookings.children")}`;
    }
    if (summaryData.infant_num > 0) {
      text += `, ${summaryData.infant_num} ${t("bookings.infants")}`;
    }

    return text;
  };

  // Renders extras output.
  const renderExtras = () => {
    if (!summaryData?.extras || summaryData.extras.length === 0) {
      return null;
    }

    return (
      <>
        {summaryData.extras.map((extra, index) => (
          <div key={extra.id || index} className="detail-item">
            <FaPlus className="detail-icon" />
            <p className="detail-text">
              {extra.extra_count > 1 ? `${extra.extra_count} × ` : ""}{" "}
              {extra.extra_name}
            </p>
          </div>
        ))}
      </>
    );
  };

  // Renders obligatory extras output.
  const renderObligatoryExtras = () => {
    if (
      !summaryData?.extras_obligatory ||
      summaryData.extras_obligatory.length === 0
    ) {
      return null;
    }

    return (
      <>
        {summaryData.extras_obligatory.map((extra, index) => (
          <div key={extra.id || index} className="detail-item">
            <FaPlus className="detail-icon" />
            <p className="detail-text">{extra.extra_name}</p>
          </div>
        ))}
      </>
    );
  };

  const isTwoWayTransfer =
    summaryData?.is_two_way === true && summaryData?.trip_type === 2;

  if (loading) {
    return <LoadingPage />;
  }

  if (!summaryData && preview) {
    //console.log("summaryData ", preview);
    const { trip, booking, calculation } = preview;
    let pax = `${booking.total_pax || 0} ${t("bookings.adults")}`;
    if (booking.child_num > 0) {
      pax += `, ${booking.child_num} ${t("bookings.children")}`;
    }
    return (
      <div className="order-summary-card">
        <div className="order-header">
          <h3>{t("bookings.orderSummary.title")}</h3>
        </div>
        <div className="order-summary-content">
          {(trip.default_img || trip.img_path) && (
            <div className="summary-image">
              <img
                src={trip.default_img || trip.img_path}
                alt={trip.trip_name}
              />
            </div>
          )}
          <div className="summary-content">
            <h4 className="summary-title">{trip.trip_name}</h4>
            <div className="summary-details">
              <div className="detail-item">
                <FaCalendarAlt className="detail-icon" />
                <p className="detail-text">
                  <strong>{t("bookings.tripDate")}:</strong>{" "}
                  {booking.trip_dateStr}
                </p>
              </div>
              <div className="detail-item">
                <FaUsers className="detail-icon" />
                <p className="detail-text">{pax}</p>
              </div>
              {booking.trip_return_dateStr && (
                <div className="detail-item">
                  <FaCalendarAlt className="detail-icon" />
                  <p className="detail-text">
                    <strong>{t("bookings.returnDate")}:</strong>{" "}
                    {booking.trip_return_dateStr}
                  </p>
                </div>
              )}
              {booking.is_two_way && booking.trip_type === 2 && (
                <div className="detail-item">
                  <FaExchangeAlt className="detail-icon" />
                  <p className="detail-text">{t("booking.twoWayTransfer")}</p>
                </div>
              )}
              <div className="detail-item">
                <FaMoneyBillWave className="detail-icon" />
                <p className="detail-text">{t("bookings.resevePay")}</p>
              </div>
            </div>
            {calculation && (
              <div className="total-section">
                {calculation.unit_count > 0 && (
                  <>
                    <div className="total-row">
                      <span className="total-label">
                        {t("bookings.orderSummary.UnitCount")}
                      </span>
                      <span className="total-price">
                        {calculation.unit_count}
                      </span>
                    </div>
                    <hr />
                  </>
                )}
                {calculation.total_adult_price > 0 && (
                  <>
                    <div className="total-row">
                      <span className="total-label">
                        {t("bookings.orderSummary.TripPrice")}
                      </span>
                      <span className="total-price">
                        {calculation.total_adult_price}
                      </span>
                    </div>
                    <hr />
                  </>
                )}
                {calculation.total_child_price > 0 && (
                  <>
                    <div className="total-row">
                      <span className="total-label">
                        {t("bookings.orderSummary.ChildsPrice")}
                      </span>
                      <span className="total-price">
                        {calculation.total_child_price}
                      </span>
                    </div>
                    <hr />
                  </>
                )}
                <div className="total-row">
                  <span className="total-label">
                    {t("bookings.orderSummary.total")}
                  </span>
                  <span className="total-price">
                    {calculation.final_price} {companyCurrencySymbol}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!summaryData) {
    return (
      <div className="order-summary-card">
        <div className="order-header">
          <h3>{t("bookings.orderSummary.title")}</h3>
        </div>
        <div className="order-summary-content">
          <div className="text-center text-muted p-4">
            {t("bookings.noSummaryData")}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="order-summary-card">
        <div className="order-header">
          <h3>{t("bookings.orderSummary.title")}</h3>
        </div>

        <div className="order-summary-content">
          <div className="summary-image">
            <img
              src={summaryData.default_img}
              alt={summaryData.trip_name}
              loading="lazy"
              decoding="async"
            />
          </div>

          <div className="summary-content">
            <h4 className="summary-title">{summaryData.trip_name}</h4>

            <div className="rating-section">
              <div className="stars">
                {renderStars(summaryData.review_rate)}
              </div>
              <span className="rating-value">{summaryData.review_rate}</span>
            </div>

            <div className="summary-details">
              {summaryData.pickup_address && (
                <div className="detail-item">
                  <FaMapMarkerAlt className="detail-icon" />
                  <p className="detail-text">{summaryData.pickup_address}</p>
                </div>
              )}

              {/* Trip Date */}
              <div className="detail-item">
                <FaCalendarAlt className="detail-icon" />
                <p className="detail-text">
                  <strong>{t("bookings.tripDate")}:</strong>{" "}
                  {summaryData.trip_datestr}
                </p>
              </div>

              {summaryData.trip_return_datestr && (
                <div className="detail-item">
                  <FaCalendarAlt className="detail-icon" />
                  <p className="detail-text">
                    <strong>{t("bookings.returnDate")}:</strong>{" "}
                    {summaryData.trip_return_datestr}
                  </p>
                </div>
              )}

              <div className="detail-item">
                <FaUsers className="detail-icon" />
                <p className="detail-text">{getParticipantsText()}</p>
              </div>

              {/* Two-way Transfer Display */}
              {isTwoWayTransfer && (
                <div className="detail-item">
                  <FaExchangeAlt className="detail-icon" />
                  <p className="detail-text">{t("booking.twoWayTransfer")}</p>
                </div>
              )}

              <div className="detail-item">
                <FaIdCard className="detail-icon" />
                <p className="detail-text">{summaryData.booking_status}</p>
              </div>

              {summaryData.cancelation_policy && (
                <div className="detail-item">
                  <FaRegCalendarCheck className="detail-icon" />
                  <p className="detail-text">
                    {summaryData.cancelation_policy}
                  </p>
                </div>
              )}

              {renderExtras()}

              {renderObligatoryExtras()}

              <div className="detail-item">
                <FaMoneyBillWave className="detail-icon" />
                <p className="detail-text">{t("bookings.resevePay")}</p>
              </div>
            </div>

            <div className="total-section">
              <div className="total-row">
                <span className="total-label">
                  {t("bookings.orderSummary.TripPrice")}
                </span>
                <span className="total-price">
                  {" "}
                  {summaryData.unit_price} (
                  {summaryData.pricing_type == 2 ? "Per Unit" : "Per Pax"})
                </span>
              </div>
              <hr />
              {summaryData.unit_count > 0 ? (
                <>
                  <div className="total-row">
                    <span className="total-label">
                      {t("bookings.orderSummary.UnitCount")}
                    </span>
                    <span className="total-price">
                      {summaryData.unit_count}
                    </span>
                  </div>
                  <hr />
                </>
              ) : null}

              {summaryData.childs_price > 0 ? (
                <>
                  <div className="total-row">
                    <span className="total-label">
                      {t("bookings.orderSummary.ChildsPrice")}
                    </span>
                    <span className="total-price">
                      {summaryData.childs_price}
                    </span>
                  </div>
                  <hr />
                </>
              ) : null}
              <div className="total-row">
                <span className="total-label">
                  {t("bookings.orderSummary.total")}
                </span>
                <span className="total-price">
                  {summaryData.total_price
                    ? `${summaryData.total_price} ${companyCurrencySymbol}`
                    : `0 ${companyCurrencySymbol}`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Error Popup */}
      {showPopup && (
        <PopUp
          show={showPopup}
          closeAlert={() => setShowPopup(false)}
          msg={popupMessage}
          type={popupType}
          showConfirmButton={true}
        />
      )}
    </>
  );
};

export default OrderSummary;
