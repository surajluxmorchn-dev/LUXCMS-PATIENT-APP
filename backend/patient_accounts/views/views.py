from datetime import timedelta
from decimal import Decimal, InvalidOperation
from django.conf import settings
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from patient_accounts.services.payu_service import (
    generate_payu_payment_hash,
    verify_payu_response_hash,
    verify_payment_with_payu,
)
from patient_accounts.models.model import (
    hospitals_collection,
    health_issues_collection,
    departments_collection,
    doctors_collection,
    doctor_schedules_collection,
    appointments_collection,
    appointment_slots_collection,
    payments_collection,
    reschedules_collection,
    cancellations_collection,
    family_members_collection,
    PAYMENT_FAILED,
    APPOINTMENT_PENDING,
    APPOINTMENT_CONFIRMED,
    APPOINTMENT_RESCHEDULED,
    APPOINTMENT_CANCELLED,
    PAYMENT_PENDING,
    PAYMENT_SUCCESS,
    PAYMENT_METHOD_UPI,
    PAYMENT_METHOD_CARD,
    PAYMENT_METHOD_NET_BANKING,
    SLOT_AVAILABLE,
    SLOT_RESERVED,
    SLOT_BOOKED,
    current_time,
    generate_id,
    create_family_member_document,
    create_appointment_document,
    create_payment_document,
    create_reschedule_document,
    create_cancellation_document,
    reserve_appointment_slot,
    release_appointment_slot,
    confirm_appointment_after_payment,
)
from patient_accounts.serializers.serializer import (
    FamilyMemberSerializer,
    AppointmentBookingSerializer,
    AppointmentRescheduleSerializer,
    AppointmentCancellationSerializer,
    AppointmentPaymentSerializer,
)
from datetime import datetime, date, time
from uuid import uuid4

from bson import ObjectId
from bson.decimal128 import Decimal128

from django.contrib.auth.hashers import check_password
from django.core.mail import send_mail
from django.utils import timezone

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated

from rest_framework_simplejwt.tokens import RefreshToken

from pymongo.errors import PyMongoError, DuplicateKeyError

from patient_accounts.serializers.serializer import (
    PatientRegistrationSerializer,
    PatientLoginSerializer,
    ForgotPasswordSerializer,
    VerifyOTPSerializer,
    ResetPasswordSerializer,
    PatientProfileUpdateSerializer,
    QueueTokenGenerationSerializer,
    ClinicalDetailsSerializer,
    PatientPrescriptionSerializer,
    CompletePrescriptionSerializer,
    FollowUpAppointmentSerializer,
    PrescriptionRefillSerializer,
    PatientLaboratoryReportsSerializer,
)

from patient_accounts.models.model import (
    create_patient_document,
    generate_password_reset_otp,
    generate_queue_token,
    get_patient_queue_status,
    cancel_patient_queue_token,
    get_patient_queue_history,
    get_patient_clinical_details,
    get_patient_prescriptions,
    get_complete_patient_prescription,
    book_follow_up_appointment,
    get_patient_medicine_order_tracking,
    submit_prescription_refill,
)

from io import BytesIO
from xml.sax.saxutils import escape

from django.http import HttpResponse

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)

from patient_accounts.db import (
    patients_collection,
    otp_collection,
    doctors_collection,
    hospitals_collection,
    consultations_collection,
    prescriptions_collection,
    laboratory_reports_collection,
    allergies_collection,
    chronic_conditions_collection,
    follow_up_appointments_collection,
    medicine_orders_collection,
    refill_requests_collection,
)


# PATIENT REGISTRATION

class PatientRegistrationView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = PatientRegistrationSerializer(
            data=request.data
        )

        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "message": "Registration validation failed.",
                    "errors": serializer.errors
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            patient = create_patient_document(
                serializer.validated_data
            )

            patients_collection.insert_one(patient)

            return Response(
                {
                    "success": True,
                    "message": "Patient registered successfully.",
                    "patient": {
                        "patient_id": patient["patient_id"],
                        "full_name": patient["full_name"],
                        "email": patient["email"],
                        "mobile_number": patient["mobile_number"]
                    }
                },
                status=status.HTTP_201_CREATED
            )

        except PyMongoError:
            return Response(
                {
                    "success": False,
                    "message": "Unable to complete registration. Please try again."
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )


# PATIENT LOGIN

class PatientLoginView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = PatientLoginSerializer(
            data=request.data
        )

        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "message": "Login validation failed.",
                    "errors": serializer.errors
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        email = serializer.validated_data["email"]
        password = serializer.validated_data["password"]

        try:
            # Find patient in MongoDB
            patient = patients_collection.find_one(
                {"email": email}
            )

            # Validate email and password
            if not patient or not check_password(
                password,
                patient["password"]
            ):
                return Response(
                    {
                        "success": False,
                        "message": "Invalid email or password."
                    },
                    status=status.HTTP_401_UNAUTHORIZED
                )

            # Check account status
            if not patient.get("is_active", False):
                return Response(
                    {
                        "success": False,
                        "message": "Your account is inactive. Please contact support."
                    },
                    status=status.HTTP_403_FORBIDDEN
                )

            # Generate JWT refresh token
            refresh = RefreshToken()

            # Add patient information to JWT claims
            refresh["patient_id"] = patient["patient_id"]
            refresh["email"] = patient["email"]

            # Generate access token
            access = refresh.access_token

            return Response(
                {
                    "success": True,
                    "message": "Patient login successful.",
                    "tokens": {
                        "refresh": str(refresh),
                        "access": str(access)
                    },
                    "patient": {
                        "patient_id": patient["patient_id"],
                        "full_name": patient["full_name"],
                        "email": patient["email"],
                        "mobile_number": patient["mobile_number"]
                    }
                },
                status=status.HTTP_200_OK
            )

        except PyMongoError:
            return Response(
                {
                    "success": False,
                    "message": "Unable to process login. Please try again."
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )


# FORGOT PASSWORD

class ForgotPasswordView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = ForgotPasswordSerializer(
            data=request.data
        )

        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "message": "Invalid email address.",
                    "errors": serializer.errors
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        email = serializer.validated_data["email"]

        try:
            # Find patient using registered email
            patient = patients_collection.find_one(
                {"email": email}
            )

            if not patient:
                return Response(
                    {
                        "success": False,
                        "message": "Invalid email address."
                    },
                    status=status.HTTP_404_NOT_FOUND
                )

            # Generate six-digit OTP
            otp, otp_document = generate_password_reset_otp()

            # Associate OTP with patient email
            otp_document["email"] = email

            # Remove any previous OTP for this email
            otp_collection.delete_many(
                {"email": email}
            )

            # Store the hashed OTP
            otp_collection.insert_one(otp_document)

            try:
                # Send OTP through Gmail
                send_mail(
                    subject="Patient Auth - Password Reset OTP",
                    message=(
                        f"Hello {patient['full_name']},\n\n"
                        f"Your password reset OTP is: {otp}\n\n"
                        "This OTP is valid for 5 minutes.\n"
                        "Please do not share this OTP with anyone."
                    ),
                    from_email=None,
                    recipient_list=[email],
                    fail_silently=False,
                    using="default"
                )

            except Exception:
                # Remove OTP if email delivery fails
                otp_collection.delete_one(
                    {"otp_id": otp_document["otp_id"]}
                )

                return Response(
                    {
                        "success": False,
                        "message": "Unable to send OTP. Please try again later."
                    },
                    status=status.HTTP_503_SERVICE_UNAVAILABLE
                )

            return Response(
                {
                    "success": True,
                    "message": "If the email is registered, an OTP will be sent."
                },
                status=status.HTTP_200_OK
            )

        except PyMongoError:
            return Response(
                {
                    "success": False,
                    "message": "Unable to process your request. Please try again."
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )


# RESEND PASSWORD RESET OTP

class ResendOTPView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = ForgotPasswordSerializer(
            data=request.data
        )

        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "message": "Invalid email address.",
                    "errors": serializer.errors
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        email = serializer.validated_data["email"]

        try:
            patient = patients_collection.find_one(
                {"email": email}
            )

            if not patient:
                return Response(
                    {
                        "success": False,
                        "message": "Invalid email address."
                    },
                    status=status.HTTP_404_NOT_FOUND
                )

            # Generate a new OTP
            otp, otp_document = generate_password_reset_otp()

            otp_document["email"] = email

            # Remove previous OTP records
            otp_collection.delete_many(
                {"email": email}
            )

            # Store the new hashed OTP
            otp_collection.insert_one(otp_document)

            try:
                send_mail(
                    subject="Patient Auth - Password Reset OTP",
                    message=(
                        f"Hello {patient['full_name']},\n\n"
                        f"Your new password reset OTP is: {otp}\n\n"
                        "This OTP is valid for 5 minutes.\n"
                        "Please do not share this OTP with anyone."
                    ),
                    from_email=None,
                    recipient_list=[email],
                    fail_silently=False,
                    using="default"
                )

            except Exception:
                otp_collection.delete_one(
                    {"otp_id": otp_document["otp_id"]}
                )

                return Response(
                    {
                        "success": False,
                        "message": "Unable to resend OTP. Please try again later."
                    },
                    status=status.HTTP_503_SERVICE_UNAVAILABLE
                )

            return Response(
                {
                    "success": True,
                    "message": "If the email is registered, an OTP will be sent."
                },
                status=status.HTTP_200_OK
            )

        except PyMongoError:
            return Response(
                {
                    "success": False,
                    "message": "Unable to process your request. Please try again."
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )



        

# VERIFY PASSWORD RESET OTP

class VerifyOTPView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = VerifyOTPSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "message": "OTP validation failed.",
                    "errors": serializer.errors
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        email = serializer.validated_data["email"]
        otp = serializer.validated_data["otp"]

        try:
            # Find the latest OTP for this email
            otp_document = otp_collection.find_one(
                {"email": email},
                sort=[("created_at", -1)]
            )

            if not otp_document:
                return Response(
                    {
                        "success": False,
                        "message": "Invalid or expired OTP."
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Get OTP expiry datetime
            expires_at = otp_document["expires_at"]

            # Handle timezone-naive MongoDB datetime
            if expires_at.tzinfo is None:
                expires_at = expires_at.replace(
                    tzinfo=timezone.get_current_timezone()
                )

            # Check OTP expiry
            if expires_at <= timezone.now():

                otp_collection.delete_one(
                    {"otp_id": otp_document["otp_id"]}
                )

                return Response(
                    {
                        "success": False,
                        "message": "OTP has expired. Please request a new OTP."
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Check OTP value
            if not check_password(
                otp,
                otp_document["otp"]
            ):
                return Response(
                    {
                        "success": False,
                        "message": "Invalid OTP."
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Mark OTP as verified
            otp_collection.update_one(
                {"otp_id": otp_document["otp_id"]},
                {
                    "$set": {
                        "is_verified": True,
                        "verified_at": timezone.now()
                    }
                }
            )

            return Response(
                {
                    "success": True,
                    "message": "OTP verified successfully."
                },
                status=status.HTTP_200_OK
            )

        except PyMongoError:
            return Response(
                {
                    "success": False,
                    "message": "Unable to verify OTP. Please try again."
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )


# RESET PATIENT PASSWORD

class ResetPasswordView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = ResetPasswordSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                {
                    "success": False,
                    "message": "Password validation failed.",
                    "errors": serializer.errors
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        email = serializer.validated_data["email"]
        new_password = serializer.validated_data["new_password"]

        try:
            # Find the latest OTP for this email
            otp_document = otp_collection.find_one(
                {"email": email},
                sort=[("created_at", -1)]
            )

            if not otp_document:
                return Response(
                    {
                        "success": False,
                        "message": "Please verify OTP before resetting password."
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Check whether OTP was verified
            if not otp_document.get("is_verified", False):
                return Response(
                    {
                        "success": False,
                        "message": "Please verify OTP before resetting password."
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Check OTP expiry
            expires_at = otp_document["expires_at"]

            if expires_at.tzinfo is None:
                expires_at = expires_at.replace(
                    tzinfo=timezone.get_current_timezone()
                )

            if expires_at <= timezone.now():
                otp_collection.delete_one(
                    {"otp_id": otp_document["otp_id"]}
                )

                return Response(
                    {
                        "success": False,
                        "message": "OTP has expired. Please request a new OTP."
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Find patient
            patient = patients_collection.find_one(
                {"email": email}
            )

            if not patient:
                return Response(
                    {
                        "success": False,
                        "message": "Unable to reset password."
                    },
                    status=status.HTTP_404_NOT_FOUND
                )

            # Hash and update the new password
            from django.contrib.auth.hashers import make_password

            patients_collection.update_one(
                {"email": email},
                {
                    "$set": {
                        "password": make_password(new_password),
                        "updated_at": timezone.now()
                    }
                }
            )

            # Delete the used OTP
            otp_collection.delete_one(
                {"otp_id": otp_document["otp_id"]}
            )

            return Response(
                {
                    "success": True,
                    "message": "Password reset successfully."
                },
                status=status.HTTP_200_OK
            )

        except PyMongoError:
            return Response(
                {
                    "success": False,
                    "message": "Unable to reset password. Please try again."
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )



# PATIENT PROFILE API

class PatientProfileView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):

        email = request.query_params.get("email")
        patient_id = request.query_params.get("patient_id")

        if not email and not patient_id:
            return Response({
                "success": False,
                "message": "Please provide patient email or patient ID."
            }, status=status.HTTP_400_BAD_REQUEST)

        query = {}

        if email:
            query["email"] = email.strip().lower()

        if patient_id:
            query["patient_id"] = patient_id.strip()

        patient = patients_collection.find_one(
            query,
            {"_id": 0, "password": 0}
        )

        if not patient:
            return Response({
                "success": False,
                "message": "Patient not found."
            }, status=status.HTTP_404_NOT_FOUND)

        return Response({
            "success": True,
            "message": "Patient profile retrieved successfully.",
            "patient": patient
        }, status=status.HTTP_200_OK)


class PatientProfileUpdateView(APIView):

    permission_classes = [AllowAny]

    def put(self, request):

        email = request.query_params.get("email")
        patient_id = request.query_params.get("patient_id")

        if not email and not patient_id:
            return Response({
                "success": False,
                "message": "Please provide patient email or patient ID."
            }, status=status.HTTP_400_BAD_REQUEST)

        query = {}

        if email:
            query["email"] = email.strip().lower()

        if patient_id:
            query["patient_id"] = patient_id.strip()

        patient = patients_collection.find_one(query)

        if not patient:
            return Response({
                "success": False,
                "message": "Patient not found."
            }, status=status.HTTP_404_NOT_FOUND)

        serializer = PatientProfileUpdateSerializer(
            data=request.data,
            context={"patient_id": patient["patient_id"]}
        )

        if serializer.is_valid():

            patients_collection.update_one(
                {"patient_id": patient["patient_id"]},
                {"$set": serializer.validated_data}
            )

            updated_patient = patients_collection.find_one(
                {"patient_id": patient["patient_id"]},
                {"_id": 0, "password": 0}
            )

            return Response({
                "success": True,
                "message": "Patient profile updated successfully.",
                "patient": updated_patient
            }, status=status.HTTP_200_OK)

        return Response({
            "success": False,
            "errors": serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST) 



# QUEUE TOKEN GENERATION API

class QueueTokenGenerationView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        serializer = QueueTokenGenerationSerializer(
            data=request.data
        )

        if not serializer.is_valid():

            return Response(
                {
                    "success": False,
                    "message": "Queue token validation failed.",
                    "errors": serializer.errors
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        # Get authenticated patient ID from JWT
        patient_id = getattr(request.user, "patient_id", None)

        if not patient_id:

            return Response(
                {
                    "success": False,
                    "message": "Authenticated patient not found."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        doctor_id = serializer.validated_data["doctor_id"]

        try:

            queue = generate_queue_token(
                patient_id=patient_id,
                doctor_id=doctor_id
            )

            return Response(
                {
                    "success": True,
                    "message": "Queue token generated successfully.",
                    "queue": {
                        "queue_id": queue["queue_id"],
                        "patient_id": queue["patient_id"],
                        "doctor_id": queue["doctor_id"],
                        "doctor_name": queue["doctor_name"],
                        "designation": queue["doctor_designation"],
                        "doctor_prefix": queue["doctor_prefix"],
                        "token_number": queue["token_number"],
                        "token_sequence": queue["token_sequence"],
                        "queue_date": queue["queue_date"],
                        "status": queue["status"],
                        "created_at": queue["created_at"].isoformat()
                    }
                },
                status=status.HTTP_201_CREATED
            )

        except ValueError as error:

            message = str(error)

            if "already have an active" in message:
                response_status = status.HTTP_409_CONFLICT
            elif "Doctor not found" in message:
                response_status = status.HTTP_404_NOT_FOUND
            else:
                response_status = status.HTTP_400_BAD_REQUEST

            return Response(
                {
                    "success": False,
                    "message": message
                },
                status=response_status
            )

        except DuplicateKeyError:

            return Response(
                {
                    "success": False,
                    "message": "An active queue token already exists for this patient."
                },
                status=status.HTTP_409_CONFLICT
            )

        except PyMongoError:

            return Response(
                {
                    "success": False,
                    "message": "Unable to generate queue token. Please try again."
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )


# PATIENT QUEUE STATUS API

class PatientQueueStatusView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        # Get authenticated patient ID from JWT
        patient_id = getattr(request.user, "patient_id", None)

        if not patient_id:
            return Response(
                {
                    "success": False,
                    "message": "Authenticated patient not found."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        try:

            queue = get_patient_queue_status(patient_id)

            return Response(
                {
                    "success": True,
                    "message": "Patient queue status retrieved successfully.",
                    "queue": queue
                },
                status=status.HTTP_200_OK
            )

        except ValueError as error:

            return Response(
                {
                    "success": False,
                    "message": str(error)
                },
                status=status.HTTP_404_NOT_FOUND
            )

        except PyMongoError:

            return Response(
                {
                    "success": False,
                    "message": "Unable to retrieve queue status. Please try again."
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )


# PATIENT QUEUE CANCELLATION API

class PatientQueueCancellationView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        # Get authenticated patient ID from JWT
        patient_id = getattr(request.user, "patient_id", None)

        if not patient_id:
            return Response(
                {
                    "success": False,
                    "message": "Authenticated patient not found."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        try:

            queue = cancel_patient_queue_token(patient_id)

            return Response(
                {
                    "success": True,
                    "message": "Queue token cancelled successfully.",
                    "queue": queue
                },
                status=status.HTTP_200_OK
            )

        except ValueError as error:

            return Response(
                {
                    "success": False,
                    "message": str(error)
                },
                status=status.HTTP_404_NOT_FOUND
            )

        except PyMongoError:

            return Response(
                {
                    "success": False,
                    "message": "Unable to cancel queue token. Please try again."
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )



# PATIENT QUEUE HISTORY

class PatientQueueHistoryView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        try:
            patient_id = request.user.patient_id

            if not patient_id:
                return Response(
                    {
                        "success": False,
                        "message": "Patient authentication required."
                    },
                    status=status.HTTP_403_FORBIDDEN
                )

            history = get_patient_queue_history(patient_id)

            return Response(
                {
                    "success": True,
                    "message": "Patient queue history retrieved successfully.",
                    "count": len(history),
                    "history": history
                },
                status=status.HTTP_200_OK
            )

        except PyMongoError:
            return Response(
                {
                    "success": False,
                    "message": "Unable to retrieve queue history. Please try again later."
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )



# PATIENT CLINICAL DETAILS API

class PatientClinicalDetailsView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        patient_id = request.user.patient_id

        if not patient_id:
            return Response(
                {
                    "success": False,
                    "message": "Patient authentication required."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            clinical_details = get_patient_clinical_details(
                patient_id
            )

            serializer = ClinicalDetailsSerializer(
                clinical_details,
                many=True
            )

            return Response(
                {
                    "success": True,
                    "message": "Patient clinical details retrieved successfully.",
                    "count": len(serializer.data),
                    "clinical_details": serializer.data
                },
                status=status.HTTP_200_OK
            )

        except PyMongoError:
            return Response(
                {
                    "success": False,
                    "message": "Unable to retrieve clinical details."
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )



# PATIENT PRESCRIPTIONS API

class PatientPrescriptionsView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        patient_id = request.user.patient_id

        if not patient_id:
            return Response(
                {
                    "success": False,
                    "message": "Patient authentication required."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            prescriptions = get_patient_prescriptions(patient_id)

            serializer = PatientPrescriptionSerializer(
                prescriptions,
                many=True
            )

            return Response(
                {
                    "success": True,
                    "message": "Patient prescriptions retrieved successfully.",
                    "count": len(serializer.data),
                    "prescriptions": serializer.data
                },
                status=status.HTTP_200_OK
            )

        except PyMongoError:
            return Response(
                {
                    "success": False,
                    "message": "Unable to retrieve prescriptions."
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )



# COMPLETE PATIENT PRESCRIPTION API

class CompletePatientPrescriptionView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, prescription_id):

        patient_id = request.user.patient_id

        if not patient_id:
            return Response(
                {
                    "success": False,
                    "message": "Patient authentication required."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            prescription = get_complete_patient_prescription(
                patient_id,
                prescription_id
            )

            if not prescription:
                return Response(
                    {
                        "success": False,
                        "message": "Prescription not found."
                    },
                    status=status.HTTP_404_NOT_FOUND
                )

            serializer = CompletePrescriptionSerializer(
                prescription
            )

            return Response(
                {
                    "success": True,
                    "message": "Complete prescription retrieved successfully.",
                    "prescription": serializer.data
                },
                status=status.HTTP_200_OK
            )

        except PyMongoError:
            return Response(
                {
                    "success": False,
                    "message": "Unable to retrieve prescription."
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )



# DOWNLOAD PATIENT PRESCRIPTION AS PDF

class DownloadPatientPrescriptionPDFView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, prescription_id):

        patient_id = request.user.patient_id

        if not patient_id:
            return Response(
                {
                    "success": False,
                    "message": "Patient authentication required."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        try:
            prescription = get_complete_patient_prescription(
                patient_id,
                prescription_id
            )

            if not prescription:
                return Response(
                    {
                        "success": False,
                        "message": "Prescription not found."
                    },
                    status=status.HTTP_404_NOT_FOUND
                )

            buffer = BytesIO()

            document = SimpleDocTemplate(
                buffer,
                pagesize=A4,
                rightMargin=20 * mm,
                leftMargin=20 * mm,
                topMargin=20 * mm,
                bottomMargin=20 * mm
            )

            styles = getSampleStyleSheet()

            title_style = ParagraphStyle(
                "HospitalTitle",
                parent=styles["Title"],
                fontSize=20,
                alignment=TA_CENTER,
                textColor=colors.HexColor("#163A5F"),
                spaceAfter=6
            )

            heading_style = ParagraphStyle(
                "SectionHeading",
                parent=styles["Heading2"],
                fontSize=12,
                textColor=colors.HexColor("#163A5F"),
                spaceBefore=12,
                spaceAfter=8
            )

            normal_style = styles["Normal"]

            story = []

            hospital = prescription["hospital"]
            patient = prescription["patient"]
            doctor = prescription["doctor"]
            consultation = prescription["consultation"]

            # HOSPITAL HEADER

            story.append(
                Paragraph(
                    escape(str(hospital["name"])),
                    title_style
                )
            )

            story.append(
                Paragraph(
                    escape(str(hospital["address"])),
                    ParagraphStyle(
                        "HospitalAddress",
                        parent=normal_style,
                        alignment=TA_CENTER
                    )
                )
            )

            story.append(
                Paragraph(
                    f"Phone: {escape(str(hospital['phone_number']))}",
                    ParagraphStyle(
                        "HospitalPhone",
                        parent=normal_style,
                        alignment=TA_CENTER
                    )
                )
            )

            story.append(Spacer(1, 15))

            story.append(
                Paragraph("PRESCRIPTION", title_style)
            )

            story.append(Spacer(1, 12))

            # PATIENT DETAILS

            story.append(
                Paragraph("Patient Details", heading_style)
            )

            patient_data = [
                ["Patient ID", escape(str(patient["patient_id"]))],
                ["Patient Name", escape(str(patient["full_name"]))],
                [
                    "Prescription ID",
                    escape(str(prescription["prescription_id"]))
                ]
            ]

            patient_table = Table(
                patient_data,
                colWidths=[45 * mm, 115 * mm]
            )

            patient_table.setStyle(
                TableStyle([
                    ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                    ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#EAF0F6")),
                    ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                    ("PADDING", (0, 0), (-1, -1), 8),
                    ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ])
            )

            story.append(patient_table)

            # DOCTOR DETAILS

            story.append(
                Paragraph("Doctor Details", heading_style)
            )

            doctor_data = [
                ["Doctor Name", escape(str(doctor["full_name"]))],
                [
                    "Qualification",
                    escape(str(doctor.get("qualification") or "N/A"))
                ],
                [
                    "Registration Number",
                    escape(str(doctor.get("registration_number") or "N/A"))
                ]
            ]

            doctor_table = Table(
                doctor_data,
                colWidths=[45 * mm, 115 * mm]
            )

            doctor_table.setStyle(
                TableStyle([
                    ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                    ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#EAF0F6")),
                    ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                    ("PADDING", (0, 0), (-1, -1), 8),
                ])
            )

            story.append(doctor_table)

            # CONSULTATION DETAILS

            story.append(
                Paragraph("Consultation Details", heading_style)
            )

            story.append(
                Paragraph(
                    f"<b>Diagnosis:</b> "
                    f"{escape(str(consultation['diagnosis']))}",
                    normal_style
                )
            )

            # MEDICINES TABLE

            story.append(
                Paragraph("Prescribed Medicines", heading_style)
            )

            medicine_data = [
                [
                    "Medicine",
                    "Dosage",
                    "Frequency",
                    "Duration",
                    "Price (INR)"
                ]
            ]

            for medicine in prescription["medicines"]:
                medicine_data.append([
                    Paragraph(
                        escape(str(medicine["medicine_name"])),
                        normal_style
                    ),
                    escape(str(medicine["dosage"])),
                    escape(str(medicine["frequency"])),
                    escape(str(medicine["duration"])),
                    f"{float(medicine['price']):.2f}"
                ])

            medicine_table = Table(
                medicine_data,
                colWidths=[42 * mm, 27 * mm, 34 * mm, 27 * mm, 30 * mm],
                repeatRows=1
            )

            medicine_table.setStyle(
                TableStyle([
                    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#163A5F")),
                    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                    ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                    ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                    ("PADDING", (0, 0), (-1, -1), 7),
                    ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ])
            )

            story.append(medicine_table)

            # TOTAL COST

            story.append(Spacer(1, 12))

            story.append(
                Paragraph(
                    f"<b>Total Cost: INR "
                    f"{float(prescription['total_cost']):.2f}</b>",
                    ParagraphStyle(
                        "TotalCost",
                        parent=normal_style,
                        alignment=TA_RIGHT,
                        fontSize=12
                    )
                )
            )

            # DOCTOR SIGNATURE AREA

            story.append(Spacer(1, 45))

            story.append(
                Paragraph(
                    "________________________________",
                    ParagraphStyle(
                        "SignatureLine",
                        parent=normal_style,
                        alignment=TA_RIGHT
                    )
                )
            )

            story.append(
                Paragraph(
                    escape(str(doctor["full_name"])),
                    ParagraphStyle(
                        "DoctorSignatureName",
                        parent=normal_style,
                        alignment=TA_RIGHT
                    )
                )
            )

            story.append(
                Paragraph(
                    "Doctor's Signature",
                    ParagraphStyle(
                        "SignatureLabel",
                        parent=normal_style,
                        alignment=TA_RIGHT
                    )
                )
            )

            # BUILD PDF

            document.build(story)

            buffer.seek(0)

            response = HttpResponse(
                buffer.getvalue(),
                content_type="application/pdf"
            )

            safe_prescription_id = "".join(
                character
                for character in str(prescription_id)
                if character.isalnum() or character in "-_"
            )

            response["Content-Disposition"] = (
                f'attachment; filename="prescription_'
                f'{safe_prescription_id}.pdf"'
            )

            return response

        except PyMongoError:
            return Response(
                {
                    "success": False,
                    "message": "Unable to retrieve prescription."
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

        

# PATIENT FOLLOW-UP APPOINTMENT API

class PatientFollowUpAppointmentView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):
        patient_id = (
            getattr(request.user, "patient_id", None)
            or request.query_params.get("patient_id")
        )
        if not patient_id:
            return Response(
                {"success": False, "message": "patient_id is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        items = list(
            follow_up_appointments_collection.find(
                {"patient_id": patient_id}, {"_id": 0}
            ).sort("created_at", -1)
        )
        return Response(
            {
                "success": True,
                "follow_up_appointments": [convert_mongo_values(x) for x in items],
            },
            status=status.HTTP_200_OK,
        )

    def post(self, request):

        serializer = FollowUpAppointmentSerializer(
            data=request.data
        )

        if not serializer.is_valid():

            return Response(
                {
                    "success": False,
                    "message": "Follow-up appointment validation failed.",
                    "errors": serializer.errors
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        patient_id = getattr(request.user, "patient_id", None)

        if not patient_id:

            return Response(
                {
                    "success": False,
                    "message": "Authenticated patient not found."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        try:

            appointment = book_follow_up_appointment(
                patient_id=patient_id,
                validated_data=serializer.validated_data
            )

            return Response(
                {
                    "success": True,
                    "message": "Follow-up appointment booked successfully.",
                    "appointment": appointment
                },
                status=status.HTTP_201_CREATED
            )

        except ValueError as error:

            return Response(
                {
                    "success": False,
                    "message": str(error)
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        except PyMongoError:

            return Response(
                {
                    "success": False,
                    "message": "Unable to book follow-up appointment. Please try again."
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )
        

# PATIENT MEDICINE ORDER TRACKING API

class PatientMedicineOrderTrackingView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, order_number):

        patient_id = getattr(request.user, "patient_id", None)

        if not patient_id:

            return Response(
                {
                    "success": False,
                    "message": "Authenticated patient not found."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        try:

            tracking = get_patient_medicine_order_tracking(
                patient_id=patient_id,
                order_number=order_number
            )

            if not tracking:

                return Response(
                    {
                        "success": False,
                        "message": "Medicine order not found."
                    },
                    status=status.HTTP_404_NOT_FOUND
                )

            return Response(
                {
                    "success": True,
                    "message": "Medicine order tracking retrieved successfully.",
                    "tracking": tracking
                },
                status=status.HTTP_200_OK
            )

        except PyMongoError:

            return Response(
                {
                    "success": False,
                    "message": "Unable to retrieve medicine order tracking."
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )
        


# PATIENT PRESCRIPTION REFILL API

class PatientPrescriptionRefillView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):
        patient_id = (
            getattr(request.user, "patient_id", None)
            or request.query_params.get("patient_id")
        )
        if not patient_id:
            return Response(
                {"success": False, "message": "patient_id is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        items = list(
            refill_requests_collection.find(
                {"patient_id": patient_id}, {"_id": 0}
            ).sort("created_at", -1)
        )
        return Response(
            {
                "success": True,
                "refill_requests": [convert_mongo_values(x) for x in items],
            },
            status=status.HTTP_200_OK,
        )

    def post(self, request):

        serializer = PrescriptionRefillSerializer(
            data=request.data
        )

        if not serializer.is_valid():

            return Response(
                {
                    "success": False,
                    "message": "Prescription refill validation failed.",
                    "errors": serializer.errors
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        patient_id = getattr(request.user, "patient_id", None)

        if not patient_id:

            return Response(
                {
                    "success": False,
                    "message": "Authenticated patient not found."
                },
                status=status.HTTP_403_FORBIDDEN
            )

        try:

            refill_request = submit_prescription_refill(
                patient_id=patient_id,
                validated_data=serializer.validated_data
            )

            return Response(
                {
                    "success": True,
                    "message": "Prescription refill request submitted successfully.",
                    "refill_request": refill_request
                },
                status=status.HTTP_201_CREATED
            )

        except ValueError as error:

            return Response(
                {
                    "success": False,
                    "message": str(error)
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        except PyMongoError:

            return Response(
                {
                    "success": False,
                    "message": "Unable to submit refill request. Please try again."
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )


def convert_mongo_values(value):
    """Convert MongoDB values into JSON-compatible values."""
    if isinstance(value, dict):
        return {
            key: convert_mongo_values(item)
            for key, item in value.items()
            if key != "_id"
        }
    if isinstance(value, list):
        return [convert_mongo_values(item) for item in value]
    if isinstance(value, (datetime, date, time)):
        return value.isoformat()
    if isinstance(value, Decimal128):
        return str(value.to_decimal())
    if isinstance(value, ObjectId):
        return str(value)
    return value


class HospitalListView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):
        try:
            hospitals = list(
                hospitals_collection.find({}).sort("hospital_id", 1)
            )
            return Response(
                [convert_mongo_values(item) for item in hospitals],
                status=status.HTTP_200_OK,
            )
        except PyMongoError:
            return Response(
                {"success": False, "message": "Unable to retrieve hospitals."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )


class PatientDoctorProfileView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):
        doctor_id = request.query_params.get("doctor_id")
        if not doctor_id:
            return Response(
                {"success": False, "message": "doctor_id is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            doctor = doctors_collection.find_one(
                {"doctor_id": doctor_id, "is_active": True}
            )
            if not doctor:
                return Response(
                    {"success": False, "message": "Doctor not found."},
                    status=status.HTTP_404_NOT_FOUND,
                )
            return Response(
                {
                    "success": True,
                    "message": "Doctor profile retrieved successfully.",
                    "doctor": convert_mongo_values(doctor),
                },
                status=status.HTTP_200_OK,
            )
        except PyMongoError:
            return Response(
                {"success": False, "message": "Unable to retrieve doctor profile."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )


class PatientMedicalRecordsView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):
        patient_id = request.query_params.get("patient_id")
        if not patient_id:
            return Response(
                {"success": False, "message": "patient_id is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            patient = patients_collection.find_one({"patient_id": patient_id})
            if not patient:
                return Response(
                    {"success": False, "message": "Patient not found."},
                    status=status.HTTP_404_NOT_FOUND,
                )
            consultations = list(
                consultations_collection.find({"patient_id": patient_id}).sort(
                    "created_at", -1
                )
            )
            prescriptions = list(
                prescriptions_collection.find({"patient_id": patient_id}).sort(
                    "created_at", -1
                )
            )
            return Response(
                {
                    "success": True,
                    "message": "Medical records retrieved successfully.",
                    "patient_id": patient_id,
                    "medical_records": {
                        "consultations": [
                            convert_mongo_values(item) for item in consultations
                        ],
                        "prescriptions": [
                            convert_mongo_values(item) for item in prescriptions
                        ],
                    },
                    "summary": {
                        "total_consultations": len(consultations),
                        "total_prescriptions": len(prescriptions),
                    },
                },
                status=status.HTTP_200_OK,
            )
        except PyMongoError:
            return Response(
                {"success": False, "message": "Unable to retrieve medical records."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )


class PatientLaboratoryReportsView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):
        serializer = PatientLaboratoryReportsSerializer(
            data={"patient_id": request.query_params.get("patient_id")}
        )
        if not serializer.is_valid():
            return Response(
                {"success": False, "errors": serializer.errors},
                status=status.HTTP_400_BAD_REQUEST,
            )
        patient_id = serializer.validated_data["patient_id"]
        reports = list(
            laboratory_reports_collection.find(
                {"patient_id": patient_id}, {"_id": 0}
            ).sort("test_date", -1)
        )
        return Response(
            {
                "success": True,
                "message": "Laboratory reports retrieved successfully.",
                "patient_id": patient_id,
                "total_reports": len(reports),
                "laboratory_reports": [convert_mongo_values(r) for r in reports],
            },
            status=status.HTTP_200_OK,
        )


class PatientMedicalHistoryView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):
        patient_id = request.query_params.get("patient_id")
        if not patient_id:
            return Response(
                {"success": False, "message": "patient_id is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            patient = patients_collection.find_one({"patient_id": patient_id})
            if not patient:
                return Response(
                    {"success": False, "message": "Patient not found."},
                    status=status.HTTP_404_NOT_FOUND,
                )
            consultations = list(
                consultations_collection.find({"patient_id": patient_id}).sort(
                    "created_at", -1
                )
            )
            medications = list(
                prescriptions_collection.find({"patient_id": patient_id}).sort(
                    "created_at", -1
                )
            )
            allergies = list(
                allergies_collection.find({"patient_id": patient_id}).sort(
                    "created_at", -1
                )
            )
            chronic_conditions = list(
                chronic_conditions_collection.find({"patient_id": patient_id}).sort(
                    "created_at", -1
                )
            )
            refill_requests = list(
                refill_requests_collection.find({"patient_id": patient_id}).sort(
                    "created_at", -1
                )
            )
            return Response(
                {
                    "success": True,
                    "message": "Medical history retrieved successfully.",
                    "patient_id": patient_id,
                    "medical_history": {
                        "past_consultations": [
                            convert_mongo_values(item) for item in consultations
                        ],
                        "medications": [
                            convert_mongo_values(item) for item in medications
                        ],
                        "allergies": [
                            convert_mongo_values(item) for item in allergies
                        ],
                        "chronic_conditions": [
                            convert_mongo_values(item) for item in chronic_conditions
                        ],
                        "refill_requests": [
                            convert_mongo_values(item) for item in refill_requests
                        ],
                    },
                    "summary": {
                        "total_consultations": len(consultations),
                        "total_medications": len(medications),
                        "total_allergies": len(allergies),
                        "total_chronic_conditions": len(chronic_conditions),
                        "total_refill_requests": len(refill_requests),
                    },
                },
                status=status.HTTP_200_OK,
            )
        except PyMongoError:
            return Response(
                {"success": False, "message": "Unable to retrieve medical history."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )


class MedicineOrderListCreateView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):
        patient_id = request.query_params.get("patient_id")
        if not patient_id:
            return Response(
                {"success": False, "message": "patient_id is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        orders = list(
            medicine_orders_collection.find(
                {"patient_id": patient_id}, {"_id": 0}
            ).sort("created_at", -1)
        )
        return Response(
            {
                "success": True,
                "medicine_orders": [convert_mongo_values(o) for o in orders],
            },
            status=status.HTTP_200_OK,
        )

    def post(self, request):
        patient_id = str(request.data.get("patient_id") or "").strip()
        if not patient_id:
            return Response(
                {"success": False, "message": "patient_id is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        now = timezone.now()
        now_str = now.strftime("%Y-%m-%d %H:%M:%S")
        order_number = f"ORD-{now.strftime('%Y%m%d')}-{uuid4().hex[:4].upper()}"
        order_doc = {
            "order_number": order_number,
            "patient_id": patient_id,
            "prescription_id": str(request.data.get("prescription_id") or ""),
            "doctor_id": str(request.data.get("doctor_id") or ""),
            "medicines": request.data.get("medicines") or [],
            "total_cost": float(request.data.get("total_cost") or 0),
            "payment_method": str(request.data.get("payment_method") or "UPI"),
            "order_status": "order_placed",
            "tracking_history": [
                {
                    "status": "Order Placed",
                    "message": "Your medicine order has been received.",
                    "updated_at": now_str,
                },
                {
                    "status": "Payment Confirmed",
                    "message": "Payment verified successfully.",
                    "updated_at": now_str,
                },
            ],
            "created_at": now,
            "updated_at": now,
        }
        medicine_orders_collection.insert_one(order_doc)
        return Response(
            {
                "success": True,
                "message": "Medicine order placed successfully.",
                "order_number": order_number,
                "order": convert_mongo_values(order_doc),
            },
            status=status.HTTP_201_CREATED,
        )


# =========================================================
# COMMON HELPERS
# =========================================================

def serialize_mongo_document(document):
    if not document:
        return None

    document = dict(document)
    document.pop("_id", None)

    for key, value in document.items():
        if hasattr(value, "to_decimal"):
            document[key] = str(value.to_decimal())
        elif isinstance(value, (datetime, date, time)):
            document[key] = value.isoformat()

    return document


def get_patient(patient_id):
    return patients_collection.find_one({
        "patient_id": patient_id
    })


def get_decimal(value):
    if hasattr(value, "to_decimal"):
        return value.to_decimal()
    return Decimal(str(value))


# =========================================================
# 1. FAMILY MEMBER LIST AND CREATE
# =========================================================

class FamilyMemberListCreateView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):

        patient_id = request.query_params.get("patient_id")

        if not patient_id:
            return Response(
                {"error": "patient_id is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not get_patient(patient_id):
            return Response(
                {"error": "Patient not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        members = list(
            family_members_collection.find({
                "owner_patient_id": patient_id,
                "is_active": True
            }).sort("created_at", -1)
        )

        return Response(
            [serialize_mongo_document(x) for x in members],
            status=status.HTTP_200_OK
        )

    def post(self, request):

        patient_id = request.data.get("owner_patient_id")

        if not patient_id or not get_patient(patient_id):
            return Response(
                {"error": "Valid owner_patient_id is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = FamilyMemberSerializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        data = serializer.validated_data.copy()
        data["owner_patient_id"] = patient_id

        document = create_family_member_document(data)

        if isinstance(document.get("date_of_birth"), date):
            document["date_of_birth"] = (
                document["date_of_birth"].isoformat()
            )

        family_members_collection.insert_one(document)

        return Response(
            {
                "message": "Family member added successfully.",
                "family_member": serialize_mongo_document(document)
            },
            status=status.HTTP_201_CREATED
        )


# =========================================================
# 2. DEPARTMENT LIST
# =========================================================

class DepartmentListView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):

        departments = list(
            departments_collection.find({
                "is_active": True
            }).sort("name", 1)
        )

        return Response(
            [serialize_mongo_document(x) for x in departments],
            status=status.HTTP_200_OK
        )


# =========================================================
# 3. HEALTH ISSUE LIST
# =========================================================

class HealthIssueListView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):

        issues = list(
            health_issues_collection.find({
                "is_active": True
            }).sort("name", 1)
        )

        return Response(
            [serialize_mongo_document(x) for x in issues],
            status=status.HTTP_200_OK
        )


# =========================================================
# 4. DOCTOR LIST
# =========================================================

class DoctorListView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):

        department_id = request.query_params.get("department_id")

        query = {"is_active": True}

        if department_id:
            query["department_id"] = department_id

        doctors = list(
            doctors_collection.find(query).sort("full_name", 1)
        )

        return Response(
            [serialize_mongo_document(x) for x in doctors],
            status=status.HTTP_200_OK
        )


# =========================================================
# 5. AVAILABLE APPOINTMENT SLOTS
# =========================================================

class AvailableSlotsView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):

        doctor_id = request.query_params.get("doctor_id")
        appointment_date = request.query_params.get(
            "appointment_date"
        )

        if not doctor_id or not appointment_date:
            return Response(
                {
                    "error": (
                        "doctor_id and appointment_date are required."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            selected_date = date.fromisoformat(appointment_date)
        except ValueError:
            return Response(
                {"error": "Date must use YYYY-MM-DD format."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if selected_date < timezone.localdate():
            return Response(
                {"error": "Cannot check slots for a past date."},
                status=status.HTTP_400_BAD_REQUEST
            )

        now = current_time()

        # Release expired reservations not linked to appointments.
        appointment_slots_collection.update_many(
            {
                "doctor_id": doctor_id,
                "appointment_date": appointment_date,
                "status": SLOT_RESERVED,
                "reserved_until": {"$lte": now},
                "appointment_id": None
            },
            {
                "$set": {
                    "status": SLOT_AVAILABLE,
                    "reserved_until": None,
                    "updated_at": now
                }
            }
        )

        existing_count = appointment_slots_collection.count_documents({
            "doctor_id": doctor_id,
            "appointment_date": appointment_date,
        })

        if existing_count == 0 and selected_date.weekday() != 6:
            doctor = doctors_collection.find_one({
                "doctor_id": doctor_id,
                "is_active": True
            })
            if doctor:
                from patient_accounts.models.model import create_appointment_slot_document
                weekday_name = selected_date.strftime("%A").upper()
                schedules = list(
                    doctor_schedules_collection.find({
                        "doctor_id": doctor_id,
                        "weekday": weekday_name,
                        "is_active": True,
                    })
                )
                windows = []
                if schedules:
                    for sch in schedules:
                        windows.append((
                            sch["start_time"],
                            sch["end_time"],
                            int(sch.get("slot_duration_minutes") or 30),
                        ))
                else:
                    windows = [
                        ("09:00", "12:00", 30),
                        ("14:00", "17:00", 30),
                        ("18:00", "20:00", 30),
                    ]
                generated_docs = []
                for w_start, w_end, step_min in windows:
                    sh, sm = map(int, str(w_start).split(":")[:2])
                    eh, em = map(int, str(w_end).split(":")[:2])
                    cur = sh * 60 + sm
                    limit = eh * 60 + em
                    while cur + step_min <= limit:
                        nxt = cur + step_min
                        generated_docs.append(
                            create_appointment_slot_document({
                                "doctor_id": doctor_id,
                                "appointment_date": appointment_date,
                                "start_time": f"{cur // 60:02d}:{cur % 60:02d}",
                                "end_time": f"{nxt // 60:02d}:{nxt % 60:02d}",
                            })
                        )
                        cur = nxt
                if generated_docs:
                    appointment_slots_collection.insert_many(generated_docs)

        slots = list(
            appointment_slots_collection.find({
                "doctor_id": doctor_id,
                "appointment_date": appointment_date,
                "status": SLOT_AVAILABLE
            }).sort("start_time", 1)
        )

        ist_now = now + timedelta(hours=5, minutes=30)
        if selected_date == ist_now.date():
            current_hhmm = ist_now.strftime("%H:%M")
            slots = [
                x for x in slots
                if str(x.get("start_time") or "")[:5] > current_hhmm
            ]

        return Response(
            [serialize_mongo_document(x) for x in slots],
            status=status.HTTP_200_OK
        )


# =========================================================
# 6. APPOINTMENT BOOKING
# =========================================================

class AppointmentBookingView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = AppointmentBookingSerializer(
            data=request.data
        )

        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        data = serializer.validated_data

        patient = get_patient(data["booked_by_patient_id"])

        if not patient:
            return Response(
                {"error": "Patient account not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        doctor = doctors_collection.find_one({
            "doctor_id": data["doctor_id"],
            "is_active": True
        })

        if not doctor:
            return Response(
                {"error": "Doctor is not available."},
                status=status.HTTP_404_NOT_FOUND
            )

        department = departments_collection.find_one({
            "department_id": data["department_id"],
            "is_active": True
        })

        if not department:
            return Response(
                {"error": "Department not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        issue = health_issues_collection.find_one({
            "issue_id": data["health_issue_id"],
            "is_active": True
        })

        if not issue:
            return Response(
                {"error": "Health issue not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        # Determine who is attending the appointment.
        if data["booking_for"] == "SELF":

            attendee = {
                "patient_id": patient["patient_id"],
                "family_member_id": None,
                "patient_name": patient["full_name"],
                "patient_mobile": patient["mobile_number"],
                "patient_date_of_birth": patient.get("date_of_birth"),
                "patient_gender": patient.get("gender"),
                "relationship": "SELF"
            }

        else:

            member = family_members_collection.find_one({
                "family_member_id": data["family_member_id"],
                "owner_patient_id": patient["patient_id"],
                "is_active": True
            })

            if not member:
                return Response(
                    {"error": "Family member not found."},
                    status=status.HTTP_404_NOT_FOUND
                )

            attendee = {
                "patient_id": None,
                "family_member_id": member["family_member_id"],
                "patient_name": member["full_name"],
                "patient_mobile": member["mobile_number"],
                "patient_date_of_birth": member["date_of_birth"],
                "patient_gender": member["gender"],
                "relationship": member["relationship"]
            }

        appointment_date = data["appointment_date"].isoformat()
        start_time = data["start_time"].strftime("%H:%M")

        reserved_slot = reserve_appointment_slot(
            doctor_id=data["doctor_id"],
            appointment_date=appointment_date,
            start_time=start_time,
            hold_minutes=10
        )

        if not reserved_slot:
            return Response(
                {"error": "Selected appointment slot is unavailable."},
                status=status.HTTP_409_CONFLICT
            )

        appointment_id = generate_id("APT")

        try:

            hospital = hospitals_collection.find_one({
                "is_active": True
            })

            if not hospital:
                release_appointment_slot(reserved_slot["slot_id"])
                return Response(
                    {"error": "Hospital details are not configured."},
                    status=status.HTTP_503_SERVICE_UNAVAILABLE
                )

            appointment_data = {
                "appointment_id": appointment_id,
                "booked_by_patient_id": patient["patient_id"],
                **attendee,
                "hospital_id": hospital["hospital_id"],
                "doctor_id": doctor["doctor_id"],
                "department_id": department["department_id"],
                "health_issue_id": issue["issue_id"],
                "slot_id": reserved_slot["slot_id"],
                "appointment_date": appointment_date,
                "start_time": reserved_slot["start_time"],
                "end_time": reserved_slot["end_time"],
                "consultation_fee": get_decimal(
                    doctor["consultation_fee"]
                ),
                "patient_notes": data.get("patient_notes", "")
            }

            appointment = create_appointment_document(
                appointment_data
            )

            appointments_collection.insert_one(appointment)

            slot_update = appointment_slots_collection.update_one(
                {
                    "slot_id": reserved_slot["slot_id"],
                    "status": SLOT_RESERVED,
                    "appointment_id": None,
                    "reserved_until": {"$gt": current_time()}
                },
                {
                    "$set": {
                        "appointment_id": appointment_id,
                        "updated_at": current_time()
                    }
                }
            )

            if slot_update.modified_count != 1:
                raise RuntimeError(
                    "Unable to link reserved slot to appointment."
                )

            payment = create_payment_document({
                "appointment_id": appointment_id,
                "booked_by_patient_id": patient["patient_id"],
                "amount": get_decimal(doctor["consultation_fee"]),
                "payment_method": data["payment_method"]
            })

            payments_collection.insert_one(payment)

        except Exception:
            appointments_collection.delete_one({
                "appointment_id": appointment_id
            })

            payments_collection.delete_one({
                "appointment_id": appointment_id
            })

            appointment_slots_collection.update_one(
                {
                    "slot_id": reserved_slot["slot_id"],
                    "appointment_id": appointment_id
                },
                {
                    "$set": {
                        "appointment_id": None,
                        "status": SLOT_AVAILABLE,
                        "reserved_until": None,
                        "updated_at": current_time()
                    }
                }
            )

            raise

        return Response(
            {
                "message": "Appointment created. Payment is pending.",
                "appointment": serialize_mongo_document(appointment),
                "payment": serialize_mongo_document(payment)
            },
            status=status.HTTP_201_CREATED
        )


# =========================================================
# 7. PATIENT APPOINTMENT HISTORY
# =========================================================

class PatientAppointmentsView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):

        patient_id = request.query_params.get("patient_id")

        if not patient_id:
            return Response(
                {"error": "patient_id is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not get_patient(patient_id):
            return Response(
                {"error": "Patient not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        appointments = list(
            appointments_collection.find({
                "booked_by_patient_id": patient_id
            }).sort("created_at", -1)
        )

        return Response(
            [serialize_mongo_document(x) for x in appointments],
            status=status.HTTP_200_OK
        )


# =========================================================
# 8. APPOINTMENT RESCHEDULING
# =========================================================

class AppointmentRescheduleView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = AppointmentRescheduleSerializer(
            data=request.data
        )

        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        data = serializer.validated_data

        appointment = appointments_collection.find_one({
            "appointment_id": data["appointment_id"]
        })

        if not appointment:
            return Response(
                {"error": "Appointment not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        allowed_statuses = [
            APPOINTMENT_PENDING,
            APPOINTMENT_CONFIRMED,
            APPOINTMENT_RESCHEDULED
        ]

        if appointment.get("status") not in allowed_statuses:
            return Response(
                {"error": "This appointment cannot be rescheduled."},
                status=status.HTTP_400_BAD_REQUEST
            )

        new_date = data["appointment_date"].isoformat()
        new_time = data["start_time"].strftime("%H:%M")

        old_slot_id = appointment["slot_id"]
        appointment_id = appointment["appointment_id"]

        if (
            appointment["appointment_date"] == new_date
            and appointment["start_time"] == new_time
        ):
            return Response(
                {"error": "You are already booked for this time slot."},
                status=status.HTTP_400_BAD_REQUEST
            )

        new_slot = reserve_appointment_slot(
            appointment["doctor_id"],
            new_date,
            new_time
        )

        if not new_slot:
            return Response(
                {"error": "New appointment slot is unavailable."},
                status=status.HTTP_409_CONFLICT
            )

        history = create_reschedule_document({
            "appointment_id": appointment_id,
            "booked_by_patient_id": appointment[
                "booked_by_patient_id"
            ],
            "patient_id": appointment.get("patient_id"),
            "family_member_id": appointment.get("family_member_id"),
            "old_date": appointment["appointment_date"],
            "old_start_time": appointment["start_time"],
            "new_date": new_date,
            "new_start_time": new_slot["start_time"],
            "reason": data.get("reason", "")
        })

        appointment_updated = False
        new_slot_booked = False
        history_inserted = False

        try:

            updated = appointments_collection.update_one(
                {
                    "appointment_id": appointment_id,
                    "status": appointment["status"],
                    "slot_id": old_slot_id
                },
                {
                    "$set": {
                        "appointment_date": new_date,
                        "start_time": new_slot["start_time"],
                        "end_time": new_slot["end_time"],
                        "slot_id": new_slot["slot_id"],
                        "status": APPOINTMENT_RESCHEDULED,
                        "updated_at": current_time()
                    }
                }
            )

            if updated.modified_count != 1:
                raise RuntimeError(
                    "Appointment could not be updated."
                )

            appointment_updated = True

            # Link the new slot to this appointment.
            slot_update = appointment_slots_collection.update_one(
                {
                    "slot_id": new_slot["slot_id"],
                    "status": SLOT_RESERVED,
                    "appointment_id": None,
                    "reserved_until": {"$gt": current_time()}
                },
                {
                    "$set": {
                        "status": SLOT_BOOKED,
                        "appointment_id": appointment_id,
                        "reserved_until": None,
                        "updated_at": current_time()
                    }
                }
            )

            if slot_update.modified_count != 1:
                raise RuntimeError(
                    "New appointment slot could not be confirmed."
                )

            new_slot_booked = True

            reschedules_collection.insert_one(history)
            history_inserted = True

            old_slot_release = appointment_slots_collection.update_one(
                {
                    "slot_id": old_slot_id,
                    "appointment_id": appointment_id,
                    "status": {
                        "$in": [SLOT_BOOKED, SLOT_RESERVED]
                    }
                },
                {
                    "$set": {
                        "status": SLOT_AVAILABLE,
                        "appointment_id": None,
                        "reserved_until": None,
                        "updated_at": current_time()
                    }
                }
            )

            if old_slot_release.modified_count != 1:
                raise RuntimeError(
                    "Previous appointment slot could not be released."
                )

        except Exception as error:

            if appointment_updated:
                appointments_collection.update_one(
                    {
                        "appointment_id": appointment_id,
                        "slot_id": new_slot["slot_id"]
                    },
                    {
                        "$set": {
                            "appointment_date": appointment[
                                "appointment_date"
                            ],
                            "start_time": appointment["start_time"],
                            "end_time": appointment["end_time"],
                            "slot_id": old_slot_id,
                            "status": appointment["status"],
                            "updated_at": current_time()
                        }
                    }
                )

            if history_inserted:
                reschedules_collection.delete_one({
                    "reschedule_id": history["reschedule_id"]
                })

            # Release only the new slot, never the old slot.
            appointment_slots_collection.update_one(
                {
                    "slot_id": new_slot["slot_id"],
                    "appointment_id": appointment_id,
                    "status": {
                        "$in": [SLOT_RESERVED, SLOT_BOOKED]
                    }
                },
                {
                    "$set": {
                        "status": SLOT_AVAILABLE,
                        "appointment_id": None,
                        "reserved_until": None,
                        "updated_at": current_time()
                    }
                }
            )

            if not new_slot_booked:
                release_appointment_slot(new_slot["slot_id"])

            return Response(
                {
                    "error": "Rescheduling failed.",
                    "details": str(error)
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        return Response(
            {
                "message": "Appointment rescheduled successfully.",
                "reschedule": serialize_mongo_document(history)
            },
            status=status.HTTP_200_OK
        )


# =========================================================
# 9. APPOINTMENT CANCELLATION
# =========================================================

class AppointmentCancellationView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = AppointmentCancellationSerializer(
            data=request.data
        )

        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        data = serializer.validated_data

        appointment = appointments_collection.find_one({
            "appointment_id": data["appointment_id"]
        })

        if not appointment:
            return Response(
                {"error": "Appointment not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        allowed_statuses = [
            APPOINTMENT_PENDING,
            APPOINTMENT_CONFIRMED,
            APPOINTMENT_RESCHEDULED
        ]

        if appointment.get("status") not in allowed_statuses:
            return Response(
                {"error": "Appointment cannot be cancelled."},
                status=status.HTTP_400_BAD_REQUEST
            )

        payment = payments_collection.find_one({
            "appointment_id": appointment["appointment_id"]
        })

        refund_amount = Decimal("0.00")

        if payment and payment.get("status") == PAYMENT_SUCCESS:
            refund_amount = get_decimal(
                appointment["consultation_fee"]
            )

        cancellation = create_cancellation_document({
            "appointment_id": appointment["appointment_id"],
            "patient_id": appointment["booked_by_patient_id"],
            "reason": data["cancellation_reason"],
            "refund_amount": refund_amount
        })

        updated = appointments_collection.update_one(
            {
                "appointment_id": appointment["appointment_id"],
                "status": appointment["status"]
            },
            {
                "$set": {
                    "status": APPOINTMENT_CANCELLED,
                    "updated_at": current_time()
                }
            }
        )

        if updated.modified_count != 1:
            return Response(
                {"error": "Appointment cancellation failed or was already processed."},
                status=status.HTTP_409_CONFLICT
            )

        try:

            cancellations_collection.insert_one(cancellation)

            appointment_slots_collection.update_one(
                {
                    "slot_id": appointment["slot_id"],
                    "appointment_id": appointment["appointment_id"],
                    "status": {
                        "$in": [SLOT_BOOKED, SLOT_RESERVED]
                    }
                },
                {
                    "$set": {
                        "status": SLOT_AVAILABLE,
                        "appointment_id": None,
                        "reserved_until": None,
                        "updated_at": current_time()
                    }
                }
            )

        except Exception:

            appointments_collection.update_one(
                {
                    "appointment_id": appointment["appointment_id"],
                    "status": APPOINTMENT_CANCELLED
                },
                {
                    "$set": {
                        "status": appointment["status"],
                        "updated_at": current_time()
                    }
                }
            )

            raise

        return Response(
            {
                "message": "Appointment cancelled successfully.",
                "cancellation": serialize_mongo_document(
                    cancellation
                ),
                "refund_note": (
                    "Refund is pending. Actual gateway refund processing "
                    "must be completed separately."
                    if refund_amount > 0
                    else "No refund is due because payment was not completed."
                )
            },
            status=status.HTTP_200_OK
        )


# =========================================================
# 10. PAYMENT INITIATION
# =========================================================

class AppointmentPaymentView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = AppointmentPaymentSerializer(
            data=request.data
        )

        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        data = serializer.validated_data

        appointment = appointments_collection.find_one({
            "appointment_id": data["appointment_id"]
        })

        if not appointment:
            return Response(
                {"error": "Appointment not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        if appointment.get("status") not in [
            APPOINTMENT_PENDING,
            APPOINTMENT_RESCHEDULED
        ]:
            return Response(
                {"error": "Appointment is not awaiting payment."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Use the appointment owner stored in MongoDB.
        owner_patient_id = appointment["booked_by_patient_id"]

        payment = payments_collection.find_one({
            "appointment_id": data["appointment_id"],
            "booked_by_patient_id": owner_patient_id,
            "status": PAYMENT_PENDING
        })

        if not payment:
            return Response(
                {"error": "Pending payment record not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        if data["payment_method"] == "CASH":
            update_result = payments_collection.update_one(
                {
                    "payment_id": payment["payment_id"],
                    "appointment_id": appointment["appointment_id"],
                    "status": PAYMENT_PENDING
                },
                {
                    "$set": {
                        "payment_method": "CASH",
                        "updated_at": current_time()
                    }
                }
            )

            if update_result.matched_count != 1:
                return Response(
                    {"error": "Payment status changed. Please retry."},
                    status=status.HTTP_409_CONFLICT
                )

            return Response(
                {
                    "message": "Cash payment selected. Please pay at the desk.",
                    "payment_id": payment["payment_id"],
                    "appointment_id": appointment["appointment_id"],
                    "payment_method": "CASH",
                    "status": PAYMENT_PENDING,
                },
                status=status.HTTP_200_OK
            )

        patient = get_patient(owner_patient_id)

        if not patient:
            return Response(
                {"error": "Patient account not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        email = patient.get("email")
        phone = patient.get("mobile_number")
        firstname = patient.get("full_name")

        if not email or not phone or not firstname:
            return Response(
                {
                    "error": (
                        "Patient name, email and mobile number "
                        "are required for payment."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        merchant_key = getattr(
            settings, "PAYU_MERCHANT_KEY", None
        )

        base_url = getattr(settings, "APP_BASE_URL", "")
        payu_base_url = getattr(settings, "PAYU_BASE_URL", "")

        if not merchant_key or not base_url or not payu_base_url:
            return Response(
                {"error": "PayU configuration is incomplete."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

        base_url = base_url.rstrip("/")
        payu_base_url = payu_base_url.rstrip("/")

        txnid = payment.get("payu_txnid") or payment["payment_id"]

        amount = f"{get_decimal(payment['amount']):.2f}"

        productinfo = "Patient Appointment"

        udf1 = payment["payment_id"]
        udf2 = appointment["appointment_id"]

        try:
            payment_hash = generate_payu_payment_hash(
                txnid=txnid,
                amount=amount,
                productinfo=productinfo,
                firstname=firstname,
                email=email,
                udf1=udf1,
                udf2=udf2
            )

        except ValueError:
            return Response(
                {"error": "Unable to generate PayU payment hash."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

        update_result = payments_collection.update_one(
            {
                "payment_id": payment["payment_id"],
                "appointment_id": appointment["appointment_id"],
                "status": PAYMENT_PENDING
            },
            {
                "$set": {
                    "payu_txnid": txnid,
                    "payment_method": data["payment_method"],
                    "updated_at": current_time()
                }
            }
        )

        if update_result.matched_count != 1:
            return Response(
                {"error": "Payment status changed. Please retry."},
                status=status.HTTP_409_CONFLICT
            )

        payment_fields = {
            "key": merchant_key,
            "txnid": txnid,
            "amount": amount,
            "productinfo": productinfo,
            "firstname": firstname,
            "email": email,
            "phone": str(phone),
            "surl": (
                f"{base_url}/api/appointments/payu/success/"
            ),
            "furl": (
                f"{base_url}/api/appointments/payu/failure/"
            ),
            "udf1": udf1,
            "udf2": udf2,
            "udf3": "",
            "udf4": "",
            "udf5": "",
            "hash": payment_hash
        }

        return Response(
            {
                "message": "PayU payment session created.",
                "payment_id": payment["payment_id"],
                "txnid": txnid,
                "payment_url": f"{payu_base_url}/_payment",
                "payment_fields": payment_fields
            },
            status=status.HTTP_200_OK
        )


# =========================================================
# 11. PAYU CALLBACK PROCESSING
# =========================================================

def process_payu_callback(request):

    callback_data = request.data

    # Verify reverse hash.
    try:
        if not verify_payu_response_hash(callback_data):
            return Response(
                {"error": "Invalid PayU response hash."},
                status=status.HTTP_400_BAD_REQUEST
            )

    except ValueError:
        return Response(
            {"error": "PayU credentials are not configured."},
            status=status.HTTP_503_SERVICE_UNAVAILABLE
        )

    txnid = str(callback_data.get("txnid", "")).strip()
    payment_id = str(callback_data.get("udf1", "")).strip()
    appointment_id = str(callback_data.get("udf2", "")).strip()

    if not txnid or not payment_id or not appointment_id:
        return Response(
            {"error": "Required transaction details are missing."},
            status=status.HTTP_400_BAD_REQUEST
        )

    payment = payments_collection.find_one({
        "payment_id": payment_id,
        "appointment_id": appointment_id,
        "payu_txnid": txnid,
        "status": PAYMENT_PENDING
    })

    # Idempotent handling for duplicate successful callbacks.
    if not payment:

        existing_payment = payments_collection.find_one({
            "payment_id": payment_id,
            "appointment_id": appointment_id,
            "payu_txnid": txnid,
            "status": PAYMENT_SUCCESS
        })

        if existing_payment:
            return Response(
                {
                    "message": "Payment was already confirmed.",
                    "payment_id": payment_id,
                    "appointment_id": appointment_id
                },
                status=status.HTTP_200_OK
            )

        return Response(
            {"error": "Matching pending payment was not found."},
            status=status.HTTP_404_NOT_FOUND
        )

    # Independently verify transaction with PayU.
    try:
        gateway_transaction = verify_payment_with_payu(txnid)

    except RuntimeError:
        return Response(
            {
                "error": (
                    "Unable to verify payment with PayU. "
                    "The payment remains pending."
                )
            },
            status=status.HTTP_503_SERVICE_UNAVAILABLE
        )

    callback_key = str(
        callback_data.get("key", "")
    ).strip()

    configured_key = str(
        getattr(settings, "PAYU_MERCHANT_KEY", "")
    ).strip()

    if not callback_key or callback_key != configured_key:
        return Response(
            {"error": "PayU merchant key mismatch."},
            status=status.HTTP_400_BAD_REQUEST
        )

    gateway_status = str(
        gateway_transaction.get("status", "")
    ).strip().lower()

    gateway_txnid = str(
        gateway_transaction.get("txnid", "")
    ).strip()

    gateway_payment_id = str(
        gateway_transaction.get("mihpayid")
        or gateway_transaction.get("mihpayupid")
        or ""
    ).strip()

    gateway_amount = (
        gateway_transaction.get("amt")
        or gateway_transaction.get("amount")
    )

    if gateway_txnid != txnid:
        return Response(
            {"error": "PayU transaction ID mismatch."},
            status=status.HTTP_400_BAD_REQUEST
        )

    if (
        str(callback_data.get("udf1", "")).strip()
        != payment["payment_id"]
        or str(callback_data.get("udf2", "")).strip()
        != payment["appointment_id"]
    ):
        return Response(
            {"error": "Payment reference mismatch."},
            status=status.HTTP_400_BAD_REQUEST
        )

    gateway_udf1 = str(
        gateway_transaction.get("udf1") or ""
    ).strip()

    gateway_udf2 = str(
        gateway_transaction.get("udf2") or ""
    ).strip()

    if gateway_udf1 and gateway_udf1 != payment["payment_id"]:
        return Response(
            {"error": "PayU payment reference mismatch."},
            status=status.HTTP_400_BAD_REQUEST
        )

    if gateway_udf2 and gateway_udf2 != payment["appointment_id"]:
        return Response(
            {"error": "PayU appointment reference mismatch."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        expected_amount = get_decimal(payment["amount"])
        actual_amount = Decimal(str(gateway_amount))

    except (InvalidOperation, TypeError, ValueError, KeyError):
        return Response(
            {"error": "Unable to validate payment amount."},
            status=status.HTTP_400_BAD_REQUEST
        )

    if actual_amount != expected_amount:
        return Response(
            {"error": "PayU transaction amount mismatch."},
            status=status.HTTP_400_BAD_REQUEST
        )

    gateway_productinfo = str(
        gateway_transaction.get("productinfo") or ""
    ).strip()

    if (
        gateway_productinfo
        and gateway_productinfo != "Patient Appointment"
    ):
        return Response(
            {"error": "PayU product information mismatch."},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Do not confirm an unsuccessful payment.
    if gateway_status != "success" or not gateway_payment_id:
        return Response(
            {
                "message": (
                    "PayU has not confirmed a successful payment. "
                    "Appointment remains pending."
                ),
                "gateway_status": gateway_status
            },
            status=status.HTTP_200_OK
        )

    try:
        confirm_appointment_after_payment(
            appointment_id=appointment_id,
            payment_id=payment_id,
            gateway_payment_id=gateway_payment_id
        )

    except ValueError as error:
        return Response(
            {
                "error": str(error),
                "message": (
                    "Payment confirmation requires reconciliation."
                )
            },
            status=status.HTTP_409_CONFLICT
        )

    appointment = appointments_collection.find_one({
        "appointment_id": appointment_id
    })

    return Response(
        {
            "message": "Payment verified successfully.",
            "payment_id": payment_id,
            "appointment_id": appointment_id,
            "gateway_payment_id": gateway_payment_id,
            "payment_status": PAYMENT_SUCCESS,
            "appointment_status": (
                appointment.get("status") if appointment else None
            )
        },
        status=status.HTTP_200_OK
    )


# =========================================================
# 12. PAYU SUCCESS CALLBACK
# =========================================================

@method_decorator(csrf_exempt, name="dispatch")
class PayUSuccessView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):
        return process_payu_callback(request)


# =========================================================
# 13. PAYU FAILURE CALLBACK
# =========================================================

@method_decorator(csrf_exempt, name="dispatch")
class PayUFailureView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):
        # A failure redirect alone is not sufficient to mark
        # a payment as failed. Verify the gateway response first.
        return process_payu_callback(request)


# =========================================================



class AppointmentReviewView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):
        from patient_accounts.db import appointment_reviews_collection

        patient_id = str(request.data.get("patient_id") or "").strip()
        appointment_id = str(request.data.get("appointment_id") or "").strip()
        doctor_id = str(request.data.get("doctor_id") or "").strip()
        rating = request.data.get("rating")
        comment = str(request.data.get("comment") or "").strip()

        try:
            rating_val = int(rating)
        except (TypeError, ValueError):
            rating_val = 0

        if rating_val < 1 or rating_val > 5:
            return Response(
                {"error": "rating must be between 1 and 5."},
                status=status.HTTP_400_BAD_REQUEST
            )

        review_doc = {
            "review_id": generate_id("REV"),
            "patient_id": patient_id,
            "appointment_id": appointment_id,
            "doctor_id": doctor_id,
            "rating": rating_val,
            "comment": comment,
            "created_at": current_time(),
        }
        appointment_reviews_collection.insert_one(review_doc)

        if doctor_id:
            doctor = doctors_collection.find_one({"doctor_id": doctor_id})
            if doctor:
                try:
                    old_rating = float(str(doctor.get("rating") or 0).strip())
                except (TypeError, ValueError):
                    old_rating = 0.0
                try:
                    old_count = int(
                        str(doctor.get("reviews_count") or 0).replace(",", "").strip()
                    )
                except (TypeError, ValueError):
                    old_count = 0

                new_count = old_count + 1
                new_rating = round(
                    ((old_rating * old_count) + rating_val) / new_count, 1
                )
                doctors_collection.update_one(
                    {"doctor_id": doctor_id},
                    {
                        "$set": {
                            "rating": f"{new_rating:.1f}",
                            "reviews_count": f"{new_count:,}",
                            "updated_at": current_time(),
                        }
                    },
                )

        return Response(
            {
                "success": True,
                "message": "Thank you for your feedback.",
                "review": serialize_mongo_document(review_doc),
            },
            status=status.HTTP_201_CREATED
        )

