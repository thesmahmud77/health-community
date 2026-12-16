import axios from "axios";

const adminUrl = axios.create({
  baseURL: "http://localhost:5000/admin",
});

export default adminUrl;
