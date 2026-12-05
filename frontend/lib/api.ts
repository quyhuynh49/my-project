import axios from "axios";

const isServer = typeof window === "undefined";

export const api = axios.create({
  baseURL: isServer
    ? `${process.env.INTERNAL_APP_ORIGIN || process.env.APP_ORIGIN}/api`
    : "/api",
  withCredentials: true,
});
