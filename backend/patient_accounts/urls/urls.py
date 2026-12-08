from django.urls import path

from patient_accounts.views.views import (
    CompletePatientPrescriptionView,
    DownloadPatientPrescriptionPDFView,
    ForgotPasswordView,
    PatientFollowUpAppointmentView,
    PatientLoginView,
    PatientPrescriptionsView,
    PatientRegistrationView,
    VerifyOTPView,
    ResetPasswordView,
    PatientProfileView,
    PatientProfileUpdateView,
    ResendOTPView,
    QueueTokenGenerationView,
    PatientQueueStatusView,
    PatientQueueCancellationView,
    PatientQueueHistoryView,
    PatientClinicalDetailsView,
    PatientMedicineOrderTrackingView,
    PatientPrescriptionRefillView,
    HospitalListView,
    PatientDoctorProfileView,
    PatientMedicalRecordsView,
    PatientLaboratoryReportsView,
    PatientMedicalHistoryView,
    MedicineOrderListCreateView,
    FamilyMemberListCreateView,
    DepartmentListView,
    HealthIssueListView,
    DoctorListView,
    AvailableSlotsView,
    AppointmentBookingView,
    PatientAppointmentsView,
    AppointmentRescheduleView,
    AppointmentCancellationView,
    AppointmentPaymentView,
    PayUSuccessView,
    PayUFailureView,
    AppointmentReviewView,
)

from patient_accounts.payment_view import (
    create_payment_order,
    verify_payment
)



urlpatterns = [
    path("register/",PatientRegistrationView.as_view(),name="patient-registration"),

    path("login/", PatientLoginView.as_view(),name="patient-login"),

    path("forgot-password/",ForgotPasswordView.as_view(),name="forgot-password"),

     path( "verify-otp/",VerifyOTPView.as_view(), name="verify-otp"),

     path("reset-password/",ResetPasswordView.as_view(),name="reset-password"),

     path("profile/",PatientProfileView.as_view(),name="patient-profile"),

     path("profile/update/",PatientProfileUpdateView.as_view(),name="patient-profile-update"),

    path("resend-otp/",ResendOTPView.as_view(),name="resend-otp"),

    path("queue/generate/",QueueTokenGenerationView.as_view(),name="queue-token-generation"),

    path("queue/status/",PatientQueueStatusView.as_view(),name="patient-queue-status"),

    path("queue/cancel/",PatientQueueCancellationView.as_view(),name="patient-queue-cancellation"),

    path("queue/history/",PatientQueueHistoryView.as_view(),name="patient-queue-history"),

    path("clinical-details/",PatientClinicalDetailsView.as_view(),name="patient-clinical-details"),

    path("prescriptions/",PatientPrescriptionsView.as_view(),name="patient-prescriptions"),

    path("prescriptions/refill/",PatientPrescriptionRefillView.as_view(),name="patient-prescription-refill"),

    path("prescriptions/<str:prescription_id>/download/",DownloadPatientPrescriptionPDFView.as_view(),name="download-patient-prescription-pdf"),

    path("prescriptions/<str:prescription_id>/",CompletePatientPrescriptionView.as_view(),name="complete-patient-prescription"),
    
    path("follow-up-appointments/book/",PatientFollowUpAppointmentView.as_view(),name="patient-follow-up-appointment-book"),

    path("medicine-orders/",MedicineOrderListCreateView.as_view(),name="patient-medicine-orders"),

    path("medicine-orders/<str:order_number>/tracking/",PatientMedicineOrderTrackingView.as_view(),name="patient-medicine-order-tracking"),

    path("hospitals/",HospitalListView.as_view(),name="patient-hospitals"),

    path("doctor-profile/",PatientDoctorProfileView.as_view(),name="patient-doctor-profile"),

    path("medical-records/",PatientMedicalRecordsView.as_view(),name="patient-medical-records"),

    path("laboratory-reports/",PatientLaboratoryReportsView.as_view(),name="patient-laboratory-reports"),

    path("medical-history/",PatientMedicalHistoryView.as_view(),name="patient-medical-history"),


    path("reviews/", AppointmentReviewView.as_view(), name="appointment-review"),
    path("family-members/", FamilyMemberListCreateView.as_view(), name="family-members"),
    path("departments/", DepartmentListView.as_view(), name="department-list"),
    path("health-issues/", HealthIssueListView.as_view(), name="health-issue-list"),
    path("doctors/", DoctorListView.as_view(), name="doctor-list"),
    path("available-slots/", AvailableSlotsView.as_view(), name="available-slots"),
    path("book/", AppointmentBookingView.as_view(), name="appointment-book"),
    path("my-appointments/", PatientAppointmentsView.as_view(), name="patient-appointments"),
    path("reschedule/", AppointmentRescheduleView.as_view(), name="appointment-reschedule"),
    path("cancel/", AppointmentCancellationView.as_view(), name="appointment-cancel"),
    path("payment/", AppointmentPaymentView.as_view(), name="appointment-payment"),
    path("payu/success/", PayUSuccessView.as_view(), name="payu-success"),
    path("payu/failure/", PayUFailureView.as_view(), name="payu-failure"),

    path("payments/create-order/",create_payment_order,name="create-payment-order"),

    path("payments/verify/",verify_payment,name="verify-payment"),

]
