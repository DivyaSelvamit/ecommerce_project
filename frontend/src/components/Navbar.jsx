
function Navbar({ cartCount, onCartClick }) {
  return (
    <header className="navbar">
      <div className="logo">Style<span>Nest.</span></div>

      <nav className="nav-links">
        <a href="#home">Home</a>
        <a href="#shop">Shop</a>
        <a href="#categories">Categories</a>
        <a href="#about">About</a>
      </nav>

      <div className="nav-actions">
        <button className="icon-button" aria-label="Wishlist">
          ♡
        </button>

        <button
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
