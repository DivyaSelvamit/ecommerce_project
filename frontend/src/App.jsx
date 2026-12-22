
import { useEffect, useState, useRef } from "react";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import ProductCard from "./components/ProductCard";
import Wishlist from "./components/Wishlist";
import PaymentSuccess from "./components/PaymentSuccess";
import ProductDetails from "./components/ProductDetails";
import Login from "./components/Login";
import Register from "./components/Register";
import ForgotPassword from "./components/ForgotPassword";
import ResetPassword from "./components/ResetPassword";
import API from "./services/api";

import "./App.css";

function App() {
  const [selectedProduct, setSelectedProduct] = useState(null);
  // PRODUCT STATES
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showRegister, setShowRegister] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  // SEARCH AND CATEGORY
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const searchRef = useRef(null);

  // LIVE SEARCH
useEffect(() => {
  const timer = setTimeout(() => {
    setCurrentPage(1);
    setSearch(searchInput.trim());
  }, 400);

  return () => clearTimeout(timer);
}, [searchInput]);

  // PAGINATION
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // CART
const [cart, setCart] = useState(() => {
  try {
    const savedCart = localStorage.getItem("cart");

    const parsedCart = savedCart
      ? JSON.parse(savedCart)
      : [];

    return Array.isArray(parsedCart) ? parsedCart : [];
  } catch (error) {
    console.error("Error loading cart:", error);
    return [];
  }
});

const [showCart, setShowCart] = useState(false);
// SAVE CART TO LOCAL STORAGE
useEffect(() => {
  localStorage.setItem("cart", JSON.stringify(cart));
}, [cart]);

  // CHECKOUT
  const [showCheckout, setShowCheckout] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  useEffect(() => {
  const checkAuthentication = async () => {
    try {
      const response = await API.get("current-user/");

      setIsLoggedIn(response.data.isLoggedIn === true);

      setUserEmail(
        response.data.isLoggedIn
          ? response.data.email
          : ""
      );

    } catch (error) {
      console.error("Authentication check failed:", error);
      setIsLoggedIn(false);
    }
  };
  checkAuthentication();
  }, []);
  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    address: "",
    city: "",
    zipcode: ""
  });

  const [checkoutLoading, setCheckoutLoading] = useState(false);

  // FEEDBACK
  const [feedback, setFeedback] = useState({
    name: "",
    email: "",
    message: ""
  });

  const [feedbackMessage, setFeedbackMessage] = useState("");

  // WISHLIST
  const [wishlist, setWishlist] = useState(() => {
  try {
    const savedWishlist = localStorage.getItem("wishlist");

    return savedWishlist ? JSON.parse(savedWishlist) : [];
  } catch (error) {
    console.error("Error loading wishlist:", error);
    return [];
  }
});
// SAVE WISHLIST TO LOCAL STORAGE
useEffect(() => {
  localStorage.setItem("wishlist", JSON.stringify(wishlist));
}, [wishlist]);

  // LOAD PRODUCTS FROM DJANGO
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await API.get("products/", {
          params: {
            page: currentPage,
            search: search || undefined,
            category:
              category === "All" ? undefined : category
          }
        });

        const data = response.data;

        // Supports both paginated and non-paginated APIs
        const productList = Array.isArray(data)
          ? data
          : data.results || [];

        setProducts(productList);

        const count = Array.isArray(data)
          ? data.length
          : data.count || 0;

        setTotalPages(Math.max(1, Math.ceil(count / 4)));

      } catch (err) {
        console.error("Product API error:", err);
        setError("Unable to load products. Please check Django API.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [currentPage, search, category]);

  // SEARCH SUBMIT
  const handleSearch = (e) => {
  e.preventDefault();

  setCurrentPage(1);
  setSearch(searchInput.trim());

  searchRef.current?.focus();
};
// RETURN TO HOME PAGE
const handleHome = () => {
  setShowLogin(false);
  setShowRegister(false);
  setShowForgotPassword(false);
  setShowCheckout(false);
  setShowCart(false);
  setSelectedProduct(null);

  setCategory("All");
  setSearch("");
  setSearchInput("");
  setCurrentPage(1);

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
};
{/*NAVIGATE TO HOME PAGE SECTIONS*/}
    const handleNavigate = (sectionId) => {
      setShowLogin(false);
      setShowRegister(false);
      setShowForgotPassword(false);
      setShowCheckout(false);
      setShowCart(false);
      setSelectedProduct(null);

  // Wait for React to display the homepage
      setTimeout(() => {
         document.getElementById(sectionId)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
           });
           }, 100);
           };
  // CATEGORY FILTER
  const handleCategory = (selectedCategory) => {
  setCategory(selectedCategory);
  setCurrentPage(1);

  if (selectedCategory === "All") {
    setSearch("");
    setSearchInput("");
  }
};

  // ADD TO CART
  const addToCart = (product) => {

  if (Number(product.stock) <= 0) {
    alert("Sorry, this product is out of stock.");
    return;
  }

  setCart((previousCart) => {

    const existingProduct = previousCart.find(
      (item) => item.id === product.id
    );

    if (existingProduct) {

      if (existingProduct.quantity >= Number(product.stock)) {
        alert("You cannot add more than the available stock.");
        return previousCart;
      }

      return previousCart.map((item) =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    }

    return [
      ...previousCart,
      { ...product, quantity: 1 }
    ];
  });
};

  // CHANGE CART QUANTITY
  const updateQuantity = (id, amount) => {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // REMOVE CART ITEM
  const removeFromCart = (id) => {
    setCart((previousCart) =>
      previousCart.filter((item) => item.id !== id)
    );
  };

  // CART TOTAL
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) =>
      total + Number(item.price) * item.quantity,
    0
  );

  // WISHLIST
  const toggleWishlist = (product) => {
    setWishlist((previous) =>
      previous.some((item) => item.id === product.id)
        ? previous.filter((item) => item.id !== product.id)
        : [...previous, product]
    );
  };

  // CUSTOMER FORM
  const handleCustomerChange = (e) => {
    setCustomer({
      ...customer,
      [e.target.name]: e.target.value
    });
  };

  // CHECKOUT AND STRIPE PAYMENT
  // CHECK LOGIN BEFORE PAYMENT
const checkLoginBeforePayment = (e) => {
  e.preventDefault();

  if (cart.length === 0) {
    alert("Your cart is empty.");
    return;
  }

  if (!isLoggedIn) {
    setShowLogin(true);
    return;
  }

  handleCheckout();
};

// CHECKOUT AND STRIPE PAYMENT
const handleCheckout = async () => {
  if (!isLoggedIn) {
    setShowLogin(true);
    return;
  }

  if (cart.length === 0) {
    alert("Your cart is empty.");
    return;
  }

  setCheckoutLoading(true);

  try {
    const response = await API.post("checkout/", {
      customer: customer,
      items: cart.map((item) => ({
        product_id: item.id,
        quantity: item.quantity
      }))
    });

    if (response.data.url) {
      window.location.href = response.data.url;
    } else {
      alert("Payment URL was not received.");
    }

  } catch (err) {
    console.error("Checkout error:", err);

    alert(
      err.response?.data?.error ||
      "Checkout failed. Please try again."
    );

  } finally {
    setCheckoutLoading(false);
  }
};

  // FEEDBACK FORM
  const handleFeedbackChange = (e) => {
    setFeedback({
      ...feedback,
      [e.target.name]: e.target.value
    });
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();

    try {
      await API.post("feedback/", feedback);

      setFeedbackMessage("Thank you for your feedback!");

      setFeedback({
        name: "",
        email: "",
        message: ""
      });

    } catch (err) {
      console.error("Feedback error:", err);
      setFeedbackMessage("Unable to submit feedback. Please try again.");
    }
  };

  // PAYMENT SUCCESS PAGE
const isPaymentSuccess =
  window.location.pathname === "/payment-success";
const isResetPassword =
  window.location.pathname === "/reset-password";

if (isResetPassword) {
  return <ResetPassword />;
}
if (isPaymentSuccess) {
  return (
    <PaymentSuccess
      onPaymentVerified={() => {
        setCart([]);
      }}
    />
  );
}
const handleLogout = async () => {
  try {
    await API.get("csrf/");

    await API.post("logout/");

    setIsLoggedIn(false);
    setUserEmail("");

    setShowLogin(false);
    setShowRegister(false);

    alert("Logged out successfully!");

  } catch (error) {
    console.error("Logout failed:", error);

    alert("Unable to log out. Please try again.");
  }
};

    return (
    <div className="app">

      {/* NAVIGATION */}
      <Navbar
          cartCount={cartCount}
          onHomeClick={handleHome}
          onNavigate={handleNavigate}
          isLoggedIn={isLoggedIn}
          userEmail={userEmail}
          onLogout={handleLogout}
          onLoginClick={() => {
            setShowLogin(true);
            setShowRegister(false);
            setShowCart(false);

            window.scrollTo({
              top: 0,
              behavior: "smooth"
            });
          }}
          onCartClick={() => {
            setShowCart((previous) => !previous);
          }} />
        
       {/* CART DRAWER */}
                <div className={`cart-dropdown ${showCart && !showCheckout ? "open" : "" }`}>

                  <div className="cart-dropdown-header">

                    <h2>Shopping Cart ({cartCount})</h2>

                    <button
                      className="cart-close"
                      onClick={() => setShowCart(false)}
                    >
                      ✕
                    </button>

                  </div>

                  {cart.length === 0 ? (
                    <p>Your cart is empty.</p>
                  ) : (
                    <>
                      {cart.map((item) => (

                        <div className="cart-dropdown-item" key={item.id}>

                          <img
                            src={item.image}
                            alt={item.name}
                          />

                          <div className="cart-dropdown-info">

                            <h4>{item.name}</h4>

                            <p>${Number(item.price).toFixed(2)}</p>

                            <div className="quantity-controls">

                              <button
                                onClick={() => updateQuantity(item.id, -1)}
                              >
                                -
                              </button>

                              <span>{item.quantity}</span>

                              <button
                                onClick={() => updateQuantity(item.id, 1)}
                              >
                                +
                              </button>

                            </div>

                            <button
                              className="remove-btn"
                              onClick={() => removeFromCart(item.id)}
                            >
                              Remove
                            </button>

                          </div>

                        </div>

                      ))}

                      <h3 className="cart-dropdown-total">
                        Total: ${cartTotal.toFixed(2)}
                      </h3>

                      <button
                        className="checkout-btn"
                        onClick={() => {
                          setShowCheckout(true);
                          setShowCart(false);
                        window.scrollTo({
                            top: 0,
                            behavior: "smooth"
                          });
                        }}
                      >
                        Proceed to Checkout
                      </button>
                    </>
                  )}

                  <button
                    className="continue-btn"
                    onClick={() => setShowCart(false)}
                  >
                    Continue Shopping
                  </button>

                </div>
      {/* HOME PAGE */}
      {!showCheckout && !showLogin && !showRegister && !showForgotPassword && (
        <>
          <Hero />

          {/* PRODUCTS SECTION */}
          <section className="products-section" id="categories">

            <p className="section-subtitle">
              EXPLORE OUR COLLECTION
            </p>

            <h2>Shop By Category</h2>

            {/* CATEGORY FILTER */}
            <div className="category-buttons">
              {["All", "Women", "Men", "Accessories"].map((item) => (
                <button
                  key={item}
                  className={category === item ? "active" : ""}
                  onClick={() => handleCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            {/* SEARCH */}
            <form className="search-form" onSubmit={handleSearch}>
              <input
                ref={searchRef}
                type="text"
                placeholder="Search your favorite products..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />

              <button type="submit">Search</button>
            </form>

            {/* LOADING */}
            {loading && <p>Loading products...</p>}

            {/* ERROR */}
            {error && <p className="error-message">{error}</p>}

            {/* PRODUCT GRID */}
            {!loading && !error && (
              <>
                <div className="product-grid">
                  {products.length > 0 ? (
                    products.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onAddToCart={addToCart}
                        onWishlist={toggleWishlist}
                        isWishlisted={wishlist.some(
                          (item) => item.id === product.id
                        )}
                        onProductClick={setSelectedProduct}
                      />
                    ))
                  ) : (
                    <p>No products found.</p>
                  )}
                </div>

                {/* PAGINATION */}
                {products.length > 0 && (
                  <div className="pagination">

                    <button
                      disabled={currentPage === 1}
                      onClick={() =>
                        setCurrentPage(currentPage - 1)
                      }
                    >
                      Previous
                    </button>

                    <span>
                      Page {currentPage} of {totalPages}
                    </span>

                    <button
                      disabled={currentPage >= totalPages}
                      onClick={() =>
                        setCurrentPage(currentPage + 1)
                      }
                    >
                      Next
                    </button>

                  </div>
                )}
              </>
            )}
          </section>

          {/* WISHLIST */}
              <section id="wishlist">
                <Wishlist
                  wishlist={wishlist}
                  onRemove={toggleWishlist}
                  onAddToCart={addToCart}
                />
              </section>

          {/* ABOUT */}
          <section className="about-section" id="about">
            <h2>Style is a way to express yourself.</h2>

            <p>
              At StyleNest, we bring you modern fashion
              and timeless styles for every occasion.
            </p>
          </section>

          {/* FEEDBACK */}
          <section className="feedback-section">
            <h2>Share Your Feedback</h2>

            <p>We would love to hear from you!</p>

            <form onSubmit={handleFeedbackSubmit}>
              <input
                type="text"
                name="name"
                placeholder="Your Name"
                value={feedback.name}
                onChange={handleFeedbackChange}
                required
              />

              <input
                type="email"
                name="email"
                placeholder="Your Email"
                value={feedback.email}
                onChange={handleFeedbackChange}
                required
              />

              <textarea
                name="message"
                placeholder="Write your feedback..."
                value={feedback.message}
                onChange={handleFeedbackChange}
                required
              />

              <button type="submit">
                Submit Feedback
              </button>
            </form>

            {feedbackMessage && (
              <p>{feedbackMessage}</p>
            )}
          </section>
        </>
      )}

      {/* CHECKOUT PAGE */}
      {showCheckout && !showLogin && !showRegister && !showForgotPassword && (
        <section className="checkout-section">

          <h2>Checkout</h2>

          <h3>Delivery Details</h3>

          <form onSubmit={checkLoginBeforePayment}>

            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={customer.name}
              onChange={handleCustomerChange}
              required
            />

            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={customer.email}
              onChange={handleCustomerChange}
              required
            />

            <input
              type="text"
              name="address"
              placeholder="Delivery Address"
              value={customer.address}
              onChange={handleCustomerChange}
              required
            />

            <input
              type="text"
              name="city"
              placeholder="City"
              value={customer.city}
              onChange={handleCustomerChange}
              required
            />

            <input
              type="text"
              name="zipcode"
              placeholder="ZIP Code"
              value={customer.zipcode}
              onChange={handleCustomerChange}
              required
            />

            <h3>Order Summary</h3>

            {cart.map((item) => (
              <p key={item.id}>
                {item.name} × {item.quantity}
                {" - "}
                ${(Number(item.price) * item.quantity).toFixed(2)}
              </p>
            ))}

            <h3>
              Total: ${cartTotal.toFixed(2)}
            </h3>

            <button
              type="submit"
              className="payment-btn"
              disabled={checkoutLoading}
            >
              {checkoutLoading
                ? "Processing..."
                : "Continue to Payment"}
            </button>

          </form>

          <div className="back-button-container">
          <button
            type="button"
            className="back-shopping-btn"
            onClick={() => {
              setShowCheckout(false);

              setTimeout(() => {
                document.getElementById("categories")?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }, 100);
            }}
          >
            Back to Shopping
          </button>
        </div>

        </section>
      )}
        {/* LOGIN PAGE */}
          {showLogin && (
            <Login
              onLogin={async ({ email, password }) => {
                try {
                  await API.get("csrf/");

                  const response = await API.post("login/", {
                      email,
                      password,
                    });

                    setIsLoggedIn(true);
                    setUserEmail(response.data.email);
                    setShowLogin(false);

                  alert("Login successful!");

                } catch (error) {
                  console.error("Login failed:", error);

                  alert(
                    error.response?.data?.error ||
                    "Login failed. Please check your credentials."
                  );
                }
              }}
              onCancel={() => {
                setShowLogin(false);
              }}
              onRegister={() => {
                setShowLogin(false);
                setShowRegister(true);
              }}
              onForgotPassword={() => {
                setShowLogin(false);
                setShowForgotPassword(true);
              }}
            />
          )}
          {/* REGISTER PAGE */}
            {showRegister && (
              <Register
                onSuccess={() => {
                  setShowRegister(false);
                  setShowLogin(true);
                  alert("Registration successful! Please login.");
                }}
                onLogin={() => {
                  setShowRegister(false);
                  setShowLogin(true);
                }}
              />
            )}
            {/* FORGOT PASSWORD PAGE */}
              {showForgotPassword && (
                <ForgotPassword
                  onBack={() => {
                    setShowForgotPassword(false);
                    setShowLogin(true);
                  }}
                />
             )}
      {/* LOGIN PAGE */}
      {selectedProduct && (
        <ProductDetails
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={addToCart}
          onWishlist={toggleWishlist}
          isWishlisted={wishlist.some(
            (item) => item.id === selectedProduct.id
          )}
        />
      )}
      {/* FOOTER */}
      <footer className="footer">
        <h2>StyleNest.</h2>
        <p>© 2026 StyleNest. All rights reserved.</p>
      </footer>

    </div>
  );
}

export default App;
