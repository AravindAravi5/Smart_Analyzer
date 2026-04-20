const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

const buildHeaders = (token, isJson = true) => {
  const headers = {};

  if (isJson) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};

const defaultNetworkError = {
  message: "Unable to reach the server. Make sure the backend is running and MongoDB is connected."
};

const handleResponse = async (response) => {
  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : { message: await response.text() };

  return { ok: response.ok, data };
};

const safeRequest = async (url, options) => {
  try {
    const response = await fetch(url, options);
    return await handleResponse(response);
  } catch (_error) {
    return { ok: false, data: defaultNetworkError };
  }
};

export const registerUser = async (payload) => {
  return safeRequest(`${API_BASE_URL}/register`, {
    method: "POST",
    headers: buildHeaders(null, true),
    body: JSON.stringify(payload)
  });
};

export const loginUser = async (payload) => {
  return safeRequest(`${API_BASE_URL}/login`, {
    method: "POST",
    headers: buildHeaders(null, true),
    body: JSON.stringify(payload)
  });
};

export const fetchDashboard = async (token) => {
  return safeRequest(`${API_BASE_URL}/dashboard`, {
    headers: buildHeaders(token, false)
  });
};

export const uploadLogFile = async (token, file) => {
  const formData = new FormData();
  formData.append("logFile", file);

  return safeRequest(`${API_BASE_URL}/upload`, {
    method: "POST",
    headers: buildHeaders(token, false),
    body: formData
  });
};
