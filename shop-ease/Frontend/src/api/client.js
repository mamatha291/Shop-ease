import axios from 'axios';

// All requests go through the Vite dev-server proxy (see vite.config.js),
// which forwards /api/* and /admin/* to the Spring Boot backend on :9000.
// withCredentials is required because the backend authenticates using an
// httpOnly "authToken" cookie set at login time.
const api = axios.create({
  baseURL: '/',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

export default api;
