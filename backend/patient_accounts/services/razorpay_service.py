
import razorpay

from django.conf import settings


def get_razorpay_client():
    key_id = settings.RAZORPAY_KEY_ID
    key_secret = settings.RAZORPAY_KEY_SECRET

    if not key_id or not key_secret:
        raise ValueError(
            "Razorpay credentials are not configured"
        )

    return razorpay.Client(
        auth=(key_id, key_secret)
    )


def create_razorpay_order(amount, receipt_id):
    """
    Create a Razorpay order.

    Amount should be in paise.
    Example: Rs. 500 = 50000 paise.
    """

    if int(amount) <= 0:
        raise ValueError("Payment amount must be greater than zero")

    client = get_razorpay_client()

    order_data = {
        "amount": int(amount),
        "currency": settings.RAZORPAY_CURRENCY,
        "receipt": str(receipt_id),
    }

    order = client.order.create(data=order_data)

    return order


def verify_razorpay_payment(
    order_id,
    payment_id,
    signature
):
    """
    Verify Razorpay payment signature.
    """

    client = get_razorpay_client()

    client.utility.verify_payment_signature({
        "razorpay_order_id": order_id,
        "razorpay_payment_id": payment_id,
        "razorpay_signature": signature
    })

    return True
