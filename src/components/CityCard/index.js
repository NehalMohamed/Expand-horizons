// Module overview: CityCard component and its UI interaction logic.
import { Card } from "react-bootstrap";
import { useTranslation } from "react-i18next";
import { FaStar } from "react-icons/fa";
import { Link } from "react-router-dom";

// Component: renders city card UI and related interactions.
const CityCard = (slide) => {
  const { t } = useTranslation();

  // Renders stars output.
  const renderStars = (count) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <FaStar key={i} className={i < count ? "star-filled" : "star-empty"} />
      );
    }
    return stars;
  };

  return (
    <Link
      to={!slide.is_comm_soon ? `/trip/${slide.route}` : "/trip/ComingSoon"}
      state={{
        tripId: slide?.trip_id,
        trip_type: slide?.trip_type,
      }}
      style={{ textDecoration: "none" }}
    >
      {" "}
      <Card className="city-card">
        <div className="image-wrapper">
          <Card.Img
            src={slide.default_img}
            alt={slide.trip_name}
            width={180}
            height={150}
            className="card-image"
            loading="lazy" 
            decoding="async" 
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
          />
        </div>
        <Card.Body className="card-body">
          <Card.Title className="card-title">{slide.trip_name}</Card.Title>
          <div className="card-details-grid">
            <div className="reviews-row">
              <span className="reviews-text">
                {slide.total_reviews} {t("tripDetails.reviews")}
              </span>
              <span className="reviews-text">{t("tripDetails.priceFrom")}</span>
            </div>
            <div className="price-row">
              <div className="star-rating">
                {renderStars(slide.review_rate)}
              </div>
              <span className="new-price">
                <span className="reviews-text">{t("general.from")}</span>{" "}
                {slide.trip_min_price}{" "}
                {slide.currency_code.toUpperCase() === "EUR"
                  ? "€"
                  : ` ${slide.currency_code}`}
              </span>
            </div>
          </div>
        </Card.Body>
      </Card>
    </Link>
  );
};

export default CityCard;
