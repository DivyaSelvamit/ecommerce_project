

import { useState, useEffect } from "react";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import ProductCard from "./components/ProductCard";
import API from "./services/api";

import "./App.css";

function App() {
  const [products, setProducts] = useState([]);

const [loading, setLoading] = useState(true);

const [error, setError] = useState("");

useEffect(() => {

  API.get("products/")
    .then((response) => {
      setProducts(response.data);
      setLoading(false);
    })
    .catch((error) => {
      console.error("Error fetching products:", error);
      setError("Unable to load products.");
      setLoading(false);
    });

}, []);

  // Cart state
  const [cart, setCart] = useState([]);

  // Search state
  const [search, setSearch] = useState("");

  // Category state
  const [category, setCategory] = useState("All");

  // Wishlist state
  const [wishlist, setWishlist] = useState([]);

  // Cart visibility
  const [showCart, setShowCart] = useState(false);

  // Add product to cart
  function addToCart(product) {
    setCart((previousCart) => {
      const existingProduct = previousCart.find(
        (item) => item.id === product.id
      );

      if (existingProduct) {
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
  }

  // Remove product from cart
  function removeFromCart(id) {
    setCart((previousCart) =>
      previousCart.filter((item) => item.id !== id)
    );
  }

  // Wishlist functionality
  function toggleWishlist(product) {
    setWishlist((previousWishlist) =>
      previousWishlist.some((item) => item.id === product.id)
        ? previousWishlist.filter(
            (item) => item.id !== product.id
          )
        : [...previousWishlist, product]
    );
  }

  // Filter products
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      category === "All" || product.category === category;

    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  // Cart calculations
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <div className="app">

      {/* Navigation */}
      <Navbar
        cartCount={cartCount}
        onCartClick={() => setShowCart(true)}
      />

      {/* Hero section */}
      <Hero />

      {/* Categories */}
      <section className="shop-section" id="categories">

        <div className="section-heading">
          <p>EXPLORE OUR COLLECTION</p>
          <h2>Shop By Category</h2>
        </div>

        <div className="category-buttons">
          {["All", "Women", "Men", "Accessories"].map((item) => (
            <button
              key={item}
              className={category === item ? "active" : ""}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="search-container">
          <input
            type="text"
            placeholder="Search your favorite products..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {/* Product list */}
       <div className="product-grid" id="shop">

  {loading ? (
    <p>Loading products...</p>
  ) : error ? (
    <p>{error}</p>
  ) : filteredProducts.length > 0 ? (

    filteredProducts.map((product) => (
      <ProductCard
        key={product.id}
        product={product}
        onAddToCart={addToCart}
        onWishlist={toggleWishlist}
      />
    ))

  ) : (
    <p className="no-products">
      No products found.
    </p>
  )}

</div>

      </section>

      {/* About section */}
      <section className="about-section" id="about">
        <h2>Style is a way to express yourself.</h2>
        <p>
          At StyleNest, we bring you modern fashion
          and timeless styles for every occasion.
        </p>
      </section>

      {/* Footer */}
      <footer className="footer">
        <h2>StyleNest.</h2>
        <p>© 2026 StyleNest. All rights reserved.</p>
      </footer>

      {/* Cart panel */}
      {showCart && (
        <div className="cart-overlay">

          <div className="cart-panel">

            <div className="cart-header">
              <h2>Your Shopping Cart</h2>

              <button
                onClick={() => setShowCart(false)}
                className="close-button"
              >
                ×
              </button>
            </div>

            {cart.length === 0 ? (
              <p>Your cart is empty.</p>
            ) : (
              cart.map((item) => (
                <div className="cart-item" key={item.id}>

                  <img src={item.image} alt={item.name} />

                  <div>
                    <h4>{item.name}</h4>
                    <p>${item.price.toFixed(2)}</p>
                    <p>Quantity: {item.quantity}</p>

                    <button
                      className="remove-button"
                      onClick={() => removeFromCart(item.id)}
                    >
                      Remove
                    </button>
                  </div>

                </div>
              ))
            )}

            <div className="cart-total">
              <h3>Total: ${cartTotal.toFixed(2)}</h3>
              <p>{cartCount} items in your cart</p>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default App;
