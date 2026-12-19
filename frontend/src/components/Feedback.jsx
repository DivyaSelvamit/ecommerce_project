
import { useState } from "react";
import API from "../services/api";

function Feedback() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: ""
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await API.post("feedback/", form);

      setSubmitted(true);

      setForm({
        name: "",
        email: "",
        message: ""
      });

    } catch (error) {
      alert("Unable to submit feedback.");
    }
  };

  return (
    <section className="feedback">
      <h2>Share Your Feedback</h2>

      {submitted && (
        <p>Thank you for your feedback!</p>
      )}

      <form onSubmit={handleSubmit}>
        <input
          name="name"
          placeholder="Your Name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <input
          name="email"
          type="email"
          placeholder="Your Email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <textarea
          name="message"
          placeholder="Write your feedback..."
          value={form.message}
          onChange={handleChange}
          required
        />

        <button type="submit">
          Submit Feedback
        </button>
      </form>
    </section>
  );
}

export default Feedback;
