// Module overview: MainNavbar component and its UI interaction logic.
import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, NavLink, useLocation } from "react-router-dom";
import { Navbar, Nav, Container } from "react-bootstrap";
import {
  FaSearch,
  FaShoppingBasket,
  FaHeart,
  FaEuroSign,
} from "react-icons/fa";
import { useTranslation } from "react-i18next";
import LanguageDropdown from "../Dropdowns/LanguageDropdown";
import ExcursionsDropdown from "../Dropdowns/ExcursionsDropdown";
import TransfersDropdown from "../Dropdowns/TransfersDropdown";
import DivingDropdown from "../Dropdowns/DivingDropdown";
import ProfileDropdown from "../Dropdowns/ProfileDropdown";
import { fetchWishlistCount } from "../../redux/Slices/wishlistSlice";
import { fetchBookingCount } from "../../redux/Slices/bookingListSlice";

// Component: renders main navbar UI and related interactions.
const MainNavbar = () => {
  const [showSearch, setShowSearch] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const location = useLocation();

  // Close the mobile menu after navigating to another page
  useEffect(() => {
    setExpanded(false);
  }, [location.pathname]);
  const wishlistCount = useSelector((state) => state.wishlist.count);
  const bookingCount = useSelector((state) => state.bookingList.count);
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const localStorageUser = JSON.parse(localStorage.getItem("user") || "null");
  const user = localStorageUser;

  useEffect(() => {
    const client_id = user?.id || "";
    // Fetch wishlist count when component mounts
    dispatch(fetchWishlistCount(client_id));
    // Fetch booking count when component mounts
    dispatch(fetchBookingCount(client_id));
  }, [dispatch, user]);

  // Event handler for wishlist click.
  const handleWishlistClick = () => {
    navigate("/Wishlist");
  };

  // Event handler for booking click.
  const handleBookingClick = () => {
    navigate("/cart");
  };

  return (
    <Navbar
      expand="lg"
      className="main-navbar"
      sticky="top"
      expanded={expanded}
      onToggle={setExpanded}
    >
      <Container>
        <Navbar.Brand as={NavLink} to="/" className="brand-logo">
          <img
            src="/Asset 1.png"
            alt={t("main_navbar.travel")}
            className="logo-img"
            loading="lazy"
            decoding="async"
          />
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="main-navbar-nav" />

        <Navbar.Collapse id="main-navbar-nav">
          <Nav className="ms-auto align-items-center">
            <Nav.Link
              as={NavLink}
              to="/"
              className={({ isActive }) =>
                isActive ? "nav-item active" : "nav-item"
              }
              end
            >
              {t("main_navbar.home")}
            </Nav.Link>

            <ExcursionsDropdown />

            {/* <TransfersDropdown /> */}
            <Nav.Link
              as={NavLink}
              to="/transfers"
              className={({ isActive }) =>
                isActive ? "nav-item active" : "nav-item"
              }
              end
            >
              {t("main_navbar.transfer_services")}
            </Nav.Link>
            <DivingDropdown />

            <Nav.Link
              as={NavLink}
              to="/AboutUs"
              className={({ isActive }) =>
                isActive ? "nav-item active" : "nav-item"
              }
            >
              {t("main_navbar.about_us")}
            </Nav.Link>

            <Nav.Link
              as={NavLink}
              to="/Contact"
              className={({ isActive }) =>
                isActive ? "nav-item active" : "nav-item"
              }
            >
              {t("main_navbar.contact")}
            </Nav.Link>

            {/* Icon Actions Section */}
            <div className="navbar-icons">
              {/* Search Icon */}
              <div className="search-container">
                <button
                  className="icon-btn search-btn"
                  onClick={() => setShowSearch(!showSearch)}
                  aria-label="search"
                >
                  <FaSearch />
                </button>
                {showSearch && (
                  <div className="search-dropdown">
                    <input
                      type="text"
                      placeholder={t("main_navbar.search_placeholder")}
                      className="search-input"
                      autoFocus
                    />
                  </div>
                )}
              </div>

              <LanguageDropdown />

              {/* Wishlist/Heart Icon */}
              <button
                className="icon-btn wishlist-btn"
                aria-label="wishlist"
                onClick={handleWishlistClick}
              >
                <FaHeart />
                {wishlistCount > 0 && (
                  <span className="badge">{wishlistCount}</span>
                )}
              </button>

              {/* Shopping Basket */}
              <button
                className="icon-btn basket-btn"
                aria-label="shopping_basket"
                onClick={handleBookingClick}
              >
                <FaShoppingBasket />
                {bookingCount > 0 && (
                  <span className="badge">{bookingCount}</span>
                )}
              </button>

              <ProfileDropdown />
            </div>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default MainNavbar;
