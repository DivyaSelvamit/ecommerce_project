import { useEffect, useState } from "react";
import API from "../services/api";

function MyOrders({ onBack }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await API.get("my-orders/");
        setOrders(response.data);
      } catch (err) {
        console.error("Orders API error:", err);
        setError("Unable to load your orders.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) {
    return <p className="orders-message">Loading orders...</p>;
  }

  if (error) {
    return <p className="orders-message">{error}</p>;
  }

  return (
    <section className="my-orders-section">

      <div className="orders-header">
        <h2>My Orders</h2>

        <button onClick={onBack}>
          Back to Shopping
        </button>
      </div>

      {orders.length === 0 ? (
        <p className="orders-message">
          You haven't placed any orders yet.
        </p>
      ) : (
        <div className="orders-list">

          {orders.map((order) => (
            <div className="order-card" key={order.id}>

              <div className="order-card-header">
                <h3>Order #{order.id}</h3>

                <span
                  className={`order-status ${order.payment_status}`}
                >
                  {order.payment_status}
                </span>
              </div>

              <p>
                <strong>Date:</strong>{" "}
                {new Date(order.created_at).toLocaleDateString()}
              </p>

              {order.items.map((item) => (
                <div className="order-product" key={item.id}>

                  <img
                    src={item.product_image}
                    alt={item.product_name}
                  />

                  <div>
                    <h4>{item.product_name}</h4>

                    <p>Quantity: {item.quantity}</p>

                    <p>
                      Price: ${Number(item.price).toFixed(2)}
                    </p>
                  </div>

                </div>
              ))}

              <h3 className="order-total">
                Total: ${Number(order.total_amount).toFixed(2)}
              </h3>

            </div>
          ))}

        </div>
      )}

    </section>
  );
}

export default MyOrders;