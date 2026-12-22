import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8000/api/",

  withCredentials: true,

  xsrfCookieName: "csrftoken",

  xsrfHeaderName: "X-CSRFToken",

  withXSRFToken: true,
});

export default API;