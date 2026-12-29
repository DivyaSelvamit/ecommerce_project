function Navbar({
  cartCount,
  onHomeClick,
  onNavigate,
  onCartClick,
  isLoggedIn,
  userEmail,
  onLogout,
  onLoginClick,
  onMyOrdersClick
}) {
  return (
    <header className="navbar">

      {/* LOGO */}
      <div className="logo">
        Style<span>Nest</span>
      </div>

      {/* NAVIGATION LINKS */}
      <nav className="nav-links">

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onHomeClick();
            }}
          >
            Home
          </a>

          <a
            href="#shop"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("shop");
            }}
          >
            Shop
          </a>

          <a
            href="#categories"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("categories");
            }}
          >
            Categories
          </a>

          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("about");
            }}
          >
            About
          </a>

        </nav>

      {/* RIGHT SIDE ACTIONS */}
      <div className="nav-actions">

        {/* WISHLIST */}
        <a
          href="#wishlist"
          className="icon-button"
          aria-label="Wishlist"
          title="Wishlist"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("wishlist");
          }}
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
             {/* MY ORDERS */}
              <button
                type="button"
                className="my-orders-nav-btn"
                onClick={onMyOrdersClick}
              >
                My Orders
              </button>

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