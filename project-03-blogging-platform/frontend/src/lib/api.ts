import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:3002",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const message = error.response?.data?.message;

    if (Array.isArray(message)) {
      return message.join(", ");
    }

    if (typeof message === "string") {
      return message;
    }

    if (!error.response) {
      return "Unable to connect to the server. Check whether the backend is running.";
    }
  }

  return "Something went wrong. Please try again.";
}
