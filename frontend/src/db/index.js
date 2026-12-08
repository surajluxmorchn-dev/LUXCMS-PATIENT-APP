import { createContext, useContext, useState } from 'react';

const UserContext = createContext();

export function mapBackendPatientToUser(patient = {}) {
  if (!patient || typeof patient !== 'object') return {};

  return {
    patientId: patient.patient_id ?? patient.patientId ?? '',
    fullName: patient.full_name ?? patient.fullName ?? '',
    dob: patient.date_of_birth ?? patient.dob ?? '',
    gender: patient.gender ?? '',
    bloodGroup: patient.blood_group ?? patient.bloodGroup ?? '',
    mobile: patient.mobile_number ?? patient.mobile ?? '',
    email: patient.email ?? '',
    aadhar: patient.aadhar_number ?? patient.aadhar ?? '',
    address: patient.address ?? '',
    emergencyContact:
      patient.emergency_contact_number ?? patient.emergencyContact ?? '',
    isActive: patient.is_active ?? patient.isActive ?? true,
    isVerified: patient.is_verified ?? patient.isVerified ?? false,
  };
}
//santhosh
export function UserProvider({ children }) {
  const [userData, setUserData] = useState({});
  const [authTokens, setAuthTokens] = useState(null);

  const updateUserData = (newData = {}) => {
    setUserData((prev) => ({
      ...prev,
      ...newData,
    }));
  };

  const setUserSession = ({ patient, tokens } = {}) => {
    if (tokens) {
      setAuthTokens(tokens);
    }
    if (patient) {
      const mapped = mapBackendPatientToUser(patient);
      updateUserData(mapped);
    }
  };

  const clearUserSession = () => {
    setUserData({});
    setAuthTokens(null);
  };

  return (
    <UserContext.Provider
      value={{
        userData,
        authTokens,
        updateUserData,
        setUserSession,
        clearUserSession,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
//s