// Module overview: ContactStep component and its UI interaction logic.
import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Form } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import PhoneInput from 'react-phone-number-input';
import { useDispatch, useSelector } from 'react-redux';
import { checkAvailability } from '../../../redux/Slices/bookingSlice';
import { confirmBooking } from '../../../redux/Slices/confirmSlice';
import { fetchProfile, fetchBookingContactInfo } from '../../../redux/Slices/profileSlice';
import BookingModal from '../../Shared/BookingModal';
import PopUp from '../../Shared/popup/PopUp';
import LoadingPage from '../../Loader/LoadingPage';

// Component: renders contact step UI and related interactions.
const ContactStep = ({ onNext, tripData, availabilityData, childAges}) => {
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user"));

    const { profileData, bookingContactInfo, loading: profileLoading } = useSelector((state) => state.profile);
    const currentLang = useSelector((state) => state.language.currentLang) || "en";
    const { summaryData } = useSelector((state) => state.bookingSummary);
    const { loading: bookingLoading, error: bookingError } = useSelector((state) => state.booking);
    const { loading: extrasLoading, error: extrasError } = useSelector((state) => state.extras);
    const { loading: confirmLoading, error: confirmError, success: confirmSuccess, confirmed } = useSelector((state) => state.confirmBooking);

    const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ');
    const userEmail = user?.email;
    const userPhone = user?.phoneNumber;

    const [contactInfo, setContactInfo] = useState({
        fullName: fullName || '',
        email: userEmail || '',
        phone: userPhone || '',
        nationality: ''
    });
    const [notes, setNotes] = useState('');
    const [errors, setErrors] = useState({});
    const [showBookingModal, setShowBookingModal] = useState(false);
    const [showPopup, setShowPopup] = useState(false);
    const [popupMessage, setPopupMessage] = useState('');
    const [popupType, setPopupType] = useState('alert');

    // Fetch profile data and the contact data saved from the previous booking
        useEffect(() => {
            dispatch(fetchProfile());
            dispatch(fetchBookingContactInfo());
        }, [dispatch]);

        // Prefill the form from the previous booking's contact data
        useEffect(() => {
            if (bookingContactInfo) {
                setContactInfo(prev => ({
                    fullName: bookingContactInfo.client_name || prev.fullName,
                    email: bookingContactInfo.client_email || prev.email,
                    phone: bookingContactInfo.client_phone || prev.phone,
                    nationality: bookingContactInfo.client_nationality || prev.nationality
                }));
            }
        }, [bookingContactInfo]);
    
        // Update nationality from the profile only if it is still empty
        useEffect(() => {
            if (profileData?.nation) {
                setContactInfo(prev => ({
                    ...prev,
                    nationality: prev.nationality || profileData.nation
                }));
            }
        }, [profileData]);
    
    // Event handler for input change.
    const handleInputChange = (field, value) => {
        setContactInfo(prev => ({
            ...prev,
            [field]: value
        }));
    };

    // Event handler for notes change.
    const handleNotesChange = (value) => {
        setNotes(value);
    };

    // Event handler for phone change.
    const handlePhoneChange = (value) => {
        setContactInfo(prev => ({
            ...prev,
            phone: value
        }));
    };

    // Validates form before continuing the flow.
    const validateForm = () => {
        const newErrors = {};

        if (!contactInfo.fullName?.trim()) {
            newErrors.fullName = t('bookings.contact.errors.required');
        }

        if (!contactInfo.email?.trim()) {
            newErrors.email = t('bookings.contact.errors.required');
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactInfo.email)) {
            newErrors.email = t('bookings.contact.errors.invalidEmail');
        }

        if (!contactInfo.phone) {
            newErrors.phone = t('bookings.contact.errors.required');
        }

        if (!contactInfo.nationality?.trim()) {
            newErrors.nationality = t('bookings.contact.errors.required');
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Event handler for next.
    const handleNext = async () => {
        if (!validateForm()) {
            return;
        }

        try {
            const bookingId = availabilityData?.idOut;

            if (!bookingId) {
                return;
            }

            const clientId = user?.id;

            // Prepare booking data with contact information
            const bookingData = {
                id: bookingId,
                trip_id: summaryData?.trip_id,
                client_id: summaryData?.client_id,
                client_email: contactInfo.email,
                client_phone: contactInfo.phone,
                client_nationality: contactInfo.nationality,
                booking_notes: notes,
                client_name: contactInfo.fullName,
                total_pax: summaryData?.total_pax || 1,
                child_num: summaryData?.child_num || 0,
                infant_num: summaryData?.infant_num || 0,
                trip_code: summaryData?.trip_code_auto,
                trip_type: summaryData?.trip_type,
                booking_dateStr: summaryData?.booking_datestr || '',
                trip_dateStr: summaryData?.trip_datestr || '',
                currency_code: summaryData?.currency_code,
                pickup_address: summaryData?.pickup_address || '',
                booking_status: 1,
                total_price: summaryData?.total_price,
                is_two_way: summaryData?.is_two_way,
                trip_return_date: null,
                trip_return_dateStr: summaryData?.trip_return_dateStr,
                child_ages: summaryData?.child_ages,
                pricing_type: summaryData?.pricing_type,
                price_detail_id: summaryData?.price_detail_id || 0,
                childAgesArr: childAges
            };

            const availabilityResult = await dispatch(checkAvailability(bookingData)).unwrap();

            // Now confirm the booking
            const confirmData = {
                booking_id: bookingId,
                client_id: clientId,
                lang_code: currentLang
            };

            const result = await dispatch(confirmBooking(confirmData)).unwrap();

            if (result === true) {
                if (localStorage.getItem("isGuest") === "true") {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    localStorage.removeItem("isGuest");
                }
                setShowBookingModal(true);
            }

        } catch (error) {
            setPopupMessage(error.message);
            setPopupType('alert');
            setShowPopup(true);
        }
    };


    useEffect(() => {
        if (confirmError) {
            setPopupMessage(confirmError || t('bookings.contact.bookingConfirmationFailed'));
            setPopupType('alert');
            setShowPopup(true);
        }
    }, [confirmError, t]);

    const isLoading = bookingLoading || extrasLoading || confirmLoading || profileLoading;

    if (isLoading) {
        return <LoadingPage />;
    }

    return (
        <>
            <div className="contact-step">
                <h2 className="contact-title">{t('bookings.contact.title')}</h2>

                <div className="required-fields-notice">
                    {t('bookings.contact.requiredFields')}
                </div>

                <Form className="contact-details">
                    <Form.Group className="form-group">
                        <Form.Control
                            type="text"
                            value={contactInfo.fullName || ''}
                            onChange={(e) => handleInputChange('fullName', e.target.value)}
                            placeholder={t('bookings.contact.fullNamePlaceholder')}
                            className={`form-input ${errors.fullName ? 'is-invalid' : ''}`}
                        />
                        {errors.fullName && (
                            <div className="error-message">{errors.fullName}</div>
                        )}
                    </Form.Group>

                    <Form.Group className="form-group">
                        <Form.Control
                            type="email"
                            value={contactInfo.email || ''}
                            onChange={(e) => handleInputChange('email', e.target.value)}
                            placeholder={t('bookings.contact.emailPlaceholder')}
                            className={`form-input ${errors.email ? 'is-invalid' : ''}`}
                        />
                        {errors.email && (
                            <div className="error-message">{errors.email}</div>
                        )}
                    </Form.Group>

                    <Form.Group className="form-group">
                        <PhoneInput
                            international
                            countryCallingCodeEditable={false}
                            defaultCountry="EG"
                            value={contactInfo.phone}
                            onChange={handlePhoneChange}
                            placeholder={t('bookings.contact.phonePlaceholder')}
                            className={`phone-input ${errors.phone ? 'is-invalid' : ''}`}
                        />
                        {errors.phone && (
                            <div className="error-message">{errors.phone}</div>
                        )}
                    </Form.Group>

                    <Form.Group className="form-group">
                        <Form.Control
                            type="text"
                            value={contactInfo.nationality || ''}
                            onChange={(e) => handleInputChange('nationality', e.target.value)}
                            placeholder={t('bookings.contact.nationalityPlaceholder')}
                            className={`form-input ${errors.nationality ? 'is-invalid' : ''}`}
                        />
                        {errors.nationality && (
                            <div className="error-message">{errors.nationality}</div>
                        )}
                    </Form.Group>

                    <Form.Group className="form-group">
                        <Form.Control
                            as="textarea"
                            rows={5}
                            value={notes || ''}
                            onChange={(e) => handleNotesChange(e.target.value)}
                            placeholder={t('bookings.contact.notesPlaceholder')}
                            className="form-input"
                        />
                    </Form.Group>

                    <div className="disclaimer">
                        {t('bookings.contact.disclaimer')}
                    </div>

                    <button
                        type="button"
                        className="payment-btn"
                        onClick={handleNext}
                        disabled={isLoading}
                    >
                        {t('bookings.contact.confirmButton')}
                    </button>
                </Form>
            </div>

            {showPopup && (
                <PopUp
                    show={showPopup}
                    closeAlert={() => {
                        setShowPopup(false);
                    }}
                    msg={popupMessage}
                    type={popupType}
                    showConfirmButton={true}
                />
            )}

            {showBookingModal && (
                <BookingModal />
            )}
        </>
    );
};

export default ContactStep;
