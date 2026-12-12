// Module overview: TourDetails component and its UI interaction logic.
import React from "react";
import { Container, Row, Col, Table } from "react-bootstrap";
import { useTranslation } from "react-i18next";
import parse from "html-react-parser";

// Component: renders tour details UI and related interactions.
const TourDetails = ({ tripData, TripPricesData }) => {
  const { t } = useTranslation();

  // Renders html content output.
  const renderHtmlContent = (htmlString) => {
    if (!htmlString) return null;
    return <div className="html-content">{parse(htmlString)}</div>;
  };

  // Renders section output.
  const renderSection = (title, content) => {
    if (!content) return null;

    return (
      <div className="detail-section">
        <Row>
          <Col md={3} className="section-title">
            <span>{title}</span>
          </Col>
          <Col md={9}>
            {typeof content === "string" ? (
              renderHtmlContent(content)
            ) : (
              <ul className="detail-list">
                {Array.isArray(content)
                  ? content.map((item, index) => (
                      <li key={index}>{renderHtmlContent(item)}</li>
                    ))
                  : renderHtmlContent(content)}
              </ul>
            )}
          </Col>
        </Row>
        <hr />
      </div>
    );
  };

  return (
    <section className="tour-details-section">
      <Container>
        <hr />
        {renderSection(t("tripDetails.highlights"), tripData?.trip_highlight)}
        {renderSection(t("tripDetails.included"), tripData?.trip_includes)}
        {renderSection(
          t("tripDetails.notIncluded"),
          tripData?.trip_not_includes,
        )}
        {renderSection(t("tripDetails.dontForget"), tripData?.important_info)}
        {renderSection(t("tripDetails.additionalInfo"), tripData?.trip_details)}

        {/* Pricing */}
        {TripPricesData && TripPricesData.length > 0 && (
          <div className="detail-section">
            <Row>
              <Col md={3} className="section-title">
                <span>{t("tripDetails.prices")}</span>
              </Col>
              <Col md={9}>
                {" "}
                <Table responsive bordered hover className="pricing-table">
                  <thead>
                    <tr>
                      <th>{t("tripDetails.Title")}</th>
                      <th>{t("tripDetails.Price")}</th>
                      <th>{t("tripDetails.Notes")}</th>
                    </tr>
                  </thead>

                  <tbody>
                    {TripPricesData?.map((item, index) => (
                      <tr key={item.id || index}>
                        <td>{item.title}</td>
                        <td>{item.price}€</td>
                        <td>{item.notes || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Col>
            </Row>
            <hr />
          </div>
        )}
      </Container>
    </section>
  );
};

export default TourDetails;
