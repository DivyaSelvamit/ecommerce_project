import axios from "axios";

const API = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:8000/api/",

  withCredentials: true,

  xsrfCookieName: "csrftoken",

  xsrfHeaderName: "X-CSRFToken",

  withXSRFToken: true,
});

export default API;