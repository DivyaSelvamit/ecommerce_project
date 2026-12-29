

function Wishlist({ wishlist, onRemove, onAddToCart, onProductClick }) {
  return (
    <section className="wishlist-section" id="wishlist">

      <h2>My Wishlist ({wishlist.length})</h2>

      {wishlist.length === 0 ? (
        <p>Your wishlist is empty.</p>
      ) : (
        <div className="wishlist-grid">

          {wishlist.map((product) => (
            <div className="wishlist-card" key={product.id}>

              {/* CLICKABLE PRODUCT IMAGE */}
                <button
                  type="button"
                  className="wishlist-image-button"
                  onClick={() => onProductClick(product)}
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="wishlist-image"
                  />
                </button>

              {/* PRODUCT NAME */}
              <h3>
                <button
                  type="button"
                  className="wishlist-name-button"
                  onClick={() => onProductClick(product)}
                >
                  {product.name}
                </button>
              </h3>

              {/* PRODUCT PRICE */}
              <p>
                ${Number(product.price).toFixed(2)}
              </p>

              {/* ADD TO CART */}
            <button
              type="button"
              className={`product-add-btn ${
                Number(product.stock ?? 0) <= 0 ? "out-of-stock" : ""
              }`}
              disabled={Number(product.stock ?? 0) <= 0}
              onClick={() => onAddToCart(product)}
            > 
              {Number(product.stock ?? 0) <= 0
                ? "Out of Stock"
                : "Add to Cart"}
            </button>

              {/* REMOVE FROM WISHLIST */}
              <button onClick={() => onRemove(product)}>
                Remove ♥
              </button>

            </div>
          ))}

        </div>
      )}

    </section>
  );
}

export default Wishlist;