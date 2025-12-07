import axios from "axios";

// lib/api.ts


const RAW_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
// Ensure BASE does not accidentally include a resource prefix like '/users'
let BASE = RAW_BASE;
// strip trailing '/users' if someone set NEXT_PUBLIC_API_URL to include the users prefix
BASE = BASE.replace(/\/users\/?$/, "");
// strip trailing slash
BASE = BASE.replace(/\/$/, "");

const API = axios.create({
  baseURL: BASE, // Use env if provided (normalized)
  headers: {
    "Content-Type": "application/json",
  },
});

// Add request interceptor to include auth token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;

      // 🧠 Resilience: Ensure cookie exists for Server Actions/Middleware
      if (typeof document !== "undefined" && !document.cookie.includes("access=")) {
        document.cookie = `access=${token}; path=/; samesite=lax; max-age=${60 * 60 * 24 * 7}`;
      }
    }

    // Debug logging - handle FormData properly
    if (config.data instanceof FormData) {
      console.log(`🌐 API Request: ${config.method?.toUpperCase()} ${config.url}`, "FormData");
    } else {
      console.log(`🌐 API Request: ${config.method?.toUpperCase()} ${config.url}`, config.data);
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Flag to prevent multiple refresh requests
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

// Add response interceptor for token refresh
API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If 401 and we have a refresh token, try to refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return API(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem("refresh_token");
      if (refreshToken) {
        try {
          const response = await axios.post(
            `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/token/refresh/`,
            { refresh: refreshToken }
          );

          const data = response.data as { access: string };
          const { access } = data;
          localStorage.setItem("access_token", access);

          // Sync cookie for Middleware/Server Components
          document.cookie = `access=${access}; path=/; samesite=lax; max-age=${60 * 60 * 24 * 7}`;

          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${access}`;
          }

          processQueue(null, access);
          return API(originalRequest);
        } catch (refreshError) {
          processQueue(refreshError, null);
          // Refresh failed, logout user
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          localStorage.removeItem("user");
          document.cookie = "access=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
          // avoid automatic redirect in some contexts; throw so callers can handle
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }
    }

    // Richer logging for easier debugging
    const resp = error.response;
    if (resp) {
      console.error(`❌ API Error: ${resp.status} ${resp.statusText || ""}`, {
        url: error.config?.url,
        method: error.config?.method,
        requestData: error.config?.data,
        responseData: resp.data,
        headers: resp.headers,
      });
    } else {
      console.error("❌ API Error: no response", error.message || error);
    }

    return Promise.reject(error);
  }
);

// Admin API endpoints
export const adminAPI = {
  // Admin dashboard
  getDashboard: () => API.get("/users/admin-dashboard/"),

  // Admin quotes
  createQuote: (data: any) => API.post("/api/admin/quotes/", data),

  // Admin templates
  createTemplate: (data: any) => API.post("/api/admin/templates/", data),
};

// Fix API calls to use correct endpoints
export const pagesAPI = {
  // Get all user pages
  getPages: () => API.get("/api/pages/"),

  // Get single page
  getPage: (id: string) => API.get(`/api/pages/${id}/`),

  // Create new page - Updated to support both legacy and new content formats
  createPage: (data: { title: string; content_blocks?: any[]; content?: any }) =>
    API.post("/api/pages/", data),

  // Update page with optimistic locking - Support both content formats
  updatePage: (id: string, data: any, etag?: string) => {
    const headers: any = {};
    if (etag) headers["If-Match"] = etag;
    return API.patch(`/api/pages/${id}/`, data, { headers });
  },

  // Delete page (soft)
  deletePage: (id: string) => API.delete(`/api/pages/${id}/soft_delete/`),

  // Get deleted pages
  getDeletedPages: () => API.get("/api/pages/deleted/"),

  // Restore deleted page
  restorePage: (id: string) => API.post(`/api/pages/${id}/restore/`, {}),

  // Permanent delete
  hardDeletePage: (id: string) => API.delete(`/api/pages/${id}/hard_delete/`),

  // Empty trash
  emptyTrash: () => API.post("/api/pages/empty_trash/", {}),

  // Get all quotes
  getQuotes: () => API.get("/api/quotes/"),

  // Get random quote
  getRandomQuote: () => API.get("/api/quotes/random/"),
};

// User API endpoints - these will use the base URL with "users/"
export const userAPI = {
  // Settings endpoints - no additional "users/" needed
  getSettings: () => API.get("/users/settings/"),
  updateSettings: (data: any) => API.patch("/users/settings/", data),

  // Profile endpoints
  updateProfile: (data: any) => API.patch("/users/profile/", data),

  // Authentication endpoints
  login: (data: any) => API.post("/users/login/", data),
  register: (data: any) => API.post("/users/register/", data),

  // Roadmap generation
  generateRoadmap: (goal: string) => API.post("/users/generate-roadmap/", { goal }),
  getRoadmap: () => API.get("/users/get-roadmap/"),

  // User Goals
  getGoals: () => API.get("/users/goals/"),
  createGoal: (data: any) => API.post("/users/goals/", data),
  updateGoal: (id: string, data: any) => API.put(`/users/goals/${id}/`, data),
  deleteGoal: (id: string) => API.delete(`/users/goals/${id}/`),

  // Task completion
  completeTask: (taskId: number) => API.post("/users/complete-task/", { task_id: taskId }),

  // Other user endpoints
  todoComplete: (pageId: string, blockId: string) =>
    API.post("/users/todo-complete/", { page_id: pageId, block_id: blockId }),
  checkIn: () => API.post("/users/checkin/"),
  changePassword: (data: any) => API.post("/users/change-password/", data),
  exportData: () => API.get("/users/export-data/", { responseType: "blob" }),
  deleteAccount: () => API.delete("/users/delete-account/"),
  uploadAvatar: (formData: FormData) => {
    // Don't set Content-Type header for FormData - let browser set it with boundary
    return API.post("/users/upload-avatar/", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },
  getDashboard: () => API.get("/users/dashboard/"),
};

// Standalone exports using the authenticated API instance
export const getTemplates = () => API.get("/api/templates/");
export const createTemplate = (data: any) => API.post("/api/templates/", data);
export const updateTemplate = (id: string, data: any) => API.put(`/api/templates/${id}/`, data);

export const getDashboard = () => API.get("/users/admin-dashboard/");
export const createQuote = (data: any) => API.post("/api/quotes/", data);

export default API;