import axiosClient from './axiosClient';

const ACCOUNTS_BASE = '/api/patient_accounts';
const APPOINTMENTS_BASE = '/api/appointments';

const requestWithAltPath = async (method, paths, { params, data } = {}) => {
  let lastError;
  for (let i = 0; i < paths.length; i += 1) {
    try {
      const response = await axiosClient.request({
        method,
        url: paths[i],
        params,
        data,
      });
      return response.data;
    } catch (error) {
      lastError = error;
      if (error?.response?.status !== 404 || i === paths.length - 1) {
        throw error;
      }
    }
  }
  throw lastError;
};


// FAMILY MEMBERS


export const getFamilyMembers = async (patientId) =>
  requestWithAltPath(
    'get',
    [`${ACCOUNTS_BASE}/family-members/`, `${APPOINTMENTS_BASE}/family-members/`],
    { params: { patient_id: patientId } }
  );

export const addFamilyMember = async ({
  owner_patient_id,
  full_name,
  date_of_birth,
  gender,
  mobile_number,
  relationship,
}) =>
  requestWithAltPath(
    'post',
    [`${ACCOUNTS_BASE}/family-members/`, `${APPOINTMENTS_BASE}/family-members/`],
    {
      data: {
        owner_patient_id,
        full_name,
        date_of_birth,
        gender,
        mobile_number,
        relationship,
      },
    }
  );


// HOSPITALS, DEPARTMENTS, HEALTH ISSUES & DOCTORS


export const getHospitals = async () =>
  requestWithAltPath('get', [
    `${ACCOUNTS_BASE}/hospitals/`,
    `${APPOINTMENTS_BASE}/hospitals/`,
  ]);

export const getDepartments = async () =>
  requestWithAltPath('get', [
    `${ACCOUNTS_BASE}/departments/`,
    `${APPOINTMENTS_BASE}/departments/`,
  ]);

export const getHealthIssues = async () =>
  requestWithAltPath('get', [
    `${ACCOUNTS_BASE}/health-issues/`,
    `${APPOINTMENTS_BASE}/health-issues/`,
  ]);

export const getDoctors = async (departmentId, hospitalId) => {
  const params = {};
  if (departmentId) params.department_id = departmentId;
  if (hospitalId) params.hospital_id = hospitalId;
  return requestWithAltPath(
    'get',
    [`${ACCOUNTS_BASE}/doctors/`, `${APPOINTMENTS_BASE}/doctors/`],
    { params }
  );
};

export const getDoctorProfile = async (doctorId) =>
  requestWithAltPath(
    'get',
    [`${ACCOUNTS_BASE}/doctor-profile/`, `${APPOINTMENTS_BASE}/doctor-profile/`],
    { params: { doctor_id: doctorId } }
  );


// APPOINTMENT SLOTS & BOOKING FLOW


export const getAvailableSlots = async ({ doctor_id, appointment_date }) =>
  requestWithAltPath(
    'get',
    [`${ACCOUNTS_BASE}/available-slots/`, `${APPOINTMENTS_BASE}/available-slots/`],
    {
      params: {
        doctor_id,
        appointment_date,
      },
    }
  );

export const bookAppointment = async ({
  booked_by_patient_id,
  booking_for = 'SELF',
  family_member_id = null,
  doctor_id,
  department_id,
  health_issue_id,
  appointment_date,
  start_time,
  patient_notes = '',
  payment_method,
}) => {
  const payload = {
    booked_by_patient_id,
    booking_for,
    doctor_id,
    department_id,
    health_issue_id,
    appointment_date,
    start_time,
    patient_notes,
    payment_method,
  };

  if (booking_for === 'FAMILY' && family_member_id) {
    payload.family_member_id = family_member_id;
  }

  const response = await axiosClient.post(`${APPOINTMENTS_BASE}/book/`, payload);
  return response.data;
};

export const getMyAppointments = async (patientId) => {
  const response = await axiosClient.get(
    `${APPOINTMENTS_BASE}/my-appointments/`,
    {
      params: { patient_id: patientId },
    }
  );
  return response.data;
};

export const rescheduleAppointment = async ({
  appointment_id,
  booked_by_patient_id,
  appointment_date,
  start_time,
  reason = '',
}) => {
  const response = await axiosClient.post(`${APPOINTMENTS_BASE}/reschedule/`, {
    appointment_id,
    booked_by_patient_id,
    appointment_date,
    start_time,
    reason,
  });
  return response.data;
};

export const cancelAppointment = async ({
  appointment_id,
  booked_by_patient_id,
  cancellation_reason,
}) => {
  const response = await axiosClient.post(`${APPOINTMENTS_BASE}/cancel/`, {
    appointment_id,
    booked_by_patient_id,
    cancellation_reason,
  });
  return response.data;
};


// PAYMENTS (PAYU CHECKOUT INITIATION)


export const initiateAppointmentPayment = async ({
  appointment_id,
  booked_by_patient_id,
  payment_method,
}) => {
  const response = await axiosClient.post(`${APPOINTMENTS_BASE}/payment/`, {
    appointment_id,
    booked_by_patient_id,
    payment_method,
  });
  return response.data;
};

export const createRazorpayOrder = async ({ appointment_id }) => {
  const response = await axiosClient.post(
    `${ACCOUNTS_BASE}/payments/create-order/`,
    { appointment_id }
  );
  return response.data;
};

export const verifyRazorpayPayment = async ({
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
}) => {
  const response = await axiosClient.post(
    `${ACCOUNTS_BASE}/payments/verify/`,
    {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    }
  );
  return response.data;
};


// MEDICAL RECORDS, LAB REPORTS & HISTORY

export const getMedicalRecords = async (patientId) => {
  const response = await axiosClient.get(`${ACCOUNTS_BASE}/medical-records/`, {
    params: { patient_id: patientId },
  });
  return response.data;
};

export const getLaboratoryReports = async (patientId) => {
  const response = await axiosClient.get(
    `${ACCOUNTS_BASE}/laboratory-reports/`,
    {
      params: { patient_id: patientId },
    }
  );
  return response.data;
};

export const getMedicalHistory = async (patientId) => {
  const response = await axiosClient.get(`${ACCOUNTS_BASE}/medical-history/`, {
    params: { patient_id: patientId },
  });
  return response.data;
};


// QUEUE MANAGEMENT


export const getQueueStatus = async ({ patient_id, doctor_id, queue_id } = {}) => {
  const params = {};
  if (patient_id) params.patient_id = patient_id;
  if (doctor_id) params.doctor_id = doctor_id;
  if (queue_id) params.queue_id = queue_id;
  const response = await axiosClient.get(`${ACCOUNTS_BASE}/queue/status/`, {
    params,
  });
  return response.data;
};

export const getQueueDetails = async ({ queue_id, patient_id } = {}) => {
  const params = {};
  if (queue_id) params.queue_id = queue_id;
  if (patient_id) params.patient_id = patient_id;
  return requestWithAltPath(
    'get',
    [`${ACCOUNTS_BASE}/queue/status/`, `${ACCOUNTS_BASE}/queue/history/`],
    { params }
  );
};

export const checkInQueue = async ({
  patient_id,
  appointment_id,
  doctor_id,
} = {}) => {
  const payload = { patient_id };
  if (appointment_id) payload.appointment_id = appointment_id;
  if (doctor_id) payload.doctor_id = doctor_id;
  const response = await axiosClient.post(
    `${ACCOUNTS_BASE}/queue/generate/`,
    payload
  );
  return response.data;
};

export const cancelQueueToken = async ({
  queue_id,
  patient_id,
  cancellation_reason = '',
}) => {
  const response = await axiosClient.post(`${ACCOUNTS_BASE}/queue/cancel/`, {
    queue_id,
    patient_id,
    cancellation_reason,
  });
  return response.data;
};


// PRESCRIPTIONS, REFILLS & MEDICINE ORDERS


export const getPrescriptions = async (patientId) => {
  const response = await axiosClient.get(`${ACCOUNTS_BASE}/prescriptions/`, {
    params: { patient_id: patientId },
  });
  return response.data;
};

export const getRefillRequests = async (patientId) => {
  const response = await axiosClient.get(
    `${ACCOUNTS_BASE}/prescriptions/refill/`,
    {
      params: { patient_id: patientId },
    }
  );
  return response.data;
};

export const requestPrescriptionRefill = async ({
  patient_id,
  prescription_id,
  medicines = [],
}) => {
  const response = await axiosClient.post(
    `${ACCOUNTS_BASE}/prescriptions/refill/`,
    {
      patient_id,
      prescription_id,
      medicines,
    }
  );
  return response.data;
};

export const getMedicineOrders = async (patientId) => {
  const response = await axiosClient.get(`${ACCOUNTS_BASE}/medicine-orders/`, {
    params: { patient_id: patientId },
  });
  return response.data;
};

export const createMedicineOrder = async ({
  patient_id,
  prescription_id,
  doctor_id,
  medicines = [],
  consultation_fee = 0,
  delivery_fee = 0,
  total_cost,
  payment_method,
}) => {
  const response = await axiosClient.post(`${ACCOUNTS_BASE}/medicine-orders/`, {
    patient_id,
    prescription_id,
    doctor_id,
    medicines,
    consultation_fee,
    delivery_fee,
    total_cost,
    payment_method,
  });
  return response.data;
};

export const getMedicineOrderTracking = async ({
  order_number,
  patient_id,
} = {}) => {
  const params = {};
  if (patient_id) params.patient_id = patient_id;
  if (order_number) {
    const response = await axiosClient.get(
      `${ACCOUNTS_BASE}/medicine-orders/${encodeURIComponent(order_number)}/tracking/`,
      { params }
    );
    return response.data;
  }
  const response = await axiosClient.get(`${ACCOUNTS_BASE}/medicine-orders/`, {
    params,
  });
  return response.data;
};


// FOLLOW-UPS & FEEDBACK REVIEWS


export const getFollowUpAppointments = async (patientId) =>
  requestWithAltPath(
    'get',
    [
      `${ACCOUNTS_BASE}/follow-up-appointments/book/`,
      `${APPOINTMENTS_BASE}/follow-ups/`,
    ],
    { params: { patient_id: patientId } }
  );

export const bookFollowUpAppointment = async ({
  patient_id,
  consultation_id,
  doctor_id,
  appointment_date,
  time_slot,
}) => {
  const response = await axiosClient.post(
    `${ACCOUNTS_BASE}/follow-up-appointments/book/`,
    {
      patient_id,
      consultation_id,
      doctor_id,
      appointment_date,
      time_slot,
    }
  );
  return response.data;
};

export const submitAppointmentReview = async ({
  patient_id,
  appointment_id,
  doctor_id,
  rating,
  comment = '',
}) => {
  const response = await axiosClient.post(`${APPOINTMENTS_BASE}/reviews/`, {
    patient_id,
    appointment_id,
    doctor_id,
    rating,
    comment,
  });
  return response.data;
};
