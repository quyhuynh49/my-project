import axios from "axios";

export const isClient: boolean = typeof window === "undefined";

export const api = axios.create({
  baseURL: isClient ? `${process.env.APP_ORIGIN}/api` : "/api",
  withCredentials: true,
});
