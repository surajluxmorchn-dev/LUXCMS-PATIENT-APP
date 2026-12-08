
import hashlib
import hmac
import requests

from django.conf import settings


def generate_payu_payment_hash(
    txnid,
    amount,
    productinfo,
    firstname,
    email,
    udf1="",
    udf2="",
    udf3="",
    udf4="",
    udf5=""
):
    """Generate PayU Hosted Checkout SHA-512 request hash."""

    merchant_key = settings.PAYU_MERCHANT_KEY
    merchant_salt = settings.PAYU_MERCHANT_SALT

    if not merchant_key or not merchant_salt:
        raise ValueError("PayU credentials are not configured.")

    hash_string = "|".join([
        merchant_key,
        str(txnid),
        str(amount),
        str(productinfo),
        str(firstname),
        str(email),
        str(udf1),
        str(udf2),
        str(udf3),
        str(udf4),
        str(udf5),
        "", "", "", "", "", "",
        merchant_salt
    ])

    return hashlib.sha512(hash_string.encode("utf-8")).hexdigest()


def verify_payu_response_hash(response_data):
    """Verify the reverse hash received from PayU."""

    merchant_salt = settings.PAYU_MERCHANT_SALT
    merchant_key = settings.PAYU_MERCHANT_KEY

    if not merchant_salt or not merchant_key:
        raise ValueError("PayU credentials are not configured.")

    response_hash = response_data.get("hash", "")
    response_key = response_data.get("key", "")

    if not response_hash or response_key != merchant_key:
        return False

    hash_parts = [
        merchant_salt,
        str(response_data.get("status", "")),
        "", "", "", "", "",
        str(response_data.get("udf5", "")),
        str(response_data.get("udf4", "")),
        str(response_data.get("udf3", "")),
        str(response_data.get("udf2", "")),
        str(response_data.get("udf1", "")),
        str(response_data.get("email", "")),
        str(response_data.get("firstname", "")),
        str(response_data.get("productinfo", "")),
        str(response_data.get("amount", "")),
        str(response_data.get("txnid", "")),
        response_key,
    ]

    additional_charges = (
        response_data.get("additional_charges")
        or response_data.get("additionalCharges")
    )

    if additional_charges not in (None, ""):
        hash_parts.insert(0, str(additional_charges))

    calculated_hash = hashlib.sha512(
        "|".join(hash_parts).encode("utf-8")
    ).hexdigest()

    return hmac.compare_digest(
        calculated_hash.lower(),
        str(response_hash).lower()
    )


def generate_payu_verify_hash(txnid):
    """Generate hash for PayU Verify Payment API."""

    merchant_key = settings.PAYU_MERCHANT_KEY
    merchant_salt = settings.PAYU_MERCHANT_SALT

    if not merchant_key or not merchant_salt:
        raise ValueError("PayU credentials are not configured.")

    hash_string = "|".join([
        merchant_key,
        "verify_payment",
        str(txnid),
        merchant_salt
    ])

    return hashlib.sha512(hash_string.encode("utf-8")).hexdigest()


def verify_payment_with_payu(txnid):
    """
    Verify a transaction directly with PayU.

    Returns the matching transaction details from PayU.
    """

    merchant_key = settings.PAYU_MERCHANT_KEY

    if not merchant_key:
        raise ValueError("PayU merchant key is not configured.")

    base_url = settings.PAYU_BASE_URL.rstrip("/")
    verify_url = f"{base_url}/merchant/postservice.php?form=2"

    payload = {
        "key": merchant_key,
        "command": "verify_payment",
        "var1": str(txnid),
        "hash": generate_payu_verify_hash(txnid),
    }

    try:
        response = requests.post(
            verify_url,
            data=payload,
            headers={
                "Content-Type": "application/x-www-form-urlencoded"
            },
            timeout=20
        )
        response.raise_for_status()
        result = response.json()

    except requests.RequestException as error:
        raise RuntimeError(
            "Unable to contact PayU Verify Payment API."
        ) from error

    except ValueError as error:
        raise RuntimeError(
            "PayU returned an invalid verification response."
        ) from error

    transaction_details = result.get("transaction_details", {})

    transaction = transaction_details.get(str(txnid))

    if not isinstance(transaction, dict):
        raise RuntimeError(
            "Transaction details were not found in PayU response."
        )

    return transaction
