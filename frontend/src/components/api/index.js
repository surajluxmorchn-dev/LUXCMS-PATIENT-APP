export {
  default as axiosClient,
  API_BASE_URL,
  setAuthToken,
  getAuthToken,
  extractApiErrorMessage,
} from './axiosClient';

export { showAlert, showConfirm } from './alertHelper';

export {
  saveAuthSession,
  loadAuthSession,
  clearAuthSession,
} from './authStorage';

export {
  registerPatient,
  loginPatient,
  forgotPassword,
  resendPasswordOtp,
  verifyOtp,
  resetPassword,
  getPatientProfile,
  updatePatientProfile,
} from './patientAuthApi';

export {
  getFamilyMembers,
  addFamilyMember,
  getDepartments,
  getHealthIssues,
  getDoctors,
  getDoctorProfile,
  getAvailableSlots,
  bookAppointment,
  getMyAppointments,
  rescheduleAppointment,
  cancelAppointment,
  initiateAppointmentPayment,
  createRazorpayOrder,
  verifyRazorpayPayment,
  getMedicalRecords,
  getLaboratoryReports,
  getMedicalHistory,
  getQueueStatus,
  getQueueDetails,
  checkInQueue,
  cancelQueueToken,
  getPrescriptions,
  getRefillRequests,
  requestPrescriptionRefill,
  getMedicineOrders,
  createMedicineOrder,
  getMedicineOrderTracking,
  getFollowUpAppointments,
  bookFollowUpAppointment,
  submitAppointmentReview,
} from './patientPortalApi';

export {
  getDepartmentVisual,
  getDoctorImages,
  mapBackendDoctor,
  formatTime24To12,
  formatIsoDateToDisplay,
  getWeekdayName,
  formatDateObjToIso,
  formatDateObjToDisplay,
} from './clinicalMappers';
