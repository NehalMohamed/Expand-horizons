// Module overview: Coordinates the step-based booking checkout experience.
import React, { useState, useEffect } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { Container, Row, Col } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import StepIndicator from '../components/StepIndicator';
import OrderSummary from '../components/OrderSummary';
import PickupStep from '../components/BookingSteps/PickupStep';
import AgreementStep from '../components/BookingSteps/AgreementStep';
import ContactStep from '../components/BookingSteps/ContactStep';
import PaymentStep from '../components/BookingSteps/PaymentStep';
import { clearBookingSummary } from '../redux/Slices/bookingSummarySlice';
import { checkAvailability, resetBookingOperation } from '../redux/Slices/bookingSlice';
import GuestStep from '../components/BookingSteps/GuestStep';
import PopUp from '../components/Shared/popup/PopUp';

// Component entry point for checkout steps and shared booking state handoff.
const BookingPage = () => {
  const { t } = useTranslation();
  const { state } = useLocation();
  const dispatch = useDispatch();

  const [currentStep, setCurrentStep] = useState(1);
  const [tripData, setTripData] = useState(null);
  const [availabilityData, setAvailabilityData] = useState(null);
  const [childAges, setchildAges] = useState(null)
  const [tripCategory, setTripCategory] = useState(1);
  const [pendingBooking, setPendingBooking] = useState(null);
  const [returnPath, setReturnPath] = useState('/');
  const [bookingError, setBookingError] = useState('');
  const [calculationData, setCalculationData] = useState(null);

  useEffect(() => {
    if (state?.trip) {
      setTripData(state.trip);
      setTripCategory(state.trip.trip_category || 1);
    }

    if (state?.pendingBooking) {
      setPendingBooking(state.pendingBooking);
      setReturnPath(state.returnPath || '/');
    }

    if (state?.calculationData) {
      setCalculationData(state.calculationData);
    }

    if (state?.availabilityData) {
      setAvailabilityData(state?.availabilityData);
    }

    if (state?.childAges) {
      setchildAges(state?.childAges);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Clear stale summary data when leaving checkout.
    return () => {
      dispatch(clearBookingSummary());
    };
  }, [state, dispatch]);

  // After the guest is created, create the booking draft with the guest as client.
  const handleGuestReady = async () => {
    const guest = JSON.parse(localStorage.getItem('user'));
    try {
      const result = await dispatch(
        checkAvailability({ ...pendingBooking, client_id: guest?.id })
      ).unwrap();
      setAvailabilityData(result);
      dispatch(resetBookingOperation());
    } catch (err) {
      setBookingError(typeof err === 'string' ? err : err?.message || 'Error');
    }
  };

  // Advances the local step index while respecting trip-type step count.
  const handleNextStep = () => {
    const maxSteps = tripCategory === 3 ? 4 : 3;

    if (currentStep < maxSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  // Maps the current step to the correct component; non-diving trips skip
  // agreement and jump directly to contact/payment flow.
  const renderCurrentStep = () => {
    // Visitors without a session start with the guest/login step.
    if (pendingBooking && !availabilityData) {
      return <GuestStep onGuestReady={handleGuestReady} returnPath={returnPath} />;
    }

    let adjustedStep = currentStep;

    if (tripCategory !== 3 && currentStep > 1) {
      // For non-diving trips, skip the agreement step
      adjustedStep = currentStep + 1;
    }

    switch (adjustedStep) {
      case 1:
        return (
          <PickupStep
            onNext={handleNextStep}
            tripData={tripData}
            availabilityData={availabilityData}
            childAges = {childAges}
          />
        );
      case 2:
        if (tripCategory === 3) {
          return (
            <AgreementStep
              onNext={handleNextStep}
              tripData={tripData}
            />
          );
        } else {
          // For non-diving trips, step 2 should be contact
          return (
            <ContactStep
              onNext={handleNextStep}
              tripData={tripData}
              availabilityData={availabilityData}
              childAges = {childAges}
            />
          );
        }
      case 3:
        if (tripCategory === 3) {
          return (
            <ContactStep
              onNext={handleNextStep}
              tripData={tripData}
              availabilityData={availabilityData}
              childAges = {childAges}
            />
          );
        } else {
         return (
            <ContactStep
              onNext={handleNextStep}
              tripData={tripData}
              availabilityData={availabilityData}
              childAges = {childAges}
            />
          );
        }
      case 4:
      default:
        return null;
    }
  };

  return (
    <div className="booking-page">
      <Container>
        <StepIndicator
          currentStep={currentStep + (pendingBooking ? (availabilityData ? 1 : 0) : 0)}
          tripCategory={tripCategory}
          showAccountStep={!!pendingBooking}
        />

        <Row>
          <Col lg={7}>
            <div className="booking-content">
              {renderCurrentStep()}
            </div>
          </Col>

          <Col lg={5}>
            <OrderSummary
              availabilityData={availabilityData}
              preview={pendingBooking && tripData ? { trip: tripData, booking: pendingBooking, calculation: calculationData } : null}
            />
          </Col>
        </Row>
      </Container>
      {bookingError && (
        <PopUp
          show={!!bookingError}
          closeAlert={() => setBookingError('')}
          msg={bookingError}
          type="error"
        />
      )}
    </div>
  );
};

export default BookingPage;
