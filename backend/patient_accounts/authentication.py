from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.exceptions import AuthenticationFailed

from patient_accounts.db import patients_collection


# ==========================================
# MONGODB PATIENT USER
# ==========================================

class PatientUser:

    def __init__(self, patient):

        self.patient_id = patient["patient_id"]
        self.full_name = patient["full_name"]
        self.email = patient["email"]
        self.mobile_number = patient["mobile_number"]

        self.is_authenticated = True
        self.is_active = patient.get("is_active", False)


# CUSTOM PATIENT JWT AUTHENTICATION

class PatientJWTAuthentication(JWTAuthentication):

    def get_user(self, validated_token):

        patient_id = validated_token.get("patient_id")

        if not patient_id:
            raise AuthenticationFailed(
                "Token does not contain patient information."
            )

        patient = patients_collection.find_one(
            {"patient_id": patient_id}
        )

        if not patient:
            raise AuthenticationFailed(
                "Patient not found."
            )

        if not patient.get("is_active", False):
            raise AuthenticationFailed(
                "Patient account is inactive."
            )

        return PatientUser(patient)