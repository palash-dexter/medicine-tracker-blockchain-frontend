const apiUrl = import.meta.env.VITE_API_URL;

if (!apiUrl && import.meta.env.PROD) {
  throw new Error("Missing VITE_API_URL environment variable");
}

export const API_URL: string = apiUrl ?? "http://localhost:8080/api/v1";
