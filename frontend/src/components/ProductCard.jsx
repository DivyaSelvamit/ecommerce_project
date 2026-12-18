
function ProductCard({ product, onAddToCart, onWishlist }) {
  return (
    <div className="product-card">

      <div className="product-image">
        <img
          src={product.image}
          alt={product.name}
        />

        {product.badge && (
          <span className="product-badge">
            {product.badge}
          </span>
        )}

        <button
          className="wishlist-button"
          onClick={() => onWishlist(product)}
          aria-label="Add to wishlist"
        >
          ♡
        </button>
      </div>

      <div className="product-info">
        <p className="product-category">
          {product.category}
        </p>

        <h3>{product.name}</h3>

        <div className="product-bottom">
          <strong>${product.price.toFixed(2)}</strong>

          <button
            className="add-button"
            onClick={() => onAddToCart(product)}
          >
            Add +
          </button>
        </div>
      </div>

    </div>
  );
}

export default ProductCard;
