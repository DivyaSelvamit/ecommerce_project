
import { useState } from "react";
import API from "../services/api";

function Checkout({ cart }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    address: "",
    city: "",
    zipcode: ""
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await API.post(
        "checkout/",
        {
          customer: form,
          items: cart.map(item => ({
            product_id: item.id,
            quantity: item.quantity || 1
          }))
        }
      );

      window.location.href = response.data.url;

    } catch (error) {
      console.error(error);
      alert("Checkout failed. Please try again.");
    }
  };

  return (
    <div className="checkout">
      <h2>Checkout</h2>

      <form onSubmit={handleSubmit}>
        <input
          name="name"
          placeholder="Full Name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <input
          name="address"
          placeholder="Delivery Address"
          value={form.address}
          onChange={handleChange}
          required
        />

        <input
          name="city"
          placeholder="City"
          value={form.city}
          onChange={handleChange}
          required
        />

        <input
          name="zipcode"
          placeholder="ZIP Code"
          value={form.zipcode}
          onChange={handleChange}
          required
        />

        <button type="submit">
          Continue to Payment
        </button>
      </form>
    </div>
  );
}

export default Checkout;
