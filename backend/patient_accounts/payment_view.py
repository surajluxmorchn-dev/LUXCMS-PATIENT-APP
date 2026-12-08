
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from django.conf import settings

from bson.decimal128 import Decimal128
from bson import ObjectId

from decimal import Decimal, ROUND_HALF_UP
from datetime import datetime, timezone

from patient_accounts.db import (
    appointments_collection,
    payments_collection
)

from patient_accounts.services.razorpay_service import (
    create_razorpay_order,
    verify_razorpay_payment,
    get_razorpay_client
)


# ==========================================
# CREATE PAYMENT ORDER
# ==========================================

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_payment_order(request):

    try:
        patient_id = request.user.patient_id
        appointment_id = request.data.get("appointment_id")

        print("========== PAYMENT DEBUG ==========")
        print("Logged-in Patient ID:", patient_id)
        print("Received Appointment ID:", appointment_id)

        if not appointment_id:
            return Response(
                {"error": "Appointment ID is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check appointment existence
        appointment_by_id = appointments_collection.find_one(
            {"appointment_id": appointment_id},
            {
                "_id": 0,
                "appointment_id": 1,
                "booked_by_patient_id": 1,
                "patient_id": 1,
                "status": 1,
                "payment_status": 1
            }
        )

        print("Appointment by ID:", appointment_by_id)

        if not appointment_by_id:
            return Response(
                {"error": "Appointment ID does not exist"},
                status=status.HTTP_404_NOT_FOUND
            )

        # Verify appointment ownership
        appointment = appointments_collection.find_one({
            "appointment_id": appointment_id,
            "booked_by_patient_id": patient_id
        })

        print("Final Appointment:", appointment)

        if not appointment:
            return Response(
                {"error": "Appointment does not belong to this patient"},
                status=status.HTTP_403_FORBIDDEN
            )

        # Check payment status
        if appointment.get("payment_status") == "SUCCESS":
            return Response(
                {"error": "Payment already completed"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Validate appointment status
        if appointment.get("status") not in ["CONFIRMED", "PENDING"]:
            return Response(
                {"error": "Appointment is not eligible for payment"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Get consultation fee
        fee = appointment.get("consultation_fee")

        if fee is None:
            return Response(
                {"error": "Consultation fee not found"},
                status=status.HTTP_400_BAD_REQUEST
            )

        if isinstance(fee, Decimal128):
            fee = fee.to_decimal()
        else:
            fee = Decimal(str(fee))

        if not fee.is_finite() or fee <= 0:
            return Response(
                {"error": "Invalid consultation fee"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Convert INR to paise
        amount_paise = int(
            (fee * 100).quantize(
                Decimal("1"),
                rounding=ROUND_HALF_UP
            )
        )

        if amount_paise <= 0:
            return Response(
                {"error": "Invalid payment amount"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Prevent another active pending order for this appointment
        existing_payment = payments_collection.find_one({
            "appointment_id": appointment_id,
            "patient_id": patient_id,
            "payment_status": "PENDING"
        })

        if existing_payment:
            return Response(
                {
                    "message": "A pending payment order already exists",
                    "order_id": existing_payment["razorpay_order_id"],
                    "amount": existing_payment["amount_paise"],
                    "currency": existing_payment["currency"],
                    "appointment_id": appointment_id,
                    "razorpay_key_id": settings.RAZORPAY_KEY_ID
                },
                status=status.HTTP_200_OK
            )

        # Create receipt ID
        receipt_id = f"receipt_{appointment_id}_{ObjectId()}"

        # Create Razorpay order
        razorpay_order = create_razorpay_order(
            amount_paise,
            receipt_id
        )

        # Save payment in MongoDB
        payment_document = {
            "appointment_id": appointment_id,
            "patient_id": patient_id,
            "razorpay_order_id": razorpay_order["id"],

            # IMPORTANT: Convert Decimal to Decimal128 for MongoDB
            "amount": Decimal128(str(fee)),

            "amount_paise": amount_paise,
            "currency": razorpay_order["currency"],
            "payment_status": "PENDING",
            "payment_method": None,
            "razorpay_payment_id": None,
            "created_at": datetime.now(timezone.utc)
        }

        payments_collection.insert_one(payment_document)

        print("Razorpay Order Created:", razorpay_order["id"])

        return Response(
            {
                "message": "Payment order created successfully",
                "razorpay_key_id": settings.RAZORPAY_KEY_ID,
                "order_id": razorpay_order["id"],
                "amount": amount_paise,
                "currency": razorpay_order["currency"],
                "appointment_id": appointment_id
            },
            status=status.HTTP_201_CREATED
        )

    except Exception as e:
        import traceback

        print("========== PAYMENT ERROR ==========")
        print("Payment order error:", str(e))
        traceback.print_exc()

        return Response(
            {
                "error": "Unable to create payment order",
                "details": str(e)
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


# ==========================================
# VERIFY PAYMENT
# ==========================================

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def verify_payment(request):

    try:
        patient_id = request.user.patient_id

        order_id = request.data.get("razorpay_order_id")
        payment_id = request.data.get("razorpay_payment_id")
        signature = request.data.get("razorpay_signature")

        if not all([order_id, payment_id, signature]):
            return Response(
                {"error": "Payment verification details are required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Find payment belonging to authenticated patient
        payment = payments_collection.find_one({
            "razorpay_order_id": order_id,
            "patient_id": patient_id
        })

        if not payment:
            return Response(
                {"error": "Payment order not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        if payment.get("payment_status") == "SUCCESS":
            return Response(
                {
                    "message": "Payment already verified",
                    "payment_status": "SUCCESS"
                },
                status=status.HTTP_200_OK
            )

        if payment.get("payment_status") != "PENDING":
            return Response(
                {"error": "Payment is not pending"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Verify Razorpay signature
        verify_razorpay_payment(
            order_id,
            payment_id,
            signature
        )

        # Fetch actual payment details from Razorpay
        client = get_razorpay_client()
        razorpay_payment = client.payment.fetch(payment_id)

        # Verify order ID
        if razorpay_payment.get("order_id") != order_id:
            return Response(
                {"error": "Payment order ID mismatch"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Verify amount
        if int(razorpay_payment.get("amount", 0)) != int(
            payment["amount_paise"]
        ):
            return Response(
                {"error": "Payment amount mismatch"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Verify currency
        if razorpay_payment.get("currency") != payment.get("currency"):
            return Response(
                {"error": "Payment currency mismatch"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Only captured payments are accepted
        if razorpay_payment.get("status") != "captured":
            return Response(
                {
                    "error": "Payment has not been captured",
                    "razorpay_payment_status": razorpay_payment.get("status")
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        now = datetime.now(timezone.utc)

        # Update payment record only if still pending
        result = payments_collection.update_one(
            {
                "_id": payment["_id"],
                "payment_status": "PENDING"
            },
            {
                "$set": {
                    "razorpay_payment_id": payment_id,
                    "payment_status": "SUCCESS",
                    "payment_method": razorpay_payment.get("method"),
                    "paid_at": now
                }
            }
        )

        if result.modified_count != 1:
            return Response(
                {"error": "Payment status could not be updated"},
                status=status.HTTP_409_CONFLICT
            )

        # Update appointment payment status
        appointment_result = appointments_collection.update_one(
            {
                "appointment_id": payment["appointment_id"],
                "booked_by_patient_id": patient_id,
                "payment_status": {"$ne": "SUCCESS"}
            },
            {
                "$set": {
                    "payment_status": "SUCCESS",
                    "updated_at": now
                }
            }
        )

        if appointment_result.modified_count != 1:
            print(
                "WARNING: Payment succeeded but appointment "
                "status update needs reconciliation."
            )

        amount = payment["amount"]

        if isinstance(amount, Decimal128):
            amount = amount.to_decimal()

        return Response(
            {
                "message": "Payment completed successfully",
                "payment_id": payment_id,
                "order_id": order_id,
                "appointment_id": payment["appointment_id"],
                "amount": str(amount),
                "currency": payment["currency"],
                "payment_status": "SUCCESS",
                "paid_at": now.isoformat()
            },
            status=status.HTTP_200_OK
        )

    except Exception as e:
        import traceback

        print("========== PAYMENT VERIFICATION ERROR ==========")
        print("Payment verification error:", str(e))
        traceback.print_exc()

        return Response(
            {
                "error": "Payment verification failed",
                "details": str(e)
            },
            status=status.HTTP_400_BAD_REQUEST
        )
