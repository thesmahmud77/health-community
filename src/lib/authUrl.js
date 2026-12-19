import axios from "axios";

const authUrl = axios.create({
  baseURL: "http://localhost:5000/auth/me",
});

export default authUrl;
