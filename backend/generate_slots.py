
import os
import django
from datetime import date, timedelta

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from patient_accounts.models.models import (
    doctor_schedules_collection,
    appointment_slots_collection,
    create_appointment_slot_document
)

start_date = date(2026, 11, 18)
end_date = date(2026, 11, 24)

created = 0
skipped = 0
current_date = start_date

while current_date <= end_date:
    weekday = current_date.strftime("%A").upper()
    date_string = current_date.isoformat()

    schedules = doctor_schedules_collection.find({
        "weekday": weekday,
        "is_active": True
    })

    for schedule in schedules:
        start_hour, start_minute = map(int, schedule["start_time"].split(":"))
        end_hour, end_minute = map(int, schedule["end_time"].split(":"))

        start_minutes = start_hour * 60 + start_minute
        end_minutes = end_hour * 60 + end_minute
        duration = schedule["slot_duration_minutes"]

        slot_start = start_minutes

        while slot_start + duration <= end_minutes:
            slot_end = slot_start + duration

            start_time = f"{slot_start // 60:02d}:{slot_start % 60:02d}"
            end_time = f"{slot_end // 60:02d}:{slot_end % 60:02d}"

            exists = appointment_slots_collection.find_one({
                "doctor_id": schedule["doctor_id"],
                "appointment_date": date_string,
                "start_time": start_time
            })

            if exists:
                skipped += 1
            else:
                slot = create_appointment_slot_document({
                    "doctor_id": schedule["doctor_id"],
                    "appointment_date": date_string,
                    "start_time": start_time,
                    "end_time": end_time
                })
                appointment_slots_collection.insert_one(slot)
                created += 1

            slot_start += duration

    current_date += timedelta(days=1)

print("Slots created:", created)
print("Existing slots skipped:", skipped)
print("Total slots:", appointment_slots_collection.count_documents({}))
