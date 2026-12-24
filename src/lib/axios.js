import axios from "axios";

const baseurl = axios.create({
  baseURL: "https://health-community-server.vercel.app",
  withCredentials: true,
});

export default baseurl;
