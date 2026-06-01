import uuid
import razorpay
import hmac
import hashlib
from backend.config import settings

# Initialize Razorpay Client
razorpay_client = None
razorpay_enabled = False

if not settings.USE_MOCK_PAYMENT:
    if settings.RAZORPAY_KEY_ID and settings.RAZORPAY_KEY_SECRET:
        try:
            razorpay_client = razorpay.Client(
                auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET)
            )
            razorpay_enabled = True
            print("Razorpay client successfully initialized.")
        except Exception as e:
            print(f"Error initializing Razorpay Client: {e}. Falling back to Mock Payment Mode.")
            settings.USE_MOCK_PAYMENT = True
    else:
        print("Razorpay API credentials not set. Falling back to Mock Payment Mode.")
        settings.USE_MOCK_PAYMENT = True
else:
    print("Running in Dev Mock Payment Mode based on settings.")

def create_order(amount_in_rupees: float, receipt_id: str) -> dict:
    """
    Creates a Razorpay or Mock order and returns order_id and amount_in_paise.
    """
    amount_in_paise = int(amount_in_rupees * 100)
    
    if settings.USE_MOCK_PAYMENT or not razorpay_enabled:
        return {
            "order_id": f"order_mock_{uuid.uuid4().hex[:12]}",
            "amount": amount_in_paise
        }
        
    try:
        # Create Razorpay Order
        razorpay_order = razorpay_client.order.create({
            "amount": amount_in_paise,
            "currency": "INR",
            "receipt": receipt_id,
            "payment_capture": 1 # Auto capture payment
        })
        return {
            "order_id": razorpay_order.get("id"),
            "amount": amount_in_paise
        }
    except Exception as e:
        print(f"Razorpay Order creation error: {e}. Falling back to mock order.")
        return {
            "order_id": f"order_mock_{uuid.uuid4().hex[:12]}",
            "amount": amount_in_paise
        }

def verify_signature(order_id: str, payment_id: str, signature: str) -> bool:
    """
    Verifies Razorpay or Mock payment signature.
    """
    if order_id.startswith("order_mock_") and signature.startswith("sig_mock_"):
        return True
        
    if settings.USE_MOCK_PAYMENT or not razorpay_enabled:
        # We enforce mock in Dev Mode
        return False
        
    try:
        # Verify using SDK
        params_dict = {
            "razorpay_order_id": order_id,
            "razorpay_payment_id": payment_id,
            "razorpay_signature": signature
        }
        razorpay_client.utility.verify_payment_signature(params_dict)
        return True
    except Exception as e:
        print(f"Razorpay Signature verification failed: {e}")
        return False
