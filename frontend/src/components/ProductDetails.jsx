
function ProductDetails({
  product,
  onClose,
  onAddToCart,
  onWishlist,
  isWishlisted
}) {
  if (!product) return null;

  const stock = Number(product.stock ?? 0);

  return (
    <div className="product-modal-overlay" onClick={onClose}>
      <div
        className="product-modal"
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="product-modal-close"
          onClick={onClose}
          aria-label="Close product details"
        >
          ×
        </button>

        <div className="product-modal-image">
          <img src={product.image} alt={product.name} />
        </div>

        <div className="product-modal-info">
          <p className="detail-category">{product.category}</p>

          <h2>{product.name}</h2>

          <h3 className="detail-price">
            ${Number(product.price).toFixed(2)}
          </h3>

          <h4>Product Description</h4>

          <p className="detail-description">
            {product.description || "No description available."}
          </p>

          <div className="stock-info">
            {stock > 0 ? (
              <span className="in-stock">
                ● In Stock ({stock} available)
              </span>
            ) : (
              <span className="out-stock">
                ● Out of Stock
              </span>
            )}
          </div>

          <div className="product-modal-actions">
            <button
              className="detail-add-btn"
              onClick={() => onAddToCart(product)}
              disabled={stock <= 0}
            >
              {stock > 0 ? "Add to Cart" : "Out of Stock"}
            </button>

            <button
              className={`detail-wishlist-btn ${
                isWishlisted ? "active" : ""
              }`}
              onClick={() => onWishlist(product)}
              aria-label="Toggle wishlist"
            >
              {isWishlisted ? "♥" : "♡"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;