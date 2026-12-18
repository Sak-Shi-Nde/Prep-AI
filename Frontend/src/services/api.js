import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true
});

/* ==========================================================================
   Auth & Student Profile APIs
   ========================================================================== */
export const authApi = {
    register: async (data) => (await api.post("/api/auth/register", data)).data,
    login: async (data) => (await api.post("/api/auth/login", data)).data,
    logout: async () => (await api.get("/api/auth/logout")).data,
    getMe: async () => (await api.get("/api/auth/get-me")).data,
    updateProfile: async (data) => (await api.put("/api/auth/profile", data)).data
};

/* ==========================================================================
   Resume Analyzer APIs
   ========================================================================== */
export const resumeApi = {
    analyze: async (formData) => {
        const response = await api.post("/api/resume/analyze", formData, {
            headers: { "Content-Type": "multipart/form-data" }
        });
        return response.data;
    },
    getHistory: async () => (await api.get("/api/resume/history")).data,
    getById: async (id) => (await api.get(`/api/resume/${id}`)).data,
    delete: async (id) => (await api.delete(`/api/resume/${id}`)).data,
    downloadPdf: async (id) => {
        const response = await api.get(`/api/resume/${id}/download-pdf`, {
            responseType: "blob"
        });
        return response.data;
    }
};

/* ==========================================================================
   Job Match APIs
   ========================================================================== */
export const jobMatchApi = {
    analyze: async (formDataOrJson) => {
        const isFormData = formDataOrJson instanceof FormData;
        const config = isFormData ? { headers: { "Content-Type": "multipart/form-data" } } : {};
        const response = await api.post("/api/job-match/analyze", formDataOrJson, config);
        return response.data;
    },
    getHistory: async () => (await api.get("/api/job-match/history")).data,
    getById: async (id) => (await api.get(`/api/job-match/${id}`)).data,
    delete: async (id) => (await api.delete(`/api/job-match/${id}`)).data
};

/* ==========================================================================
   Interview Strategy & Questions APIs
   ========================================================================== */
export const interviewApi = {
    generateReport: async (formData) => {
        const response = await api.post("/api/interview/", formData, {
            headers: { "Content-Type": "multipart/form-data" }
        });
        return response.data;
    },
    getAllReports: async () => (await api.get("/api/interview/")).data,
    getReportById: async (id) => (await api.get(`/api/interview/report/${id}`)).data,
    evaluateAnswer: async (id, data) => (await api.post(`/api/interview/report/${id}/evaluate-answer`, data)).data,
    deleteReport: async (id) => (await api.delete(`/api/interview/report/${id}`)).data,
    downloadResumePdf: async (id) => {
        const response = await api.post(`/api/interview/resume/pdf/${id}`, null, {
            responseType: "blob"
        });
        return response.data;
    }
};

/* ==========================================================================
   Interactive Mock Interview APIs
   ========================================================================== */
export const mockApi = {
    start: async (data) => (await api.post("/api/mock/start", data)).data,
    submitAnswer: async (data) => (await api.post("/api/mock/submit-answer", data)).data,
    complete: async (data) => (await api.post("/api/mock/complete", data)).data,
    getSessions: async () => (await api.get("/api/mock/sessions")).data,
    getSessionById: async (id) => (await api.get(`/api/mock/session/${id}`)).data,
    deleteSession: async (id) => (await api.delete(`/api/mock/session/${id}`)).data
};

/* ==========================================================================
   Learning Roadmap APIs
   ========================================================================== */
export const roadmapApi = {
    generate: async (data) => (await api.post("/api/roadmap/generate", data)).data,
    getAll: async () => (await api.get("/api/roadmap/")).data,
    getById: async (id) => (await api.get(`/api/roadmap/${id}`)).data,
    toggleTask: async (id, data) => (await api.put(`/api/roadmap/${id}/toggle-task`, data)).data,
    delete: async (id) => (await api.delete(`/api/roadmap/${id}`)).data
};

/* ==========================================================================
   Dashboard Analytics API
   ========================================================================== */
export const dashboardApi = {
    getStats: async () => (await api.get("/api/dashboard/stats")).data
};
