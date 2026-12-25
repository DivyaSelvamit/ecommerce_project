
function ProductCard({
  product,
  onAddToCart,
  onWishlist,
  isWishlisted,
  onProductClick
}) {
  return (
          <div
          className="product-card"
          id={`product-${product.id}`}
        >

      {/* PRODUCT IMAGE */}
      <div className="product-image-container">

        <img
          src={product.image}
          alt={product.name}
          className="product-image"
          loading="lazy"
          decoding="async"
          onClick={() => onProductClick(product)}
        />

        {/* WISHLIST HEART */}
        <button
          className={`wishlist-btn ${
            isWishlisted ? "active" : ""
          }`}
          onClick={() => onWishlist(product)}
          aria-label={
            isWishlisted
              ? "Remove from wishlist"
              : "Add to wishlist"
          }
        >
          {isWishlisted ? "♥" : "♡"}
        </button>

        {product.badge && (
          <span className="product-badge">
            {product.badge}
          </span>
        )}

      </div>

      {/* PRODUCT DETAILS */}
      <div className="product-info">

        <p className="product-category">
          {product.category}
        </p>

        <h3 onClick={() => onProductClick(product)}
         className="clickable-product-name">{product.name}</h3>
        

        <div className="product-bottom">
          <strong>
            ${Number(product.price).toFixed(2)}
          </strong>

          <button
              className="product-add-btn"
              onClick={() => onAddToCart(product)}
              disabled={Number(product.stock ?? 0) <= 0}
            >
              {Number(product.stock ?? 0) > 0
                ? "Add to Cart +"
                : "Out of Stock"}
            </button>
        </div>

      </div>

    </div>
  );
}

export default ProductCard;
