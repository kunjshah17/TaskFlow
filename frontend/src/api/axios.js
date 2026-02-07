import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:3000/api/v1/user",
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.response.use(
    response => response,
    async (error) => {
        if (!error.config || !error.response) {
            return Promise.reject(error);
        }

        const originalRequest = error.config;

        if (
            error.response.status === 401 &&
            !originalRequest._retry &&
            !originalRequest.url.includes("/refresh_token")
        ) {
            originalRequest._retry = true;

            try {
                await axios.post(
                    "http://localhost:3000/api/v1/user/refresh_token",
                    {},
                    { withCredentials: true }
                );

                return api(originalRequest);
            } catch (refreshError) {
                console.error("Session expired", refreshError);
                localStorage.removeItem("user");

                if (typeof window !== "undefined") {
                    window.location.href = "/login";
                }

                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;
