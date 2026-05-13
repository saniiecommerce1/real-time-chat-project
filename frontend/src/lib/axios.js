import axios from "axios";

export const apiClient = axios.create({
  baseURL: import.meta.env.MODE === 'development' ? "/api" : "/api",
  withCredentials: true,
});


// export const apiClient = axios.create({
//   baseURL: import.meta.env.MODE === 'development' ? "http://localhost:5000/api" : "/api",
//   withCredentials: true,
// });


// import.meta.env.MODE is 'development' or 'production' is builin in vite
