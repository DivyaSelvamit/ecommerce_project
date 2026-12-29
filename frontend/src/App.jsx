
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
import MyOrders from "./components/MyOrders";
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
  const [showMyOrders, setShowMyOrders] = useState(false);

  // SEARCH AND CATEGORY
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [shopView, setShopView] = useState("shop");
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
// REFRESH CART STOCK FROM DJANGO
const refreshCartStock = async () => {
  if (cart.length === 0) {
    return [];
  }

  try {
    const updatedCart = await Promise.all(
      cart.map(async (item) => {
        try {
          const response = await API.get(`products/${item.id}/`);

          return {
            ...response.data,
            quantity: item.quantity,
          };
        } catch (error) {
          console.error(
            `Unable to refresh product ${item.id}:`,
            error
          );

          return {
            ...item,
            stock: 0,
          };
        }
      })
    );

    setCart(updatedCart);

    return updatedCart;
  } catch (error) {
    console.error("Cart stock refresh failed:", error);
    return null;
  }
};
// SAVE CART TO LOCAL STORAGE
useEffect(() => {
  localStorage.setItem("cart", JSON.stringify(cart));
}, [cart]);

  // CHECKOUT
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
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

const [notification, setNotification] = useState(null);

const showNotification = (message, type = "success") => {
  setNotification({
    message: message,
    type: type,
  });

  setTimeout(() => {
    setNotification(null);
  }, 4000);
};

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
// REFRESH WISHLIST STOCK FROM DJANGO
useEffect(() => {
  const refreshWishlistStock = async () => {
    try {
      const savedWishlist = JSON.parse(
        localStorage.getItem("wishlist") || "[]"
      );

      if (!Array.isArray(savedWishlist) || savedWishlist.length === 0) {
        return;
      }

      const updatedWishlist = await Promise.all(
        savedWishlist.map(async (item) => {
          const response = await API.get(`products/${item.id}/`);
          return response.data;
        })
      );

      setWishlist(updatedWishlist);

    } catch (error) {
      console.error("Wishlist stock refresh failed:", error);
    }
  };

  refreshWishlistStock();
}, []);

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
  setShowMyOrders(false);
  setShowLogin(false);
  setShowRegister(false);
  setShowForgotPassword(false);
  setShowCheckout(false);
  setShowCart(false);
  setSelectedProduct(null);
  setShopView("shop");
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
  setShowMyOrders(false);

  if (sectionId === "shop") {
    setShopView("shop");
    setCategory("All");
    setSearch("");
    setSearchInput("");
    setCurrentPage(1);
  }

  if (sectionId === "categories") {
    setShopView("categories");
  }

  setTimeout(() => {
    const targetId =
      sectionId === "categories" ? "shop" : sectionId;

    document.getElementById(targetId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, 100);
};
  // CATEGORY FILTER
const handleCategory = (selectedCategory) => {
  setCategory(selectedCategory);
  setCurrentPage(1);

  setSearch("");
  setSearchInput("");

  setShopView("shop");

  setTimeout(() => {
    document.getElementById("shop")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, 100);
};

// ADD TO CART WITH STOCK VALIDATION
const addToCart = async (product) => {
  try {
    // Fetch latest product information from Django
    const response = await API.get(`products/${product.id}/`);

    const latestProduct = response.data;
    const availableStock = Number(latestProduct.stock);

    // Check whether product is out of stock
    if (!Number.isFinite(availableStock) || availableStock <= 0) {
      showNotification(
        "Sorry, this product is out of stock.",
        "error"
      );
      return;
    }

    // Check existing cart quantity
    const existingProduct = cart.find(
      (item) => item.id === latestProduct.id
    );

    const currentQuantity = existingProduct
      ? existingProduct.quantity
      : 0;

    // Prevent adding beyond available stock
    if (currentQuantity >= availableStock) {
      showNotification(
        `Only ${availableStock} items are available in stock!`,
        "error"
      );
      return;
    }

    // Update cart
    setCart((previousCart) => {
      const existingItem = previousCart.find(
        (item) => item.id === latestProduct.id
      );

      if (existingItem) {
        return previousCart.map((item) =>
          item.id === latestProduct.id
            ? {
                ...latestProduct,
                quantity: item.quantity + 1
              }
            : item
        );
      }

      return [
        ...previousCart,
        {
          ...latestProduct,
          quantity: 1
        }
      ];
    });

    // Show success notification
    showNotification(
      `${latestProduct.name} added to cart successfully!`,
      "success"
    );

  } catch (error) {
    console.error("Unable to verify product stock:", error);

    showNotification(
      "Unable to check stock. Please try again.",
      "error"
    );
  }
};
  // CHANGE CART QUANTITY WITH STOCK VALIDATION
const updateQuantity = (id, amount) => {
  setCart((previousCart) =>
    previousCart
      .map((item) => {
        if (item.id !== id) {
          return item;
        }

        const stock = Number(item.stock);
        const newQuantity = item.quantity + amount;

        // Prevent increasing beyond available stock
        if (amount > 0 && newQuantity > stock) {
          showNotification(
            `Only ${stock} items available in stock!`,
            "error"
          );
          return item;
        }

        // Update quantity
        return {
          ...item,
          quantity: newQuantity,
        };
      })
      .filter((item) => item.quantity > 0)
  );
};

  // REMOVE CART ITEM
  const removeFromCart = (id) => {
    setCart((previousCart) =>
      previousCart.filter((item) => item.id !== id)
    );
  };
  // CHECK IF CART HAS STOCK ISSUES
const hasStockIssues = cart.some((item) => {
  const stock = Number(item.stock);

  return (
    !Number.isFinite(stock) ||
    stock <= 0 ||
    item.quantity > stock
  );
});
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
  const alreadyWishlisted = wishlist.some(
    (item) => item.id === product.id
  );

  setWishlist((previous) =>
    alreadyWishlisted
      ? previous.filter((item) => item.id !== product.id)
      : [...previous, product]
  );

  if (alreadyWishlisted) {
    showNotification("Removed from Wishlist", "success");
  } else {
    showNotification("Added to Wishlist", "success");
  }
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
const checkLoginBeforePayment = async (e) => {
  e.preventDefault();

  if (cart.length === 0) {
    showNotification("Your cart is empty.", "error");
    return;
  }

  const updatedCart = await refreshCartStock();

  if (!updatedCart) {
    showNotification(
      "Unable to verify stock. Please try again.",
      "error"
    );
    return;
  }

  const unavailableProduct = updatedCart.find(
    (item) =>
      !Number.isFinite(Number(item.stock)) ||
      Number(item.stock) <= 0 ||
      item.quantity > Number(item.stock)
  );

  if (unavailableProduct) {
    showNotification(
      `${unavailableProduct.name} has insufficient stock. Please update your cart.`,
      "error"
    );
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
    showNotification("Your cart is empty.", "error");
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
      showNotification(
        "Payment URL was not received.",
        "error"
      );
    }

  } catch (err) {
    console.error("Checkout error:", err);

    showNotification(
      err.response?.data?.error ||
      "Checkout failed. Please try again.",
      "error"
    );

  } finally {
    setCheckoutLoading(false);
  }
};

  // FEEDBACK FORM
  const handleFeedbackChange = (e) => {
  setFeedback((previous) => ({
    ...previous,
    [e.target.name]: e.target.value
  }));

  setFeedbackMessage("");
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
    setShowMyOrders(false);
    setUserEmail("");

    setShowLogin(false);
    setShowRegister(false);
    

    showNotification("You have been logged out successfully.");

  } catch (error) {
    console.error("Logout failed:", error);

    showNotification(
      "Unable to log out. Please try again.",
      "error"
    );
  }
};

    return (
    <div className="app">
     {notification && (
      <div
        className={`toast-notification ${notification.type}`}
        role={notification.type === "error" ? "alert" : "status"}
      >
        {notification.message}
      </div>
    )}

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
          onCartClick={async () => {
            if (!showCart) {
              await refreshCartStock();
            }

            setShowCart((previous) => !previous);
          }}
          onMyOrdersClick={() => {
            setShowMyOrders(true);
            setShowCheckout(false);
            setShowCart(false);
            setSelectedProduct(null);
            setShowLogin(false);
            setShowRegister(false);
            setShowForgotPassword(false);

            window.scrollTo({
              top: 0,
              behavior: "smooth"
            });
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
                            {Number(item.stock) <= 0 && (
                              <p className="cart-out-of-stock">
                                Out of Stock
                              </p>
                            )}

                            {Number(item.stock) > 0 &&
                              item.quantity > Number(item.stock) && (
                                <p className="cart-out-of-stock">
                                  Only {item.stock} available.
                                  Please reduce the quantity.
                                </p>
                              )}
                            <div className="quantity-controls">

                              <button
                                onClick={() => updateQuantity(item.id, -1)}
                              >
                                -
                              </button>

                              <span>{item.quantity}</span>

                              <button
                                onClick={() => updateQuantity(item.id, 1)}
                                disabled={item.quantity >= Number(item.stock)}
                                title={
                                  item.quantity >= Number(item.stock)
                                    ? "Stock limit reached"
                                    : "Increase quantity"
                                }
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
                          disabled={hasStockIssues}
                          onClick={() => {
                            setShowCheckout(true);
                            setShowCart(false);

                            window.scrollTo({
                              top: 0,
                              behavior: "smooth"
                            });
                          }}
                        >
                          {hasStockIssues
                            ? "Please Update Cart"
                            : "Proceed to Checkout"}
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
                {/* MY ORDERS PAGE */}
                {showMyOrders && (
                  <MyOrders
                    onBack={() => {
                      setShowMyOrders(false);
                      handleHome();
                    }}
                  />
                )}
      {/* HOME PAGE */}
      {!showCheckout && !showLogin && !showRegister && !showForgotPassword && !showMyOrders && (
        <>
          <Hero
            onShopClick={(selectedCategory) => {
              handleNavigate("shop");
              handleCategory(selectedCategory);
            }}
          />

          {/* PRODUCTS SECTION */}
          <section className="products-section" id="shop">

           <p className="section-subtitle">
            EXPLORE OUR COLLECTION
          </p>

          <h2>
            {shopView === "categories"
              ? "Shop By Category"
              : category === "All"
              ? "Shop All Products"
              : `${category} Collection`}
          </h2>
          {shopView === "categories" && (
          <div className="category-card-grid">

            {["Women", "Men", "Accessories"].map((item) => (
              <button
                type="button"
                key={item}
                className="category-card"
                onClick={() => handleCategory(item)}
              >
                <h3>{item}</h3>
                <p>Explore {item} Collection</p>
                <span>Shop Now →</span>
              </button>
            ))}

          </div>
        )}
            {/* CATEGORY FILTER */}
            {shopView === "shop" && (
            <>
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
            {loading && (
              <p className="products-loading">
                Loading products...
              </p>
            )}

            {/* ERROR */}
            {error && <p className="error-message">{error}</p>}

            {/* PRODUCT GRID */}
            {!error && (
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
                      disabled={loading || currentPage === 1}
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
                      disabled={loading || currentPage >= totalPages}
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
           </>
           )}
          </section>

          {/* WISHLIST */}
              <section id="wishlist">
                <Wishlist
                  wishlist={wishlist}
                  onRemove={toggleWishlist}
                  onAddToCart={addToCart}
                  onProductClick={setSelectedProduct}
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
              <p
                className="feedback-success-message"
                role="status"
              >
                {feedbackMessage}
              </p>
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
            {cart.some(
              (item) =>
                Number(item.stock) <= 0 ||
                item.quantity > Number(item.stock)
            ) && (
              <p className="cart-out-of-stock">
                Some products in your cart are unavailable.
                Please update your cart before payment.
              </p>
            )}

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
              setShopView("shop");

              setTimeout(() => {
                document.getElementById("shop")?.scrollIntoView({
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
              isCheckoutLogin={showCheckout}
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

                  showNotification("Welcome back! Login successful.");

                } catch (error) {
                  console.error("Login failed:", error);

                  showNotification(
                    error.response?.data?.error ||
                      "Login failed. Please check your credentials.",
                    "error"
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
                  showNotification("Registration successful! Please login.");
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
