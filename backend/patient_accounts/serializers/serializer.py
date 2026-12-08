from datetime import datetime
from django.utils import timezone
from patient_accounts.models.model import (
    doctors_collection,
    departments_collection,
    health_issues_collection,
    family_members_collection,
)
import re

from rest_framework import serializers

from patient_accounts.db import patients_collection


EMAIL_ADDRESS_REGEX = re.compile(
    r"[A-Za-z][A-Za-z0-9_%+-]*(?:\.[A-Za-z0-9_%+-]+)*"
    r"@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}"
)


class PatientRegistrationSerializer(serializers.Serializer):

    # Personal Information
    full_name = serializers.CharField(max_length=100)

    date_of_birth = serializers.DateField(
        input_formats=["%Y-%m-%d"]
    )

    gender = serializers.ChoiceField(
        choices=["Male", "Female", "Other"]
    )

    # Contact Information
    mobile_number = serializers.CharField(max_length=10)

    email = serializers.EmailField(
        trim_whitespace=False,
        error_messages={
            "invalid": "Please enter a valid email address."
        }
    )

    # Additional Information
    blood_group = serializers.ChoiceField(
        choices=[
            "A+", "A-", "B+", "B-",
            "O+", "O-", "AB+", "AB-"
        ]
    )

    aadhar_number = serializers.CharField(
        max_length=12,
        required=False,
        allow_blank=True
    )

    address = serializers.CharField()

    emergency_contact_number = serializers.CharField(
        max_length=10
    )

    # Authentication
    password = serializers.CharField(
        write_only=True,
        min_length=8,
        max_length=22
    )

    confirm_password = serializers.CharField(
        write_only=True,
        max_length=22
    )

    # Mobile Number Validation
    def validate_mobile_number(self, value):

        if not re.fullmatch(r"[6-9][0-9]{9}", value):
            raise serializers.ValidationError(
                "Enter a valid 10-digit Indian mobile number."
            )

        return value

    def validate_full_name(self, value):

        if not all(part.isalpha() for part in value.split()):
            raise serializers.ValidationError(
                "Name must contain only alphabetic characters and spaces."
            )

        return value

    # Email Validation
    def validate_email(self, value):

        value = value.lower()

        if not EMAIL_ADDRESS_REGEX.fullmatch(value):
            raise serializers.ValidationError(
                "Please enter a valid email address."
            )

        if patients_collection.find_one({"email": value}):
            raise serializers.ValidationError(
                "This email address is already registered."
            )

        return value

    # Aadhaar Validation
    def validate_aadhar_number(self, value):

        if value and not re.fullmatch(r"[0-9]{12}", value):
            raise serializers.ValidationError(
                "Aadhaar number must contain exactly 12 digits."
            )

        if value and patients_collection.find_one(
            {"aadhar_number": value}
        ):
            raise serializers.ValidationError(
                "This Aadhaar number is already registered."
            )

        return value or None

    # Password Validation
    def validate_password(self, value):

        if not re.search(r"[A-Z]", value):
            raise serializers.ValidationError(
                "Password must contain an uppercase letter."
            )

        if not re.search(r"[a-z]", value):
            raise serializers.ValidationError(
                "Password must contain a lowercase letter."
            )

        if not re.search(r"[0-9]", value):
            raise serializers.ValidationError(
                "Password must contain a number."
            )

        if not re.search(r"[^A-Za-z0-9]", value):
            raise serializers.ValidationError(
                "Password must contain a special character."
            )

        return value

    # Emergency Contact Validation
    def validate_emergency_contact_number(self, value):

        if not re.fullmatch(r"[6-9][0-9]{9}", value):
            raise serializers.ValidationError(
                "Enter a valid emergency contact number."
            )

        return value

    # Confirm Password Validation
    def validate(self, attrs):

        if attrs["password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({
                "confirm_password": "Passwords do not match."
            })

        return attrs


# PATIENT LOGIN SERIALIZER

class PatientLoginSerializer(serializers.Serializer):

    email = serializers.EmailField()

    password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

    def validate_email(self, value):

        return value.lower().strip()


# FORGOT PASSWORD SERIALIZER

class ForgotPasswordSerializer(serializers.Serializer):

    email = serializers.EmailField()

    def validate_email(self, value):
        return value.lower().strip()


# VERIFY PASSWORD RESET OTP SERIALIZER

class VerifyOTPSerializer(serializers.Serializer):

    email = serializers.EmailField()

    otp = serializers.CharField(
        min_length=6,
        max_length=6
    )

    def validate_email(self, value):
        return value.lower().strip()

    def validate_otp(self, value):

        if not value.isdigit():
            raise serializers.ValidationError(
                "OTP must contain exactly 6 digits."
            )

        return value


# RESET PASSWORD SERIALIZER

class ResetPasswordSerializer(serializers.Serializer):

    email = serializers.EmailField()

    new_password = serializers.CharField(
        write_only=True,
        min_length=8,
        max_length=22
    )

    confirm_password = serializers.CharField(
        write_only=True,
        max_length=22
    )

    def validate_email(self, value):
        return value.lower().strip()

    def validate_new_password(self, value):

        if not re.search(r"[A-Z]", value):
            raise serializers.ValidationError(
                "Password must contain an uppercase letter."
            )

        if not re.search(r"[a-z]", value):
            raise serializers.ValidationError(
                "Password must contain a lowercase letter."
            )

        if not re.search(r"[0-9]", value):
            raise serializers.ValidationError(
                "Password must contain a number."
            )

        if not re.search(r"[^A-Za-z0-9]", value):
            raise serializers.ValidationError(
                "Password must contain a special character."
            )

        return value

    def validate(self, attrs):

        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({
                "confirm_password": "Passwords do not match."
            })

        return attrs



class PatientProfileUpdateSerializer(serializers.Serializer):

    full_name = serializers.CharField(
        required=False,
        max_length=150
    )

    date_of_birth = serializers.DateField(
        required=False
    )

    gender = serializers.CharField(
        required=False,
        max_length=20
    )

    mobile_number = serializers.RegexField(
        regex=r"^[6-9][0-9]{9}$",
        required=False
    )

    blood_group = serializers.CharField(
        required=False,
        max_length=5
    )

    aadhar_number = serializers.RegexField(
        regex=r"^[0-9]{12}$",
        required=False,
        allow_blank=True
    )

    address = serializers.CharField(
        required=False,
        allow_blank=True
    )

    emergency_contact_number = serializers.RegexField(
        regex=r"^[6-9][0-9]{9}$",
        required=False
    )

    def validate(self, attrs):

        if not attrs:
            raise serializers.ValidationError(
                "Please provide at least one field to update."
            )

        return attrs

    def validate_full_name(self, value):

        if not all(part.isalpha() for part in value.split()):
            raise serializers.ValidationError(
                "Name must contain only alphabetic characters and spaces."
            )

        return value

    def validate_aadhar_number(self, value):

        if value:
            patient_id = self.context.get("patient_id")
            query = {"aadhar_number": value}
            if patient_id:
                query["patient_id"] = {"$ne": patient_id}

            if patients_collection.find_one(query):
                raise serializers.ValidationError(
                    "This Aadhaar number is already registered."
                )

        return value


# QUEUE TOKEN GENERATION SERIALIZER

class QueueTokenGenerationSerializer(serializers.Serializer):

    doctor_id = serializers.CharField(
        max_length=50
    )


# PATIENT CLINICAL DETAILS SERIALIZER

class ClinicalDetailsSerializer(serializers.Serializer):

    consultation_id = serializers.CharField()

    patient_id = serializers.CharField()

    doctor_id = serializers.CharField()

    chief_complaint = serializers.CharField()

    diagnosis = serializers.CharField()

    clinical_findings = serializers.JSONField()

    vitals = serializers.JSONField()

    treatment_plan = serializers.CharField()

    follow_up = serializers.CharField()

    consultation_status = serializers.CharField()

    created_at = serializers.DateTimeField()

    updated_at = serializers.DateTimeField()


# PRESCRIBED MEDICINE SERIALIZER

class PrescribedMedicineSerializer(serializers.Serializer):

    medicine_name = serializers.CharField(max_length=150)

    dosage = serializers.CharField(max_length=100)

    frequency = serializers.CharField(max_length=100)

    duration = serializers.CharField(max_length=100)

    price = serializers.FloatField(min_value=0)


# PATIENT PRESCRIPTION SERIALIZER

class PatientPrescriptionSerializer(serializers.Serializer):

    prescription_id = serializers.CharField()

    consultation_id = serializers.CharField()

    patient_id = serializers.CharField()

    doctor_id = serializers.CharField()

    medicines = PrescribedMedicineSerializer(many=True)

    total_cost = serializers.FloatField(min_value=0)

    created_at = serializers.DateTimeField()



# HOSPITAL DETAILS SERIALIZER

class HospitalDetailsSerializer(serializers.Serializer):

    name = serializers.CharField()

    address = serializers.CharField()

    phone_number = serializers.CharField()


# PRESCRIPTION PATIENT DETAILS SERIALIZER

class PrescriptionPatientSerializer(serializers.Serializer):

    patient_id = serializers.CharField()

    full_name = serializers.CharField()


# PRESCRIPTION DOCTOR DETAILS SERIALIZER

class PrescriptionDoctorSerializer(serializers.Serializer):

    doctor_id = serializers.CharField()

    full_name = serializers.CharField()

    qualification = serializers.CharField(
        allow_null=True,
        required=False
    )

    registration_number = serializers.CharField(
        allow_null=True,
        required=False
    )

    signature_url = serializers.CharField(
        allow_null=True,
        required=False
    )


# PRESCRIPTION CONSULTATION SERIALIZER

class PrescriptionConsultationSerializer(serializers.Serializer):

    consultation_id = serializers.CharField()

    diagnosis = serializers.CharField()


# COMPLETE PRESCRIPTION SERIALIZER

class CompletePrescriptionSerializer(serializers.Serializer):

    prescription_id = serializers.CharField()

    hospital = HospitalDetailsSerializer()

    patient = PrescriptionPatientSerializer()

    doctor = PrescriptionDoctorSerializer()

    consultation = PrescriptionConsultationSerializer()

    medicines = PrescribedMedicineSerializer(many=True)

    total_cost = serializers.FloatField(min_value=0)



# FOLLOW-UP APPOINTMENT SERIALIZER

class FollowUpAppointmentSerializer(serializers.Serializer):

    consultation_id = serializers.CharField(
        max_length=50
    )

    doctor_id = serializers.CharField(
        max_length=50
    )

    appointment_date = serializers.DateField()

    time_slot = serializers.CharField(
        max_length=50
    )



# PRESCRIPTION REFILL SERIALIZER

class PrescriptionRefillSerializer(serializers.Serializer):

    prescription_id = serializers.CharField(
        max_length=50
    )

    medicines = serializers.ListField(
        child=serializers.DictField(),
        allow_empty=False
    )


class PatientLaboratoryReportsSerializer(serializers.Serializer):

    patient_id = serializers.CharField(
        required=True,
        max_length=100
    )

    def validate_patient_id(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Patient ID is required.")
        return value



# --------------------------------------------------
# COMMON VALIDATION
# --------------------------------------------------

def validate_patient_exists(patient_id):
    patient_id = patient_id.strip()

    if not patient_id:
        raise serializers.ValidationError(
            "Patient ID is required."
        )

    if not patients_collection.find_one({
        "patient_id": patient_id
    }):
        raise serializers.ValidationError(
            "Patient account not found."
        )


def validate_non_empty(value, field_name):
    value = value.strip()

    if not value:
        raise serializers.ValidationError(
            f"{field_name} cannot be empty."
        )

    return value


def validate_future_appointment(appointment_date, start_time):
    appointment_datetime = datetime.combine(
        appointment_date,
        start_time
    )

    if timezone.is_naive(appointment_datetime):
        appointment_datetime = timezone.make_aware(
            appointment_datetime,
            timezone.get_current_timezone()
        )

    if appointment_datetime <= timezone.now():
        raise serializers.ValidationError(
            "Appointment date and time must be in the future."
        )


# --------------------------------------------------
# 1. FAMILY MEMBER SERIALIZER
# --------------------------------------------------

class FamilyMemberSerializer(serializers.Serializer):

    full_name = serializers.CharField(max_length=150)

    date_of_birth = serializers.DateField()

    gender = serializers.ChoiceField(
        choices=["Male", "Female", "Other"]
    )

    mobile_number = serializers.RegexField(
        regex=r"^[6-9]\d{9}$",
        error_messages={
            "invalid": "Enter a valid 10-digit Indian mobile number."
        }
    )

    relationship = serializers.CharField(max_length=50)

    def validate_full_name(self, value):
        return validate_non_empty(value, "Full name")

    def validate_date_of_birth(self, value):
        if value > timezone.localdate():
            raise serializers.ValidationError(
                "Date of birth cannot be in the future."
            )

        return value

    def validate_relationship(self, value):
        return validate_non_empty(value, "Relationship")


# --------------------------------------------------
# 2. APPOINTMENT BOOKING SERIALIZER
# --------------------------------------------------

class AppointmentBookingSerializer(serializers.Serializer):

    booked_by_patient_id = serializers.CharField()

    booking_for = serializers.ChoiceField(
        choices=["SELF", "FAMILY"]
    )

    family_member_id = serializers.CharField(
        required=False,
        allow_blank=True,
        allow_null=True
    )

    doctor_id = serializers.CharField()

    department_id = serializers.CharField()

    health_issue_id = serializers.CharField()

    appointment_date = serializers.DateField()

    start_time = serializers.TimeField(
        input_formats=["%H:%M"]
    )

    patient_notes = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=1000
    )

    payment_method = serializers.ChoiceField(
        choices=["UPI", "CARD", "NET_BANKING", "CASH"]
    )

    def validate_booked_by_patient_id(self, value):
        value = validate_non_empty(
            value, "Patient ID"
        )
        validate_patient_exists(value)
        return value

    def validate_doctor_id(self, value):
        return validate_non_empty(value, "Doctor ID")

    def validate_department_id(self, value):
        return validate_non_empty(value, "Department ID")

    def validate_health_issue_id(self, value):
        return validate_non_empty(value, "Health issue ID")

    def validate(self, attrs):

        patient_id = attrs["booked_by_patient_id"]
        booking_for = attrs["booking_for"]
        family_member_id = attrs.get("family_member_id")

        # SELF / FAMILY VALIDATION

        if booking_for == "SELF":

            if family_member_id:
                raise serializers.ValidationError({
                    "family_member_id":
                    "Family member ID must not be provided for SELF booking."
                })

        elif booking_for == "FAMILY":

            if not family_member_id or not family_member_id.strip():
                raise serializers.ValidationError({
                    "family_member_id":
                    "Family member ID is required for FAMILY booking."
                })

            family_member_id = family_member_id.strip()
            attrs["family_member_id"] = family_member_id

            member = family_members_collection.find_one({
                "family_member_id": family_member_id,
                "owner_patient_id": patient_id,
                "is_active": True
            })

            if not member:
                raise serializers.ValidationError({
                    "family_member_id":
                    "Family member not found for this patient."
                })

        # DOCTOR VALIDATION

        doctor = doctors_collection.find_one({
            "doctor_id": attrs["doctor_id"],
            "is_active": True
        })

        if not doctor:
            raise serializers.ValidationError({
                "doctor_id": "Doctor is not available."
            })

        # DEPARTMENT VALIDATION

        department = departments_collection.find_one({
            "department_id": attrs["department_id"],
            "is_active": True
        })

        if not department:
            raise serializers.ValidationError({
                "department_id": "Department not found."
            })

        if doctor.get("department_id") != attrs["department_id"]:
            raise serializers.ValidationError({
                "department_id":
                "Selected doctor does not belong to this department."
            })

        # HEALTH ISSUE VALIDATION

        issue = health_issues_collection.find_one({
            "issue_id": attrs["health_issue_id"],
            "is_active": True
        })

        if not issue:
            raise serializers.ValidationError({
                "health_issue_id": "Health issue not found."
            })

        # APPOINTMENT DATE AND TIME VALIDATION

        validate_future_appointment(
            attrs["appointment_date"],
            attrs["start_time"]
        )

        return attrs


# --------------------------------------------------
# 3. APPOINTMENT RESCHEDULE SERIALIZER
# --------------------------------------------------

class AppointmentRescheduleSerializer(serializers.Serializer):

    appointment_id = serializers.CharField()

    booked_by_patient_id = serializers.CharField()

    appointment_date = serializers.DateField()

    start_time = serializers.TimeField(
        input_formats=["%H:%M"]
    )

    reason = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=500
    )

    def validate_appointment_id(self, value):
        return validate_non_empty(value, "Appointment ID")

    def validate_booked_by_patient_id(self, value):
        value = validate_non_empty(value, "Patient ID")
        validate_patient_exists(value)
        return value

    def validate(self, attrs):

        validate_future_appointment(
            attrs["appointment_date"],
            attrs["start_time"]
        )

        return attrs


# --------------------------------------------------
# 4. APPOINTMENT CANCELLATION SERIALIZER
# --------------------------------------------------

class AppointmentCancellationSerializer(serializers.Serializer):

    appointment_id = serializers.CharField()

    booked_by_patient_id = serializers.CharField()

    cancellation_reason = serializers.CharField(
        required=True,
        allow_blank=False,
        max_length=500
    )

    def validate_appointment_id(self, value):
        return validate_non_empty(value, "Appointment ID")

    def validate_booked_by_patient_id(self, value):
        value = validate_non_empty(value, "Patient ID")
        validate_patient_exists(value)
        return value

    def validate_cancellation_reason(self, value):
        return validate_non_empty(
            value, "Cancellation reason"
        )


# --------------------------------------------------
# 5. APPOINTMENT PAYMENT SERIALIZER
# --------------------------------------------------

class AppointmentPaymentSerializer(serializers.Serializer):

    appointment_id = serializers.CharField()

    booked_by_patient_id = serializers.CharField()

    payment_method = serializers.ChoiceField(
        choices=["UPI", "CARD", "NET_BANKING", "CASH"]
    )

    def validate_appointment_id(self, value):
        return validate_non_empty(value, "Appointment ID")

    def validate_booked_by_patient_id(self, value):
        value = validate_non_empty(value, "Patient ID")
        validate_patient_exists(value)
        return value
