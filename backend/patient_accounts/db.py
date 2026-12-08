from pymongo import MongoClient
from pymongo.errors import ConnectionFailure

# MongoDB connection URL
MONGO_URI = "mongodb://localhost:27017/"

# Create MongoDB client
client = MongoClient(
    MONGO_URI,
    serverSelectionTimeoutMS=5000,
    tz_aware=True
)

# Select database
db = client["patient_auth_db"]

# Collections
patients_collection = db["patients"]
otp_collection = db["otps"]
nurses_collection = db["nurses"]
patient_counters_collection = db["patient_counters"]
queue_counters_collection = db["queue_counters"]
queues_collection = db["queues"]
queue_events_collection = db["queue_events"]
doctors_collection = db["doctors"]
hospitals_collection = db["hospitals"]
health_issues_collection = db["health_issues"]
departments_collection = db["departments"]
doctor_schedules_collection = db["doctor_schedules"]
appointments_collection = db["appointments"]
appointment_slots_collection = db["appointment_slots"]
payments_collection = db["payments"]
reschedules_collection = db["appointment_reschedules"]
cancellations_collection = db["appointment_cancellations"]
family_members_collection = db["family_members"]
consultations_collection = db["consultations"]
prescriptions_collection = db["prescriptions"]
hospital_settings_collection = db["hospital_settings"]
follow_up_appointments_collection = db["follow_up_appointments"]
follow_up_counters_collection = db["follow_up_counters"]
medicine_orders_collection = db["medicine_orders"]
refill_requests_collection = db["refill_requests"]
laboratory_reports_collection = db["laboratory_reports"]
allergies_collection = db["allergies"]
chronic_conditions_collection = db["chronic_conditions"]
appointment_reviews_collection = db["appointment_reviews"]

# Test MongoDB connection
def test_mongodb_connection():
    try:
        client.admin.command("ping")
        return True
    except ConnectionFailure:
        return False