
from decimal import Decimal
from types import SimpleNamespace
from unittest.mock import patch

from bson.decimal128 import Decimal128
from django.test import SimpleTestCase
from rest_framework.test import APIRequestFactory, force_authenticate

from patient_accounts.views.views import (
    AppointmentPaymentView,
    PayUSuccessView,
    PayUFailureView,
)
from patient_accounts.serializers.serializer import (
    PatientProfileUpdateSerializer,
    PatientRegistrationSerializer,
    ResetPasswordSerializer,
)


class PatientFieldValidationTests(SimpleTestCase):

    def valid_registration_data(self):
        return {
            "full_name": "Srinivasan Patient",
            "date_of_birth": "1990-01-01",
            "gender": "Male",
            "mobile_number": "9876543210",
            "email": "sri123@gmail.com",
            "blood_group": "O+",
            "aadhar_number": "123456789012",
            "address": "Test address",
            "emergency_contact_number": "9876543210",
            "password": "Password1!",
            "confirm_password": "Password1!",
        }

    @patch("patient_accounts.serializers.serializer.patients_collection.find_one")
    def test_registration_name_and_email_rules(self, mock_find_one):
        mock_find_one.return_value = None

        for full_name in ("Patient 1", "Patient!"):
            data = self.valid_registration_data()
            data["full_name"] = full_name
            serializer = PatientRegistrationSerializer(data=data)
            self.assertFalse(serializer.is_valid())
            self.assertIn("full_name", serializer.errors)

        for email in (
            "srini123@gmail.com",
            "srini@gmail.com",
            "sivakumar.p@gmail.com",
            "user123@company.in",
        ):
            data = self.valid_registration_data()
            data["email"] = email
            serializer = PatientRegistrationSerializer(data=data)
            self.assertTrue(serializer.is_valid(), serializer.errors)

        for email in (
            "123sri@gmail.com",
            "123@gmail.com",
            "@gmail.com",
            "sri@",
            "sri@gmail",
            "sri@@gmail.com",
            "sri gmail@gmail.com",
            "sri..name@gmail.com",
            ".sri@gmail.com",
            "sri.@gmail.com",
            "sri@example.c",
        ):
            data = self.valid_registration_data()
            data["email"] = email
            serializer = PatientRegistrationSerializer(data=data)
            self.assertFalse(serializer.is_valid())
            self.assertIn("email", serializer.errors)
            self.assertEqual(
                str(serializer.errors["email"][0]),
                "Please enter a valid email address.",
            )

    @patch("patient_accounts.serializers.serializer.patients_collection.find_one")
    def test_registration_rejects_duplicate_aadhaar(self, mock_find_one):
        mock_find_one.return_value = None
        for aadhaar in ("12345678901", "1234567890123"):
            data = self.valid_registration_data()
            data["aadhar_number"] = aadhaar
            serializer = PatientRegistrationSerializer(data=data)
            self.assertFalse(serializer.is_valid())
            self.assertIn("aadhar_number", serializer.errors)

        mock_find_one.side_effect = [
            None,
            {"patient_id": "EXISTING"},
        ]
        serializer = PatientRegistrationSerializer(
            data=self.valid_registration_data()
        )

        self.assertFalse(serializer.is_valid())
        self.assertIn("aadhar_number", serializer.errors)

    @patch("patient_accounts.serializers.serializer.patients_collection.find_one")
    def test_password_limits_are_eight_to_twenty_two_characters(
        self,
        mock_find_one,
    ):
        mock_find_one.return_value = None

        short_data = self.valid_registration_data()
        short_data["password"] = "Pass1!"
        short_data["confirm_password"] = "Pass1!"
        serializer = PatientRegistrationSerializer(data=short_data)
        self.assertFalse(serializer.is_valid())
        self.assertIn("password", serializer.errors)

        for password in ("Aa1!bcde", "A" * 19 + "a1!"):
            boundary_data = self.valid_registration_data()
            boundary_data["password"] = password
            boundary_data["confirm_password"] = password
            boundary_serializer = PatientRegistrationSerializer(
                data=boundary_data
            )
            self.assertTrue(
                boundary_serializer.is_valid(),
                boundary_serializer.errors,
            )

        long_data = self.valid_registration_data()
        long_data["password"] = "A" * 20 + "a1!"
        long_data["confirm_password"] = long_data["password"]
        serializer = PatientRegistrationSerializer(data=long_data)
        self.assertFalse(serializer.is_valid())
        self.assertIn("password", serializer.errors)

        reset_serializer = ResetPasswordSerializer(data={
            "email": "sri123@gmail.com",
            "new_password": "A" * 20 + "a1!",
            "confirm_password": "A" * 20 + "a1!",
        })
        self.assertFalse(reset_serializer.is_valid())
        self.assertIn("new_password", reset_serializer.errors)

    @patch("patient_accounts.serializers.serializer.patients_collection.find_one")
    def test_profile_update_allows_own_aadhaar_but_rejects_other_patient(
        self,
        mock_find_one,
    ):
        mock_find_one.return_value = None
        own_aadhaar = PatientProfileUpdateSerializer(
            data={"aadhar_number": "123456789012"},
            context={"patient_id": "PATIENT-1"},
        )
        self.assertTrue(own_aadhaar.is_valid(), own_aadhaar.errors)
        self.assertEqual(
            mock_find_one.call_args.args[0],
            {
                "aadhar_number": "123456789012",
                "patient_id": {"$ne": "PATIENT-1"},
            },
        )

        mock_find_one.return_value = {"patient_id": "PATIENT-2"}
        duplicate_aadhaar = PatientProfileUpdateSerializer(
            data={"aadhar_number": "123456789012"},
            context={"patient_id": "PATIENT-1"},
        )
        self.assertFalse(duplicate_aadhaar.is_valid())
        self.assertIn("aadhar_number", duplicate_aadhaar.errors)


class PayUCallbackTests(SimpleTestCase):

    def setUp(self):
        self.factory = APIRequestFactory()

        self.callback_data = {
            "key": "test-merchant-key",
            "txnid": "PAY-TEST-001",
            "udf1": "PAY-TEST-001",
            "udf2": "APT-TEST-001",
            "status": "success",
        }

        self.payment = {
            "payment_id": "PAY-TEST-001",
            "appointment_id": "APT-TEST-001",
            "payu_txnid": "PAY-TEST-001",
            "amount": Decimal128("800.00"),
            "status": "PENDING",
        }

        self.gateway_transaction = {
            "status": "success",
            "txnid": "PAY-TEST-001",
            "mihpayid": "GATEWAY-TEST-001",
            "amt": "800.00",
            "udf1": "PAY-TEST-001",
            "udf2": "APT-TEST-001",
            "productinfo": "Patient Appointment",
        }

    @patch("patient_accounts.views.views.confirm_appointment_after_payment")
    @patch("patient_accounts.views.views.verify_payment_with_payu")
    @patch("patient_accounts.views.views.verify_payu_response_hash")
    @patch("patient_accounts.views.views.payments_collection")
    @patch(
        "patient_accounts.views.views.settings.PAYU_MERCHANT_KEY",
        "test-merchant-key",
        create=True,
    )
    def test_successful_payment_callback(
        self,
        mock_payments,
        mock_hash,
        mock_verify,
        mock_confirm,
    ):
        mock_hash.return_value = True
        mock_payments.find_one.return_value = self.payment
        mock_verify.return_value = self.gateway_transaction
        mock_confirm.return_value = True

        request = self.factory.post(
            "/api/appointments/payu/success/",
            self.callback_data,
            format="json",
        )

        response = PayUSuccessView.as_view()(request)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["payment_status"], "SUCCESS")
        self.assertEqual(response.data["appointment_status"], "CONFIRMED")
        mock_confirm.assert_called_once()

    @patch("patient_accounts.views.views.verify_payu_response_hash")
    def test_invalid_response_hash(self, mock_hash):
        mock_hash.return_value = False

        request = self.factory.post(
            "/api/appointments/payu/success/",
            self.callback_data,
            format="json",
        )

        response = PayUSuccessView.as_view()(request)

        self.assertEqual(response.status_code, 400)
        self.assertEqual(
            response.data["error"],
            "Invalid PayU response hash.",
        )

    @patch("patient_accounts.views.views.verify_payu_response_hash")
    @patch("patient_accounts.views.views.payments_collection")
    @patch(
        "patient_accounts.views.views.settings.PAYU_MERCHANT_KEY",
        "test-merchant-key",
        create=True,
    )
    def test_duplicate_callback(
        self,
        mock_payments,
        mock_hash,
    ):
        mock_hash.return_value = True
        mock_payments.find_one.side_effect = [
            None,
            {
                "payment_id": "PAY-TEST-001",
                "appointment_id": "APT-TEST-001",
                "payu_txnid": "PAY-TEST-001",
                "status": "SUCCESS",
            },
        ]

        request = self.factory.post(
            "/api/appointments/payu/success/",
            self.callback_data,
            format="json",
        )

        response = PayUSuccessView.as_view()(request)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data["message"],
            "Payment was already confirmed.",
        )

    @patch("patient_accounts.views.views.verify_payu_response_hash")
    @patch("patient_accounts.views.views.payments_collection")
    @patch(
        "patient_accounts.views.views.settings.PAYU_MERCHANT_KEY",
        "test-merchant-key",
        create=True,
    )
    def test_missing_transaction_details(
        self,
        mock_payments,
        mock_hash,
    ):
        mock_hash.return_value = True

        request = self.factory.post(
            "/api/appointments/payu/success/",
            {"key": "test-merchant-key"},
            format="json",
        )

        response = PayUSuccessView.as_view()(request)

        self.assertEqual(response.status_code, 400)
        self.assertIn("missing", response.data["error"].lower())

    @patch("patient_accounts.views.views.verify_payment_with_payu")
    @patch("patient_accounts.views.views.verify_payu_response_hash")
    @patch("patient_accounts.views.views.payments_collection")
    @patch(
        "patient_accounts.views.views.settings.PAYU_MERCHANT_KEY",
        "test-merchant-key",
        create=True,
    )
    def test_failure_callback_keeps_payment_pending(
        self,
        mock_payments,
        mock_hash,
        mock_verify,
    ):
        mock_hash.return_value = True
        mock_payments.find_one.return_value = self.payment

        failed_transaction = {
            "status": "failure",
            "txnid": "PAY-TEST-001",
            "mihpayid": "GATEWAY-TEST-001",
            "amt": "800.00",
            "udf1": "PAY-TEST-001",
            "udf2": "APT-TEST-001",
            "productinfo": "Patient Appointment",
        }

        mock_verify.return_value = failed_transaction

        request = self.factory.post(
            "/api/appointments/payu/failure/",
            self.callback_data,
            format="json",
        )

        response = PayUFailureView.as_view()(request)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["gateway_status"], "failure")
        mock_payments.find_one.assert_called_once()

    @patch("patient_accounts.views.views.verify_payment_with_payu")
    @patch("patient_accounts.views.views.verify_payu_response_hash")
    @patch("patient_accounts.views.views.payments_collection")
    def test_payu_verification_unavailable(
        self,
        mock_payments,
        mock_hash,
        mock_verify,
    ):
        mock_hash.return_value = True
        mock_payments.find_one.return_value = self.payment
        mock_verify.side_effect = RuntimeError("PayU unavailable")

        request = self.factory.post(
            "/api/appointments/payu/success/",
            self.callback_data,
            format="json",
        )

        response = PayUSuccessView.as_view()(request)

        self.assertEqual(response.status_code, 503)
        self.assertIn("remains pending", response.data["error"])

    def test_payment_api_rejects_unauthenticated_request(self):
        request = self.factory.post(
            "/api/appointments/payment/",
            {
                "appointment_id": "APT-TEST-001",
                "payment_method": "UPI",
            },
            format="json",
        )

        response = AppointmentPaymentView.as_view()(request)

        self.assertEqual(response.status_code, 401)

    def test_patient_cannot_pay_for_another_patients_appointment(self):
        request = self.factory.post(
            "/api/appointments/payment/",
            {
                "appointment_id": "APT-TEST-001",
                "payment_method": "UPI",
            },
            format="json",
        )

        force_authenticate(
            request,
            user=SimpleNamespace(
                patient_id="PATIENT-A",
                is_authenticated=True,
            ),
        )

        with patch(
            "patient_accounts.views.views.AppointmentPaymentSerializer"
        ) as mock_serializer, patch(
            "patient_accounts.views.views.appointments_collection.find_one",
            return_value={
                "appointment_id": "APT-TEST-001",
                "booked_by_patient_id": "PATIENT-B",
            },
        ):
            mock_serializer.return_value.is_valid.return_value = True
            mock_serializer.return_value.validated_data = {
                "appointment_id": "APT-TEST-001",
                "payment_method": "UPI",
            }

            response = AppointmentPaymentView.as_view()(request)

        self.assertEqual(response.status_code, 403)

    def test_patient_can_initiate_payment_for_own_appointment(self):
        request = self.factory.post(
            "/api/appointments/payment/",
            {
                "appointment_id": "APT-TEST-001",
                "payment_method": "UPI",
            },
            format="json",
        )

        force_authenticate(
            request,
            user=SimpleNamespace(
                patient_id="PATIENT-A",
                is_authenticated=True,
            ),
        )

        appointment = {
            "appointment_id": "APT-TEST-001",
            "booked_by_patient_id": "PATIENT-A",
            "status": "PENDING",
        }

        payment = {
            "payment_id": "PAY-TEST-001",
            "appointment_id": "APT-TEST-001",
            "booked_by_patient_id": "PATIENT-A",
            "status": "PENDING",
            "amount": SimpleNamespace(
                to_decimal=lambda: Decimal("800.00")
            ),
        }

        patient = {
            "full_name": "Test Patient",
            "email": "test@example.com",
            "mobile_number": "9876543210",
        }

        with patch(
            "patient_accounts.views.views.AppointmentPaymentSerializer"
        ) as mock_serializer, patch(
            "patient_accounts.views.views.appointments_collection.find_one",
            return_value=appointment,
        ), patch(
            "patient_accounts.views.views.payments_collection.find_one",
            return_value=payment,
        ), patch(
            "patient_accounts.views.views.get_patient",
            return_value=patient,
        ), patch(
            "patient_accounts.views.views.generate_payu_payment_hash",
            return_value="test-payment-hash",
        ), patch(
            "patient_accounts.views.views.payments_collection.update_one",
            return_value=SimpleNamespace(matched_count=1),
        ), patch(
            "patient_accounts.views.views.settings.PAYU_MERCHANT_KEY",
            "test-merchant-key",
            create=True,
        ), patch(
            "patient_accounts.views.views.settings.APP_BASE_URL",
            "http://127.0.0.1:8000",
            create=True,
        ), patch(
            "patient_accounts.views.views.settings.PAYU_BASE_URL",
            "https://test.payu.in",
            create=True,
        ):
            mock_serializer.return_value.is_valid.return_value = True
            mock_serializer.return_value.validated_data = {
                "appointment_id": "APT-TEST-001",
                "payment_method": "UPI",
            }

            response = AppointmentPaymentView.as_view()(request)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data["payment_id"],
            "PAY-TEST-001",
        )
        self.assertEqual(
            response.data["payment_fields"]["amount"],
            "800.00",
        )
