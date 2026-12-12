// Module overview: TripDetailsPage feature logic and route-level wiring.
import React, { useState, useEffect } from "react";
import { useParams, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchTripDetails,
  clearTripDetails,
  fetchTripPricesDetails,
} from "../redux/Slices/tripDetailsSlice";
import Gallery from "../components/Gallery";
import BookingInfo from "../components/BookingInfo";
import BookingSelection from "../components/BookingSelection";
import FlightItinerary from "../components/FlightItinerary";
import Reviews from "../components/Reviews";
import TourDetails from "../components/TourDetails";
import CityCarousel from "../components/CityCarousel";
import LoadingPage from "../components/Loader/LoadingPage";
import PopUp from "../components/Shared/popup/PopUp";
import { getCompanyCurrencyCode } from "../utils/companyCurrency";

// Component entry point for TripDetailsPage.
const TripDetailsPage = () => {
  const { route } = useParams();
  const { state } = useLocation();
  const dispatch = useDispatch();
  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const [popupType, setPopupType] = useState("error");

  const { tripData, loading, error, TripPricesData } = useSelector(
    (state) => state.tripDetails,
  );

  const currentLang =
    useSelector((state) => state.language.currentLang) || "en";

  const [user, setUser] = useState({});
  const [tripState, setTripState] = useState(null);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user") || "{}");
    setUser(userData);
  }, []);

  // Store location state in localStorage when component mounts
  useEffect(() => {
    if (state) {
      localStorage.setItem("tripDetailsState", JSON.stringify(state));

      setTripState(state);
    } else {
      const savedState = localStorage.getItem("tripDetailsState");
      if (savedState) {
        setTripState(JSON.parse(savedState));
      }
    }
  }, [state]);

  // Clean up localStorage when component unmounts
  useEffect(() => {
    return () => {
      localStorage.removeItem("tripDetailsState");
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [tripState]);

  useEffect(() => {
    if (error) {
      setPopupMessage(error);
      setPopupType("error");
      setShowPopup(true);
    }
  }, [error]);

  useEffect(() => {
    fetchTripDetailsData();
    fetchTripPricesDetailsData();
    return () => {
      dispatch(clearTripDetails());
    };
  }, [route, currentLang, user.id, tripState]);

  // Fetches trip details data and syncs local state.
  const fetchTripDetailsData = () => {
    if (!tripState) return;

    const params = {
      trip_id: tripState?.tripId,
      lang_code: currentLang,
      currency_code: getCompanyCurrencyCode(),
      client_id: user?.id || "",
      trip_type: tripState?.trip_type,
    };

    dispatch(fetchTripDetails(params));
  };

  // Fetches trip prices details data and syncs local state.
  const fetchTripPricesDetailsData = () => {
    if (!tripState) return;

    dispatch(fetchTripPricesDetails(tripState?.tripId));
  };

  // Function to refresh trip details (call this after wishlist/review actions)
  const refreshTripDetails = () => {
    fetchTripDetailsData();
    fetchTripPricesDetailsData();
  };

  return (
    <>
      <Gallery tripData={tripData} refreshTripDetails={refreshTripDetails} />
      <BookingInfo tripData={tripData} />
      <BookingSelection tripData={tripData} />
      <FlightItinerary tripData={tripData} />
      <TourDetails tripData={tripData} TripPricesData={TripPricesData} />
      <Reviews tripData={tripData} refreshTripDetails={refreshTripDetails} />
      <CityCarousel />

      {/* Show loading page during wishlist operation */}
      {loading && <LoadingPage />}

      {showPopup && (
        <PopUp
          show={showPopup}
          closeAlert={() => setShowPopup(false)}
          msg={popupMessage}
          type={popupType}
          autoClose={false}
          showConfirmButton={false}
        />
      )}
    </>
  );
};

export default TripDetailsPage;
