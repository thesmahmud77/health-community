import axios from "axios";

const baseurl = axios.create({
  baseURL: process.env.BASE_URL,
  withCredentials: true,
});

export default baseurl;
