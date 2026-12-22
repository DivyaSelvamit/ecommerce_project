function Navbar({
  cartCount,
  onCartClick,
  isLoggedIn,
  userEmail,
  onLogout,
  onLoginClick
}) {
  return (
    <header className="navbar">

      {/* LOGO */}
      <div className="logo">
        Style<span>Nest.</span>
      </div>

      {/* NAVIGATION LINKS */}
      <nav className="nav-links">
        <a href="#home">Home</a>
        <a href="#categories">Shop</a>
        <a href="#categories">Categories</a>
        <a href="#about">About</a>
      </nav>

      {/* RIGHT SIDE ACTIONS */}
      <div className="nav-actions">

        {/* WISHLIST */}
        <a
          href="#wishlist"
          className="icon-button"
          aria-label="Wishlist"
        >
          ♡
        </a>

        {/* CUSTOMER ACCOUNT */}
        <div className="navbar-account">
          {isLoggedIn ? (
            <>
              <span className="customer-email">
                Welcome, {userEmail}
              </span>

              <button
                type="button"
                className="logout-btn"
                onClick={onLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <button
              type="button"
              className="login-nav-btn"
              onClick={onLoginClick}
            >
              Login
            </button>
          )}
        </div>

        {/* SHOPPING CART */}
        <button
          type="button"
          className="cart-button"
          onClick={onCartClick}
        >
          🛍 Cart ({cartCount})
        </button>

      </div>

    </header>
  );
}

export default Navbar;