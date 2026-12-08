import axios from 'axios';
import { NativeModules, Platform, TurboModuleRegistry } from 'react-native';
import { clearAuthSession } from './authStorage';

const DEFAULT_LAN_HOST = '192.168.1.19';

const extractLanHost = (rawUri) => {
  if (typeof rawUri !== 'string') {
    return null;
  }
  const trimmed = rawUri.trim();
  if (!trimmed) {
    return null;
  }
  // Handle full URLs (http://, exp://, ws://) as well as bare host:port values (hostUri / debuggerHost).
  const match = trimmed.match(/^(?:(?:https?|exp|ws):\/\/)?([^/:?#]+)/i);
  const host = match?.[1];
  if (
    host &&
    host !== 'localhost' &&
    host !== '127.0.0.1' &&
    !host.endsWith('.exp.direct')
  ) {
    return host;
  }
  return null;
};

const getExpoHostCandidate = () => {
  try {
    const Constants = require('expo-constants')?.default;
    return (
      extractLanHost(Constants?.expoConfig?.hostUri) ||
      extractLanHost(Constants?.expoGoConfig?.debuggerHost) ||
      extractLanHost(Constants?.linkingUri)
    );
  } catch {
    return null;
  }
};

const getSourceCodeHostCandidate = () => {
  const turboSourceCode = TurboModuleRegistry?.get?.('SourceCode');
  const scriptURL =
    turboSourceCode?.getConstants?.()?.scriptURL ||
    NativeModules?.SourceCode?.getConstants?.()?.scriptURL ||
    NativeModules?.SourceCode?.scriptURL ||
    '';
  return extractLanHost(scriptURL);
};

const resolveApiBaseUrl = () => {
  const envUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
  if (envUrl) {
    return envUrl.replace(/\/+$/, '');
  }

  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.location?.hostname) {
      const host = window.location.hostname;
      if (host !== 'localhost' && host !== '127.0.0.1') {
        return `http://${host}:8000`;
      }
    }
    return 'http://127.0.0.1:8000';
  }

  const metroHost = getExpoHostCandidate() || getSourceCodeHostCandidate();
  if (metroHost) {
    return `http://${metroHost}:8000`;
  }

  return `http://${DEFAULT_LAN_HOST}:8000`;
};

export const API_BASE_URL = resolveApiBaseUrl();

const PUBLIC_AUTH_PATHS = [
  '/api/patient_accounts/register/',
  '/api/patient_accounts/login/',
  '/api/patient_accounts/forgot-password/',
  '/api/patient_accounts/verify-otp/',
  '/api/patient_accounts/reset-password/',
];

let inMemoryAccessToken = null;

export const setAuthToken = (token) => {
  inMemoryAccessToken = token || null;
};

export const getAuthToken = () => inMemoryAccessToken;

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

axiosClient.interceptors.request.use(
  (config) => {
    const requestUrl = config?.url || '';
    const isPublicAuth =
      Boolean(config?.skipAuth) ||
      PUBLIC_AUTH_PATHS.some((path) => requestUrl.includes(path));

    if (!isPublicAuth && inMemoryAccessToken) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${inMemoryAccessToken}`;
    } else if (isPublicAuth && config?.headers?.Authorization) {
      delete config.headers.Authorization;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;
    const config = error?.config;
    const sentAuthHeader = Boolean(config?.headers?.Authorization);

    // If a non-public call fails with 401 due to an expired/invalid saved JWT,
    // clear the stale token so subsequent requests (like login/register/profile) are unaffected.
    if (status === 401 && sentAuthHeader && !config?._retriedWithoutAuth) {
      inMemoryAccessToken = null;
      await clearAuthSession();

      if (
        config?.url?.includes('/api/patient_accounts/profile/') ||
        config?.url?.includes('/api/patient_accounts/profile/update/')
      ) {
        config._retriedWithoutAuth = true;
        delete config.headers.Authorization;
        config.skipAuth = true;
        return axiosClient(config);
      }
    }

    return Promise.reject(error);
  }
);

const FIELD_LABELS = {
  full_name: 'Full Name',
  date_of_birth: 'Date of Birth',
  gender: 'Gender',
  mobile_number: 'Mobile Number',
  email: 'Email Address',
  blood_group: 'Blood Group',
  aadhar_number: 'Aadhaar Number',
  address: 'Address',
  emergency_contact_number: 'Emergency Contact',
  password: 'Password',
  confirm_password: 'Confirm Password',
  new_password: 'New Password',
  otp: 'OTP',
  non_field_errors: 'Error',
};

export const extractApiErrorMessage = (
  error,
  fallbackMessage = 'Something went wrong. Please try again.'
) => {
  if (!error) return fallbackMessage;

  const data = error?.response?.data;
  if (data) {
    if (data.errors && typeof data.errors === 'object') {
      const messages = [];
      Object.entries(data.errors).forEach(([field, val]) => {
        const label = FIELD_LABELS[field] || field;
        if (Array.isArray(val) && val.length > 0) {
          messages.push(
            field === 'non_field_errors' ? String(val[0]) : `${label}: ${val[0]}`
          );
        } else if (typeof val === 'string') {
          messages.push(
            field === 'non_field_errors' ? val : `${label}: ${val}`
          );
        }
      });
      if (messages.length > 0) {
        return messages.join('\n');
      }
    }

    if (typeof data.message === 'string' && data.message.trim()) {
      return data.message;
    }
    if (typeof data.detail === 'string' && data.detail.trim()) {
      return data.detail;
    }
    if (typeof data.error === 'string' && data.error.trim()) {
      return data.error;
    }
  }

  if (error?.response?.status === 404) {
    const reqPath = error?.config?.url || '';
    return reqPath
      ? `Endpoint not found on server (HTTP 404): ${reqPath}`
      : 'Endpoint not found on server (HTTP 404).';
  }

  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please check your connection and try again.';
  }

  if (!error.response) {
    return 'Unable to connect to the server. Please ensure the backend server is running and try again.';
  }

  return fallbackMessage;
};

export default axiosClient;
