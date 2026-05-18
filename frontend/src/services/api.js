export const API_BASE_URL = "http://localhost:6600/api";

const getToken = () => localStorage.getItem("token");

export const handleApiResponse = async (res) => {
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.message || data.error || "An error occurred");
    }
    return data;
};

export const apiCall = async (endpoint, options = {}) => {
    const token = getToken();
    const headers = { ...options.headers };

    // Only add Content-Type if it's not FormData
    if (!(options.body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
    }

    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    return handleApiResponse(res);
};

export const auth = {
    login: (email, password) => apiCall("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
    register: (name, email, password, role) => apiCall("/auth/register", { method: "POST", body: JSON.stringify({ name, email, password, role }) }),
    getProfile: () => apiCall("/auth/profile", { method: "GET" }),
    getDoctors: () => apiCall("/auth/doctors", { method: "GET" }),
    deleteAccount: () => apiCall("/auth/profile", { method: "DELETE" }),
    updateProfile: (name, specialization) => apiCall("/auth/profile", { method: "PUT", body: JSON.stringify({ name, specialization }) }),
};

export const phr = {
    add: (formData) => apiCall("/phr/add", { method: "POST", body: formData }),
    view: (patientId, recordType) => apiCall(`/phr/view?patient_id=${patientId}&record_type=${recordType}`, { method: "GET" }),
    getMyRecords: (category = 'ALL') => apiCall(`/phr/my-records?category=${category}`, { method: "GET" }),
    delete: (id) => apiCall(`/phr/${id}`, { method: "DELETE" }),
    addComment: (recordId, comment) => apiCall(`/phr/records/${recordId}/comments`, { method: "POST", body: JSON.stringify({ comment }) }),
    getComments: (recordId) => apiCall(`/phr/records/${recordId}/comments`, { method: "GET" }),
    getMyPatients: () => apiCall("/phr/my-patients", { method: "GET" }),
    emergencyAccess: (patientId, justification) => apiCall("/phr/emergency-access", { method: "POST", body: JSON.stringify({ patientId, justification }) }),
};

export const policy = {
    update: (doctorId, recordType, permission, expiresAt) => apiCall("/policy/update", { method: "POST", body: JSON.stringify({ doctor_id: doctorId, record_type: recordType, permission, expires_at: expiresAt }) }),
    getLogs: () => apiCall("/policy/logs", { method: "GET" }),
    clearLogs: () => apiCall("/policy/logs/clear", { method: "DELETE" }),
    deleteLog: (id) => apiCall(`/policy/logs/${id}`, { method: "DELETE" }),
    getMyPolicies: () => apiCall("/policy/my-policies", { method: "GET" }),
    getStats: () => apiCall("/policy/stats", { method: "GET" }),
    deletePolicy: (id) => apiCall(`/policy/${id}`, { method: "DELETE" })
};

export const stats = {
    get: () => apiCall("/stats", { method: "GET" })
};

export const admin = {
    getUsers: () => apiCall("/admin/users", { method: "GET" }),
    getStats: () => apiCall("/admin/stats", { method: "GET" })
};
