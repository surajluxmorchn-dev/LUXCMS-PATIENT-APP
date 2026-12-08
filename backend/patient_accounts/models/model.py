from decimal import Decimal, InvalidOperation
from bson.decimal128 import Decimal128
from pymongo import ASCENDING, DESCENDING
from patient_accounts.db import db
from datetime import datetime, timezone, timedelta
from uuid import uuid4
import secrets

from django.contrib.auth.hashers import make_password

from pymongo import ReturnDocument

from patient_accounts.db import (
    patient_counters_collection,
    queue_counters_collection,
    queues_collection,
    doctors_collection,
    queue_events_collection,
    consultations_collection,
    prescriptions_collection,
    patients_collection,
    hospital_settings_collection,
    consultations_collection,
    follow_up_appointments_collection,
    follow_up_counters_collection,
    medicine_orders_collection,
    prescriptions_collection,
    refill_requests_collection,
)


# GENERATE PATIENT ID

def generate_patient_id():

    counter = patient_counters_collection.find_one_and_update(
        {"_id": "patient_id_counter"},
        {
            "$inc": {"last_assigned_number": 1},
            "$set": {"updated_at": datetime.now(timezone.utc)}
        },
        upsert=True,
        return_document=True
    )

    patient_number = counter["last_assigned_number"]

    return f"LUXPT{patient_number:04d}"


# CREATE PATIENT DOCUMENT

def create_patient_document(validated_data):

    current_time = datetime.now(timezone.utc)

    patient = {
        "patient_id": generate_patient_id(),

        # Personal Information
        "full_name": validated_data["full_name"],
        "date_of_birth": validated_data["date_of_birth"].isoformat(),
        "gender": validated_data["gender"],

        # Contact Information
        "mobile_number": validated_data["mobile_number"],
        "email": validated_data["email"],

        # Additional Information
        "blood_group": validated_data["blood_group"],
        "aadhar_number": validated_data.get("aadhar_number"),
        "address": validated_data["address"],

        # Emergency Contact
        "emergency_contact_number": validated_data[
            "emergency_contact_number"
        ],

        # Authentication
        "password": make_password(validated_data["password"]),

        # Account Information
        "is_active": True,
        "is_verified": False,

        # Timestamps
        "created_at": current_time,
        "updated_at": current_time,
    }

    return patient


# GENERATE PASSWORD RESET OTP

def generate_password_reset_otp():

    otp = str(secrets.randbelow(900000) + 100000)

    current_time = datetime.now(timezone.utc)

    otp_document = {
        "otp_id": str(uuid4()),

        "otp": make_password(otp),

        "created_at": current_time,
        "expires_at": current_time + timedelta(minutes=5),

        "is_verified": False,
    }

    return otp, otp_document


# GENERATE QUEUE TOKEN

def generate_queue_token(patient_id, doctor_id):

    current_time = datetime.now(timezone.utc)

    # Get current date in IST
    ist_time = current_time + timedelta(hours=5, minutes=30)
    queue_date = ist_time.strftime("%Y-%m-%d")

    # Verify doctor
    doctor = doctors_collection.find_one({
        "doctor_id": doctor_id,
        "is_active": True
    })

    if not doctor:
        raise ValueError("Doctor not found or inactive.")

    doctor_prefix = doctor["doctor_prefix"]

    # Check whether patient already has an active token
    existing_queue = queues_collection.find_one({
        "patient_id": patient_id,
        "status": {
            "$in": [
                "token_generated",
                "checked_in",
                "in_queue",
                "consultation"
            ]
        }
    })

    if existing_queue:
        raise ValueError(
            "You already have an active queue token."
        )

    # Generate daily doctor-specific token counter
    counter = queue_counters_collection.find_one_and_update(
        {
            "doctor_id": doctor_id,
            "queue_date": queue_date
        },
        {
            "$inc": {"last_token_number": 1},
            "$set": {"updated_at": current_time},
            "$setOnInsert": {
                "created_at": current_time
            }
        },
        upsert=True,
        return_document=ReturnDocument.AFTER
    )

    token_sequence = counter["last_token_number"]

    token_number = f"{doctor_prefix}{token_sequence:03d}"

    # Create queue document
    queue_document = {
        "queue_id": str(uuid4()),

        "patient_id": patient_id,
        "doctor_id": doctor_id,

        "doctor_name": doctor["full_name"],
        "doctor_designation": doctor["designation"],
        "doctor_prefix": doctor_prefix,

        "token_number": token_number,
        "token_sequence": token_sequence,

        "queue_date": queue_date,

        "status": "token_generated",
        "generation_source": "patient_app",

        "active_patient_id": patient_id,

        "created_at": current_time,
        "updated_at": current_time,

        "checked_in_at": None,
        "consultation_started_at": None,
        "completed_at": None,
        "cancelled_at": None,

        "cancellation_reason": None
    }

    queues_collection.insert_one(queue_document)

    # Record queue event
    queue_events_collection.insert_one({
        "event_id": str(uuid4()),

        "queue_id": queue_document["queue_id"],
        "patient_id": patient_id,
        "doctor_id": doctor_id,

        "event_type": "token_generated",

        "previous_status": None,
        "new_status": "token_generated",

        "performed_by": "patient",
        "performed_by_id": patient_id,

        "created_at": current_time
    })

    return queue_document


# GET PATIENT QUEUE STATUS

def get_patient_queue_status(patient_id):

    # Active queue statuses
    active_statuses = [
        "token_generated",
        "checked_in",
        "in_queue",
        "consultation"
    ]

    # Find patient's active queue token
    queue = queues_collection.find_one(
        {
            "patient_id": patient_id,
            "status": {"$in": active_statuses}
        },
        sort=[("created_at", -1)]
    )

    if not queue:
        raise ValueError(
            "You do not have an active queue token."
        )

    # Find patients ahead in the same doctor's queue
    patients_ahead = queues_collection.count_documents({
        "doctor_id": queue["doctor_id"],
        "queue_date": queue["queue_date"],
        "token_sequence": {
            "$lt": queue["token_sequence"]
        },
        "status": {"$in": active_statuses}
    })

    # Calculate patient's queue position
    queue_position = patients_ahead + 1

    # Return queue information
    queue_status = {
        "queue_id": queue["queue_id"],
        "patient_id": queue["patient_id"],

        "doctor_id": queue["doctor_id"],
        "doctor_name": queue["doctor_name"],
        "designation": queue["doctor_designation"],

        "token_number": queue["token_number"],
        "token_sequence": queue["token_sequence"],

        "queue_date": queue["queue_date"],
        "status": queue["status"],

        "queue_position": queue_position,
        "patients_ahead": patients_ahead,

        "created_at": queue["created_at"].isoformat(),
        "updated_at": queue["updated_at"].isoformat()
    }

    return queue_status

# CANCEL PATIENT QUEUE TOKEN

def cancel_patient_queue_token(patient_id):

    current_time = datetime.now(timezone.utc)

    active_statuses = [
        "token_generated",
        "checked_in",
        "in_queue"
    ]

    # Find and cancel the patient's active token
    queue = queues_collection.find_one_and_update(
        {
            "patient_id": patient_id,
            "status": {"$in": active_statuses}
        },
        {
            "$set": {
                "status": "cancelled",
                "active_patient_id": None,
                "cancelled_at": current_time,
                "updated_at": current_time,
                "cancellation_reason": "Cancelled by patient"
            }
        },
        sort=[("created_at", -1)],
        return_document=ReturnDocument.BEFORE
    )

    if not queue:

        raise ValueError(
            "No cancellable active queue token found."
        )

    # Record cancellation event
    queue_events_collection.insert_one({
        "event_id": str(uuid4()),

        "queue_id": queue["queue_id"],
        "patient_id": patient_id,
        "doctor_id": queue["doctor_id"],

        "event_type": "cancelled",

        "previous_status": queue["status"],
        "new_status": "cancelled",

        "performed_by": "patient",
        "performed_by_id": patient_id,

        "created_at": current_time
    })

    return {
        "queue_id": queue["queue_id"],
        "token_number": queue["token_number"],
        "previous_status": queue["status"],
        "status": "cancelled",
        "cancelled_at": current_time.isoformat()
    }


# GET PATIENT QUEUE HISTORY

def get_patient_queue_history(patient_id):

    # Find all queue records belonging to this patient
    queue_records = queues_collection.find(
        {
            "patient_id": patient_id
        }
    ).sort([
        ("created_at", -1)
    ])

    queue_history = []

    for queue in queue_records:

        queue_history.append({
            "queue_id": queue["queue_id"],

            "patient_id": queue["patient_id"],

            "doctor_id": queue["doctor_id"],
            "doctor_name": queue["doctor_name"],
            "designation": queue["doctor_designation"],

            "token_number": queue["token_number"],
            "token_sequence": queue["token_sequence"],

            "queue_date": queue["queue_date"],
            "status": queue["status"],

            "generation_source": queue["generation_source"],

            "created_at": queue["created_at"].isoformat(),
            "updated_at": queue["updated_at"].isoformat(),

            "checked_in_at": (
                queue["checked_in_at"].isoformat()
                if queue.get("checked_in_at")
                else None
            ),

            "consultation_started_at": (
                queue["consultation_started_at"].isoformat()
                if queue.get("consultation_started_at")
                else None
            ),

            "completed_at": (
                queue["completed_at"].isoformat()
                if queue.get("completed_at")
                else None
            ),

            "cancelled_at": (
                queue["cancelled_at"].isoformat()
                if queue.get("cancelled_at")
                else None
            ),

            "cancellation_reason": queue.get(
                "cancellation_reason"
            )
        })

    return queue_history


# GET PATIENT CLINICAL DETAILS

def get_patient_clinical_details(patient_id):
     
    consultations = consultations_collection.find(
        {
            "patient_id": patient_id
        },
        {
            "_id": 0
        }
    ).sort("created_at",-1)

    clinical_details = []

    for consultation in consultations:

        clinical_details.append({
            "consultation_id": consultation["consultation_id"],
            "patient_id": consultation["patient_id"],
            "doctor_id": consultation["doctor_id"],
            "chief_complaint": consultation["chief_complaint"],
            "diagnosis": consultation["diagnosis"],
            "clinical_findings": consultation["clinical_findings"],
            "vitals": consultation["vitals"],
            "treatment_plan": consultation["treatment_plan"],
            "follow_up": consultation["follow_up"],
            "consultation_status": consultation["consultation_status"],
            "created_at": consultation["created_at"],
            "updated_at": consultation["updated_at"]
        })

    return clinical_details


# GET PATIENT PRESCRIPTIONS

def get_patient_prescriptions(patient_id):

    prescriptions = prescriptions_collection.find(
        {"patient_id": patient_id},
        {"_id": 0}
    ).sort("created_at", -1)

    prescription_details = []

    for prescription in prescriptions:

        prescription_details.append({
            "prescription_id": prescription["prescription_id"],
            "consultation_id": prescription["consultation_id"],
            "patient_id": prescription["patient_id"],
            "doctor_id": prescription["doctor_id"],
            "medicines": prescription["medicines"],
            "total_cost": prescription["total_cost"],
            "created_at": prescription["created_at"]
        })

    return prescription_details


# GET COMPLETE PATIENT PRESCRIPTION

def get_complete_patient_prescription(patient_id, prescription_id):

    # Get prescription belonging to authenticated patient
    prescription = prescriptions_collection.find_one(
        {
            "prescription_id": prescription_id,
            "patient_id": patient_id
        },
        {"_id": 0}
    )

    if not prescription:
        return None

    # Get patient details
    patient = patients_collection.find_one(
        {"patient_id": patient_id},
        {"_id": 0}
    )

    # Get doctor details
    doctor = doctors_collection.find_one(
        {"doctor_id": prescription["doctor_id"]},
        {"_id": 0}
    )

    # Get consultation details
    consultation = consultations_collection.find_one(
        {
            "consultation_id": prescription["consultation_id"],
            "patient_id": patient_id
        },
        {"_id": 0}
    )

    # Get active hospital details
    hospital = hospital_settings_collection.find_one(
        {"is_active": True},
        {"_id": 0}
    )

    if not all([patient, doctor, consultation, hospital]):
        return None

    return {
        "prescription_id": prescription["prescription_id"],

        "hospital": {
            "name": hospital.get("hospital_name"),
            "address": hospital.get("address"),
            "phone_number": hospital.get("phone_number")
        },

        "patient": {
            "patient_id": patient.get("patient_id"),
            "full_name": patient.get("full_name")
        },

        "doctor": {
            "doctor_id": doctor.get("doctor_id"),
            "full_name": doctor.get("full_name"),
            "qualification": doctor.get("qualification"),
            "registration_number": doctor.get("registration_number"),
            "signature_url": doctor.get("signature_url")
        },

        "consultation": {
            "consultation_id": consultation.get("consultation_id"),
            "diagnosis": consultation.get("diagnosis")
        },

        "medicines": prescription.get("medicines", []),

        "total_cost": prescription.get("total_cost", 0)
    }




# GENERATE FOLLOW-UP APPOINTMENT ID

def generate_follow_up_appointment_id():

    counter = follow_up_counters_collection.find_one_and_update(
        {"_id": "follow_up_appointment_counter"},
        {
            "$inc": {"last_assigned_number": 1},
            "$set": {"updated_at": datetime.now(timezone.utc)}
        },
        upsert=True,
        return_document=ReturnDocument.AFTER
    )

    appointment_number = counter["last_assigned_number"]

    return f"FUA{appointment_number:04d}"



# BOOK PATIENT FOLLOW-UP APPOINTMENT

def book_follow_up_appointment(patient_id, validated_data):

    current_time = datetime.now(timezone.utc)

    consultation_id = validated_data["consultation_id"]
    doctor_id = validated_data["doctor_id"]
    appointment_date = validated_data["appointment_date"].isoformat()
    time_slot = validated_data["time_slot"]

    # Verify consultation belongs to patient
    consultation = consultations_collection.find_one({
        "consultation_id": consultation_id,
        "patient_id": patient_id,
        "consultation_status": "completed"
    })

    if not consultation:
        raise ValueError(
            "Completed consultation not found for this patient."
        )

    # Verify doctor exists and is active
    doctor = doctors_collection.find_one({
        "doctor_id": doctor_id,
        "is_active": True
    })

    if not doctor:
        raise ValueError(
            "Doctor not found or inactive."
        )

    # Ensure doctor matches the original consultation
    if consultation.get("doctor_id") != doctor_id:
        raise ValueError(
            "Follow-up appointment must be booked with the original doctor."
        )

    # Generate appointment ID
    appointment_id = generate_follow_up_appointment_id()

    # Create appointment document
    appointment_document = {
        "appointment_id": appointment_id,
        "patient_id": patient_id,
        "consultation_id": consultation_id,
        "doctor_id": doctor_id,
        "doctor_name": doctor.get("full_name"),
        "doctor_designation": doctor.get("designation"),
        "appointment_date": appointment_date,
        "time_slot": time_slot,
        "appointment_status": "booked",
        "created_at": current_time,
        "updated_at": current_time
    }

    # Insert appointment
    follow_up_appointments_collection.insert_one(
        appointment_document
    )

    return {
        "appointment_id": appointment_id,
        "patient_id": patient_id,
        "consultation_id": consultation_id,
        "doctor_id": doctor_id,
        "doctor_name": doctor.get("full_name"),
        "doctor_designation": doctor.get("designation"),
        "appointment_date": appointment_date,
        "time_slot": time_slot,
        "appointment_status": "booked",
        "created_at": current_time.isoformat(),
        "updated_at": current_time.isoformat()
    }



# GET PATIENT MEDICINE ORDER TRACKING

def get_patient_medicine_order_tracking(
    patient_id,
    order_number
):

    medicine_order = medicine_orders_collection.find_one(
        {
            "patient_id": patient_id,
            "order_number": order_number
        },
        {
            "_id": 0
        }
    )

    if not medicine_order:
        return None

    tracking_history = []

    for tracking in medicine_order.get("tracking_history", []):

        tracking_history.append({
            "status": tracking.get("status"),
            "message": tracking.get("message"),
            "updated_at": (
                tracking.get("updated_at").isoformat()
                if tracking.get("updated_at")
                else None
            )
        })

    return {
        "order_number": medicine_order.get("order_number"),
        "patient_id": medicine_order.get("patient_id"),
        "prescription_id": medicine_order.get("prescription_id"),
        "doctor_id": medicine_order.get("doctor_id"),
        "medicines": medicine_order.get("medicines", []),
        "total_cost": medicine_order.get("total_cost"),
        "order_status": medicine_order.get("order_status"),
        "tracking_history": tracking_history,
        "created_at": (
            medicine_order.get("created_at").isoformat()
            if medicine_order.get("created_at")
            else None
        ),
        "updated_at": (
            medicine_order.get("updated_at").isoformat()
            if medicine_order.get("updated_at")
            else None
        )
    }


# SUBMIT PATIENT PRESCRIPTION REFILL

def submit_prescription_refill(patient_id, validated_data):

    current_time = datetime.now(timezone.utc)

    prescription_id = validated_data["prescription_id"]
    medicines = validated_data["medicines"]

    # Verify prescription belongs to the patient
    prescription = prescriptions_collection.find_one({
        "prescription_id": prescription_id,
        "patient_id": patient_id
    })

    if not prescription:
        raise ValueError(
            "Prescription not found for this patient."
        )

    # Generate refill request ID
    refill_request_id = "REF" + uuid4().hex[:8].upper()

    # Create refill request document
    refill_document = {
        "refill_request_id": refill_request_id,
        "patient_id": patient_id,
        "prescription_id": prescription_id,
        "medicines": medicines,
        "request_status": "pending",
        "created_at": current_time,
        "updated_at": current_time
    }

    # Insert refill request
    refill_requests_collection.insert_one(
        refill_document
    )

    return {
        "refill_request_id": refill_request_id,
        "patient_id": patient_id,
        "prescription_id": prescription_id,
        "medicines": medicines,
        "request_status": "pending",
        "created_at": current_time.isoformat(),
        "updated_at": current_time.isoformat()
    }



# =========================================================
# 1. MONGODB COLLECTIONS
# =========================================================

patients_collection = db["patients"]

hospitals_collection = db["hospitals"]
health_issues_collection = db["health_issues"]
departments_collection = db["departments"]
doctors_collection = db["doctors"]
doctor_schedules_collection = db["doctor_schedules"]

appointments_collection = db["appointments"]
appointment_slots_collection = db["appointment_slots"]

payments_collection = db["payments"]
reschedules_collection = db["appointment_reschedules"]
cancellations_collection = db["appointment_cancellations"]

family_members_collection = db["family_members"]


# =========================================================
# 2. STATUS CONSTANTS
# =========================================================

APPOINTMENT_PENDING = "PENDING"
APPOINTMENT_CONFIRMED = "CONFIRMED"
APPOINTMENT_RESCHEDULED = "RESCHEDULED"
APPOINTMENT_COMPLETED = "COMPLETED"
APPOINTMENT_CANCELLED = "CANCELLED"
APPOINTMENT_NO_SHOW = "NO_SHOW"

PAYMENT_PENDING = "PENDING"
PAYMENT_SUCCESS = "SUCCESS"
PAYMENT_FAILED = "FAILED"
PAYMENT_REFUNDED = "REFUNDED"
PAYMENT_REFUND_PENDING = "REFUND_PENDING"

PAYMENT_METHOD_UPI = "UPI"
PAYMENT_METHOD_CARD = "CARD"
PAYMENT_METHOD_NET_BANKING = "NET_BANKING"

SLOT_AVAILABLE = "AVAILABLE"
SLOT_RESERVED = "RESERVED"
SLOT_BOOKED = "BOOKED"

CURRENCY = "INR"

FAMILY_RELATIONSHIPS = [
    "SELF",
    "FATHER",
    "MOTHER",
    "SPOUSE",
    "SON",
    "DAUGHTER",
    "BROTHER",
    "SISTER",
    "OTHER"
]


# =========================================================
# 3. COMMON HELPER FUNCTIONS
# =========================================================

def current_time():
    return datetime.now(timezone.utc)


def generate_id(prefix):
    return f"{prefix}-{uuid4().hex[:12].upper()}"


def convert_to_decimal(value):
    try:
        amount = Decimal(str(value)).quantize(
            Decimal("0.01")
        )

        if not amount.is_finite() or amount <= 0:
            raise ValueError(
                "Amount must be greater than zero."
            )

        return Decimal128(amount)

    except (InvalidOperation, ValueError, TypeError):
        raise ValueError("Invalid monetary amount.")


# =========================================================
# 4. DATABASE INDEXES
# =========================================================

def create_appointment_indexes():
    """
    Creates indexes for appointment collections.

    Run this function deliberately during database setup.
    Do not run automatically when importing this file.
    """

    hospitals_collection.create_index(
        [("hospital_id", ASCENDING)],
        unique=True
    )

    health_issues_collection.create_index(
        [("issue_id", ASCENDING)],
        unique=True
    )

    departments_collection.create_index(
        [("department_id", ASCENDING)],
        unique=True
    )

    departments_collection.create_index(
        [("name", ASCENDING)],
        unique=True
    )

    doctors_collection.create_index(
        [("doctor_id", ASCENDING)],
        unique=True
    )

    doctors_collection.create_index(
        [("department_id", ASCENDING)]
    )

    doctor_schedules_collection.create_index(
        [
            ("doctor_id", ASCENDING),
            ("weekday", ASCENDING),
            ("start_time", ASCENDING)
        ],
        unique=True
    )

    appointments_collection.create_index(
        [("appointment_id", ASCENDING)],
        unique=True
    )

    appointments_collection.create_index(
        [
            ("patient_id", ASCENDING),
            ("appointment_date", DESCENDING)
        ]
    )

    appointments_collection.create_index(
        [
            ("booked_by_patient_id", ASCENDING),
            ("appointment_date", DESCENDING)
        ]
    )

    appointments_collection.create_index(
        [
            ("doctor_id", ASCENDING),
            ("appointment_date", ASCENDING)
        ]
    )

    appointments_collection.create_index(
        [("status", ASCENDING)]
    )

    appointment_slots_collection.create_index(
        [
            ("doctor_id", ASCENDING),
            ("appointment_date", ASCENDING),
            ("start_time", ASCENDING)
        ],
        unique=True
    )

    appointment_slots_collection.create_index(
        [("slot_id", ASCENDING)],
        unique=True
    )

    payments_collection.create_index(
        [("payment_id", ASCENDING)],
        unique=True
    )

    payments_collection.create_index(
        [("appointment_id", ASCENDING)]
    )

    payments_collection.create_index(
        [("booked_by_patient_id", ASCENDING)]
    )

    payments_collection.create_index(
        [("gateway_order_id", ASCENDING)],
        sparse=True
    )

    payments_collection.create_index(
        [("gateway_payment_id", ASCENDING)],
        sparse=True
    )

    reschedules_collection.create_index(
        [("reschedule_id", ASCENDING)],
        unique=True
    )

    reschedules_collection.create_index(
        [("appointment_id", ASCENDING)]
    )

    cancellations_collection.create_index(
        [("cancellation_id", ASCENDING)],
        unique=True
    )

    cancellations_collection.create_index(
        [("appointment_id", ASCENDING)]
    )

    family_members_collection.create_index(
        [("family_member_id", ASCENDING)],
        unique=True
    )

    family_members_collection.create_index(
        [("owner_patient_id", ASCENDING)]
    )

    print("Appointment database indexes created successfully.")


# =========================================================
# 5. HOSPITAL DOCUMENT
# =========================================================

def create_hospital_document(data):
    now = current_time()

    return {
        "hospital_id": generate_id("HOSP"),
        "name": data["name"].strip(),
        "address": data.get("address", "").strip(),
        "phone": data.get("phone", "").strip(),
        "email": data.get("email", "").strip().lower(),
        "is_active": True,
        "created_at": now,
        "updated_at": now
    }


# =========================================================
# 6. HEALTH ISSUE DOCUMENT
# =========================================================

def create_health_issue_document(data):
    return {
        "issue_id": generate_id("ISSUE"),
        "name": data["name"].strip(),
        "description": data.get("description", "").strip(),
        "is_active": True,
        "created_at": current_time()
    }


# =========================================================
# 7. DEPARTMENT DOCUMENT
# =========================================================

def create_department_document(data):
    now = current_time()

    return {
        "department_id": generate_id("DEPT"),
        "name": data["name"].strip(),
        "description": data.get("description", "").strip(),
        "is_active": True,
        "created_at": now,
        "updated_at": now
    }


# =========================================================
# 8. DOCTOR DOCUMENT
# =========================================================

def create_doctor_document(data):
    now = current_time()

    return {
        "doctor_id": generate_id("DOC"),
        "full_name": data["full_name"].strip(),
        "department_id": data["department_id"],
        "qualification": data.get("qualification", "").strip(),
        "specialization": data.get("specialization", "").strip(),
        "experience_years": data.get("experience_years", 0),
        "consultation_fee": convert_to_decimal(
            data["consultation_fee"]
        ),
        "profile_image": data.get("profile_image"),
        "is_active": True,
        "created_at": now,
        "updated_at": now
    }


# =========================================================
# 9. DOCTOR SCHEDULE DOCUMENT
# =========================================================

def create_doctor_schedule_document(data):
    now = current_time()

    return {
        "schedule_id": generate_id("SCHED"),
        "doctor_id": data["doctor_id"],
        "weekday": data["weekday"],
        "start_time": data["start_time"],
        "end_time": data["end_time"],
        "slot_duration_minutes": data.get(
            "slot_duration_minutes", 30
        ),
        "is_active": True,
        "created_at": now,
        "updated_at": now
    }


# =========================================================
# 10. FAMILY MEMBER DOCUMENT
# =========================================================

def create_family_member_document(data):
    now = current_time()

    return {
        "family_member_id": generate_id("FAM"),
        "owner_patient_id": data["owner_patient_id"],
        "full_name": data["full_name"].strip(),
        "date_of_birth": data["date_of_birth"],
        "gender": data["gender"],
        "mobile_number": data["mobile_number"],
        "relationship": data["relationship"],
        "is_active": True,
        "created_at": now,
        "updated_at": now
    }


# =========================================================
# 11. APPOINTMENT SLOT DOCUMENT
# =========================================================

def create_appointment_slot_document(data):
    now = current_time()

    return {
        "slot_id": generate_id("SLOT"),
        "doctor_id": data["doctor_id"],
        "appointment_date": data["appointment_date"],
        "start_time": data["start_time"],
        "end_time": data["end_time"],
        "status": SLOT_AVAILABLE,
        "appointment_id": None,
        "reserved_until": None,
        "created_at": now,
        "updated_at": now
    }


# =========================================================
# 12. ATOMIC SLOT RESERVATION
# =========================================================

def reserve_appointment_slot(
    doctor_id,
    appointment_date,
    start_time,
    hold_minutes=10
):
    """
    Temporarily reserves an available slot.

    Expired reservations can be reserved again.
    Returns the reserved slot document or None.
    """

    if not isinstance(hold_minutes, int) or hold_minutes <= 0:
        raise ValueError("Invalid reservation duration.")

    now = current_time()

    reserved_until = now + timedelta(
        minutes=hold_minutes
    )

    slot = appointment_slots_collection.find_one_and_update(
        {
            "doctor_id": doctor_id,
            "appointment_date": appointment_date,
            "start_time": start_time,
            "$or": [
                {"status": SLOT_AVAILABLE},
                {
                    "status": SLOT_RESERVED,
                    "reserved_until": {"$lte": now}
                }
            ]
        },
        {
            "$set": {
                "status": SLOT_RESERVED,
                "reserved_until": reserved_until,
                "updated_at": now
            }
        },
        return_document=ReturnDocument.AFTER
    )

    return slot


# =========================================================
# 13. RELEASE RESERVED SLOT
# =========================================================

def release_appointment_slot(slot_id):
    result = appointment_slots_collection.update_one(
        {
            "slot_id": slot_id,
            "status": {
                "$in": [
                    SLOT_RESERVED,
                    SLOT_BOOKED
                ]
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

    return result.modified_count == 1


# =========================================================
# 14. APPOINTMENT DOCUMENT
# =========================================================

def create_appointment_document(data):
    now = current_time()

    return {
        "appointment_id": data["appointment_id"],
        "booked_by_patient_id": data["booked_by_patient_id"],
        "patient_id": data.get("patient_id"),
        "family_member_id": data.get("family_member_id"),

        "patient_name": data["patient_name"],
        "patient_mobile": data["patient_mobile"],
        "patient_date_of_birth": data["patient_date_of_birth"],
        "patient_gender": data["patient_gender"],
        "relationship": data["relationship"],

        "hospital_id": data["hospital_id"],
        "doctor_id": data["doctor_id"],
        "department_id": data["department_id"],
        "health_issue_id": data["health_issue_id"],
        "slot_id": data["slot_id"],

        "appointment_date": data["appointment_date"],
        "start_time": data["start_time"],
        "end_time": data["end_time"],

        "consultation_fee": convert_to_decimal(
            data["consultation_fee"]
        ),

        "currency": CURRENCY,
        "status": APPOINTMENT_PENDING,
        "payment_status": PAYMENT_PENDING,

        "patient_notes": data.get("patient_notes", "").strip(),

        "created_at": now,
        "updated_at": now
    }


# =========================================================
# 15. PAYMENT DOCUMENT
# =========================================================

def create_payment_document(data):
    now = current_time()

    return {
        "payment_id": generate_id("PAY"),
        "appointment_id": data["appointment_id"],
        "booked_by_patient_id": data["booked_by_patient_id"],

        "amount": convert_to_decimal(data["amount"]),
        "currency": CURRENCY,

        "payment_method": data["payment_method"],
        "status": PAYMENT_PENDING,

        "gateway_order_id": None,
        "gateway_payment_id": None,
        "gateway_signature": None,

        "payu_txnid": None,

        "paid_at": None,
        "created_at": now,
        "updated_at": now
    }


# =========================================================
# 16. RESCHEDULE HISTORY DOCUMENT
# =========================================================

def create_reschedule_document(data):
    return {
        "reschedule_id": generate_id("RESCH"),
        "appointment_id": data["appointment_id"],

        # Booking owner
        "booked_by_patient_id": data["booked_by_patient_id"],

        # Actual patient receiving treatment
        "patient_id": data.get("patient_id"),

        # Family reference (None for SELF bookings)
        "family_member_id": data.get("family_member_id"),

        "old_date": data["old_date"],
        "old_start_time": data["old_start_time"],

        "new_date": data["new_date"],
        "new_start_time": data["new_start_time"],

        "reason": data.get("reason", "").strip(),
        "created_at": current_time()
    }


# =========================================================
# 17. CANCELLATION HISTORY DOCUMENT
# =========================================================

def create_cancellation_document(data):
    refund_amount = data.get("refund_amount", 0)

    if isinstance(refund_amount, Decimal128):
        refund_decimal = refund_amount.to_decimal()
    else:
        refund_decimal = Decimal(str(refund_amount))

    if not refund_decimal.is_finite() or refund_decimal < 0:
        raise ValueError("Invalid refund amount.")

    refund_status = (
        PAYMENT_REFUND_PENDING
        if refund_decimal > 0
        else "NO_REFUND_REQUIRED"
    )

    return {
        "cancellation_id": generate_id("CANCEL"),
        "appointment_id": data["appointment_id"],
        "patient_id": data["patient_id"],
        "reason": data["reason"].strip(),
        "refund_status": refund_status,
        "refund_amount": Decimal128(refund_decimal),
        "created_at": current_time()
    }


# =========================================================
# 18. MARK PAYMENT AS FAILED
# =========================================================

def mark_payment_failed(payment_id):
    result = payments_collection.update_one(
        {
            "payment_id": payment_id,
            "status": PAYMENT_PENDING
        },
        {
            "$set": {
                "status": PAYMENT_FAILED,
                "updated_at": current_time()
            }
        }
    )

    return result.modified_count == 1


# =========================================================
# 19. CONFIRM APPOINTMENT AFTER VERIFIED PAYMENT
# =========================================================

def confirm_appointment_after_payment(
    appointment_id,
    payment_id,
    gateway_payment_id
):
    """
    Call only after the backend has independently verified
    payment with the payment gateway.

    Supports PENDING and RESCHEDULED appointments.
    Preserves RESCHEDULED status after payment confirmation.

    This is not a multi-document MongoDB transaction.
    """

    now = current_time()

    # -----------------------------------------------------
    # 1. FIND PAYMENT
    # -----------------------------------------------------

    payment = payments_collection.find_one({
        "payment_id": payment_id,
        "appointment_id": appointment_id
    })

    if not payment:
        raise ValueError("Payment record not found.")

    if payment.get("status") not in (
        PAYMENT_PENDING,
        PAYMENT_SUCCESS
    ):
        raise ValueError("Payment cannot be confirmed.")

    # -----------------------------------------------------
    # 2. FIND APPOINTMENT
    # -----------------------------------------------------

    appointment = appointments_collection.find_one({
        "appointment_id": appointment_id
    })

    if not appointment:
        raise ValueError("Appointment record not found.")

    if appointment.get("payment_status") not in (
        PAYMENT_PENDING,
        PAYMENT_SUCCESS
    ):
        raise ValueError(
            "Appointment payment status cannot be confirmed."
        )

    if appointment.get("status") not in (
        APPOINTMENT_PENDING,
        APPOINTMENT_CONFIRMED,
        APPOINTMENT_RESCHEDULED
    ):
        raise ValueError(
            "Appointment cannot be confirmed from its current status."
        )

    slot_id = appointment.get("slot_id")

    if not slot_id:
        raise ValueError("Appointment slot ID is missing.")

    # -----------------------------------------------------
    # 3. CHECK APPOINTMENT SLOT BEFORE UPDATING PAYMENT
    # -----------------------------------------------------

    slot = appointment_slots_collection.find_one({
        "slot_id": slot_id
    })

    if not slot:
        raise ValueError("Appointment slot was not found.")

    slot_already_booked = (
        slot.get("status") == SLOT_BOOKED
        and slot.get("appointment_id") == appointment_id
    )

    if not slot_already_booked:
        if (
            slot.get("status") != SLOT_RESERVED
            or slot.get("appointment_id") != appointment_id
            or not slot.get("reserved_until")
            or slot.get("reserved_until") <= now
        ):
            raise ValueError(
                "Appointment slot reservation expired or is invalid. "
                "Payment requires reconciliation."
            )

    # -----------------------------------------------------
    # 4. CONFIRM SLOT
    # -----------------------------------------------------

    if not slot_already_booked:
        result = appointment_slots_collection.update_one(
            {
                "slot_id": slot_id,
                "status": SLOT_RESERVED,
                "appointment_id": appointment_id,
                "reserved_until": {"$gt": now}
            },
            {
                "$set": {
                    "status": SLOT_BOOKED,
                    "appointment_id": appointment_id,
                    "reserved_until": None,
                    "updated_at": now
                }
            }
        )

        if result.modified_count != 1:
            raise ValueError(
                "Appointment slot confirmation failed. "
                "Payment requires reconciliation."
            )

    # -----------------------------------------------------
    # 5. MARK PAYMENT SUCCESSFUL
    # -----------------------------------------------------

    if payment.get("status") == PAYMENT_PENDING:
        result = payments_collection.update_one(
            {
                "payment_id": payment_id,
                "appointment_id": appointment_id,
                "status": PAYMENT_PENDING
            },
            {
                "$set": {
                    "status": PAYMENT_SUCCESS,
                    "gateway_payment_id": gateway_payment_id,
                    "paid_at": now,
                    "updated_at": now
                }
            }
        )

        if result.modified_count != 1:
            payment = payments_collection.find_one({
                "payment_id": payment_id,
                "appointment_id": appointment_id
            })

            if (
                not payment
                or payment.get("status") != PAYMENT_SUCCESS
            ):
                raise ValueError(
                    "Payment confirmation could not be completed."
                )

    # -----------------------------------------------------
    # 6. UPDATE APPOINTMENT PAYMENT STATUS
    # -----------------------------------------------------

    appointments_collection.update_one(
        {
            "appointment_id": appointment_id,
            "status": {
                "$in": [
                    APPOINTMENT_PENDING,
                    APPOINTMENT_CONFIRMED,
                    APPOINTMENT_RESCHEDULED
                ]
            },
            "payment_status": PAYMENT_PENDING
        },
        {
            "$set": {
                "payment_status": PAYMENT_SUCCESS,
                "updated_at": now
            }
        }
    )

    appointment = appointments_collection.find_one({
        "appointment_id": appointment_id
    })

    if (
        not appointment
        or appointment.get("payment_status") != PAYMENT_SUCCESS
    ):
        raise ValueError(
            "Payment succeeded, but appointment confirmation "
            "requires reconciliation."
        )

    # Preserve RESCHEDULED status.
    # Only change PENDING to CONFIRMED.
    if appointment.get("status") == APPOINTMENT_PENDING:
        appointments_collection.update_one(
            {
                "appointment_id": appointment_id,
                "status": APPOINTMENT_PENDING,
                "payment_status": PAYMENT_SUCCESS
            },
            {
                "$set": {
                    "status": APPOINTMENT_CONFIRMED,
                    "updated_at": now
                }
            }
        )

    return True
