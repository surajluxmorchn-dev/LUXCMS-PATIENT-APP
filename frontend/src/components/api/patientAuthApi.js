import axiosClient from './axiosClient';

const BASE_PATH = '/api/patient_accounts';

export const registerPatient = async (payload) => {
  const response = await axiosClient.post(`${BASE_PATH}/register/`, payload, {
    skipAuth: true,
  });
  return response.data;
};

export const loginPatient = async ({ email, password }) => {
  const response = await axiosClient.post(
    `${BASE_PATH}/login/`,
    { email, password },
    { skipAuth: true }
  );
  return response.data;
};

export const forgotPassword = async ({ email }) => {
  const response = await axiosClient.post(
    `${BASE_PATH}/forgot-password/`,
    { email },
    { skipAuth: true }
  );
  return response.data;
};

// Backend ResendOTPView exists in views.py with identical behavior to ForgotPasswordView,
// and urls.py exposes /forgot-password/ for sending/resending password reset OTPs.
export const resendPasswordOtp = async ({ email }) => {
  const response = await axiosClient.post(
    `${BASE_PATH}/forgot-password/`,
    { email },
    { skipAuth: true }
  );
  return response.data;
};

export const verifyOtp = async ({ email, otp }) => {
  const response = await axiosClient.post(
    `${BASE_PATH}/verify-otp/`,
    { email, otp },
    { skipAuth: true }
  );
  return response.data;
};

export const resetPassword = async ({ email, new_password, confirm_password }) => {
  const response = await axiosClient.post(
    `${BASE_PATH}/reset-password/`,
    { email, new_password, confirm_password },
    { skipAuth: true }
  );
  return response.data;
};

export const getPatientProfile = async ({ patient_id, email } = {}) => {
  const params = {};
  if (patient_id) params.patient_id = patient_id;
  if (email) params.email = email;

  const response = await axiosClient.get(`${BASE_PATH}/profile/`, { params });
  return response.data;
};

export const updatePatientProfile = async ({ patient_id, email } = {}, payload) => {
  const params = {};
  if (patient_id) params.patient_id = patient_id;
  if (email) params.email = email;

  const response = await axiosClient.put(`${BASE_PATH}/profile/update/`, payload, {
    params,
  });
  return response.data;
};
