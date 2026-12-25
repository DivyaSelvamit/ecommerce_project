# ==========================================
# IMPORTS
# ==========================================

from django.contrib.auth import (
    get_user_model,
    authenticate,
    login,
    logout,
)

from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.tokens import default_token_generator

from django.core.exceptions import ValidationError
from django.db import IntegrityError

from django.views.decorators.csrf import (
    csrf_protect,
    ensure_csrf_cookie,
    csrf_exempt,
)

from django.utils.decorators import method_decorator

from django.http import JsonResponse

from django.utils.http import (
    urlsafe_base64_encode,
    urlsafe_base64_decode,
)

from django.utils.encoding import force_bytes

from django.core.mail import send_mail
from django.conf import settings

from rest_framework import viewsets, status

from rest_framework.permissions import (
    AllowAny,
    IsAuthenticated,
)

from rest_framework.generics import CreateAPIView
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import (Category, Product, Feedback, Order, OrderItem,)
from django.db import transaction
from django.db.models import F
from decimal import Decimal

from .serializers import (
    CategorySerializer,
    ProductSerializer,
    FeedbackSerializer,
    OrderSerializer,
    )

from .pagination import ProductPagination

import stripe


User = get_user_model()


# ==========================================
# CATEGORY
# ==========================================

class CategoryViewSet(viewsets.ReadOnlyModelViewSet):

    queryset = Category.objects.all()

    serializer_class = CategorySerializer

    permission_classes = [AllowAny]


# ==========================================
# FEEDBACK
# ==========================================

class FeedbackView(CreateAPIView):

    queryset = Feedback.objects.all()

    serializer_class = FeedbackSerializer

    permission_classes = [AllowAny]


# ==========================================
# PRODUCTS
# ==========================================

class ProductViewSet(viewsets.ReadOnlyModelViewSet):

    queryset = Product.objects.select_related(
        "category"
    ).all()

    serializer_class = ProductSerializer

    pagination_class = ProductPagination

    permission_classes = [AllowAny]

    def get_queryset(self):

        queryset = Product.objects.select_related(
            "category"
        ).all().order_by("id")

        category = self.request.query_params.get(
            "category"
        )

        search = self.request.query_params.get(
            "search"
        )

        if category and category.lower() != "all":

            queryset = queryset.filter(
                category__name__iexact=category
            )

        if search:

            queryset = queryset.filter(
                name__icontains=search
            )

        return queryset


# ==========================================
# VERIFY STRIPE PAYMENT
# ==========================================

class VerifyPaymentView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):

        session_id = request.query_params.get(
            "session_id"
        )

        if not session_id:

            return Response(
                {"error": "Session ID required"},
                status=400
            )

        stripe.api_key = settings.STRIPE_SECRET_KEY

        try:

            session = stripe.checkout.Session.retrieve(
            session_id
            )

            return Response({
                "payment_status": session.payment_status
            })

        except stripe.error.StripeError:

            return Response(
                {"error": "Unable to verify payment"},
                status=502
            )


# ==========================================
# STRIPE CHECKOUT
# ==========================================

class CheckoutView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        customer = request.data.get("customer", {})
        items = request.data.get("items", [])

        if not customer.get("email") or not items:
            return Response(
                {"error": "Customer and cart details required"},
                status=400
            )

        if not settings.STRIPE_SECRET_KEY:
            return Response(
                {"error": "Payment gateway is not configured"},
                status=503
            )

        stripe.api_key = settings.STRIPE_SECRET_KEY

        line_items = []
        order_items = []
        total_amount = Decimal("0.00")

        try:
            for item in items:

                product = Product.objects.get(
                    id=item["product_id"]
                )

                quantity = int(item["quantity"])

                if quantity < 1 or quantity > product.stock:
                    return Response(
                        {
                            "error": (
                                f"Only {product.stock} units "
                                f"of {product.name} available"
                            )
                        },
                        status=400
                    )

                total_amount += product.price * quantity

                order_items.append({
                    "product": product,
                    "quantity": quantity,
                    "price": product.price
                })

                line_items.append({
                    "price_data": {
                        "currency": "usd",
                        "product_data": {
                            "name": product.name
                        },
                        "unit_amount": int(
                            product.price * 100
                        )
                    },
                    "quantity": quantity
                })

            # Save the pending order
            order = Order.objects.create(
                customer=request.user,
                email=customer["email"],
                total_amount=total_amount,
                payment_status="pending"
            )

            # Save purchased products
            for item in order_items:
                OrderItem.objects.create(
                    order=order,
                    product=item["product"],
                    quantity=item["quantity"],
                    price=item["price"]
                )

            # Create Stripe Checkout Session
            session = stripe.checkout.Session.create(
                mode="payment",
                line_items=line_items,
                customer_email=customer["email"],
                billing_address_collection="required",
                client_reference_id=str(order.id),
                success_url=(
                    "http://localhost:5173/"
                    "payment-success?"
                    "session_id={CHECKOUT_SESSION_ID}"
                ),
                cancel_url="http://localhost:5173/",
            )

            # Save Stripe session ID
            order.stripe_session_id = session.id
            order.save(
                update_fields=["stripe_session_id"]
            )

            return Response({
                "url": session.url
            })

        except (
            Product.DoesNotExist,
            KeyError,
            ValueError,
            TypeError
        ):
            return Response(
                {"error": "Invalid product or cart details"},
                status=400
            )

        except stripe.error.StripeError:
            return Response(
                {"error": "Payment service error"},
                status=502
            )


# ==========================================
# CUSTOMER REGISTRATION
# ==========================================

@method_decorator(csrf_protect, name="dispatch")
class RegisterView(APIView):

    permission_classes = [AllowAny]

    authentication_classes = []

    def post(self, request):

        email = str(
            request.data.get("email", "")
        ).strip().lower()

        password = request.data.get(
            "password", ""
        )

        if not email or not password:

            return Response(
                {
                    "error": "Email and password are required"
                },
                status=400
            )

        if User.objects.filter(
            email__iexact=email
        ).exists():

            return Response(
                {
                    "error": "Email already registered"
                },
                status=400
            )

        try:

            validate_password(password)

            User.objects.create_user(
                username=email,
                email=email,
                password=password
            )

        except ValidationError as error:

            return Response(
                {
                    "error": error.messages
                },
                status=400
            )

        except (IntegrityError, ValueError):

            return Response(
                {
                    "error": "Unable to register this account"
                },
                status=400
            )

        return Response(
            {
                "message": "Registration successful"
            },
            status=201
        )


# ==========================================
# CUSTOMER LOGIN
# ==========================================

@method_decorator(csrf_protect, name="dispatch")
class LoginView(APIView):

    permission_classes = [AllowAny]

    authentication_classes = []

    def post(self, request):

        email = str(
            request.data.get("email", "")
        ).strip().lower()

        password = request.data.get(
            "password", ""
        )

        try:

            user_record = User.objects.get(
                email__iexact=email
            )

        except (
            User.DoesNotExist,
            User.MultipleObjectsReturned
        ):

            return Response(
                {
                    "error": "Invalid login credentials"
                },
                status=400
            )

        user = authenticate(
            request,
            username=user_record.get_username(),
            password=password
        )

        if user is None:

            return Response(
                {
                    "error": "Invalid login credentials"
                },
                status=400
            )

        login(request, user)

        return Response({
            "message": "Login successful",
            "email": user.email
        })


# ==========================================
# CUSTOMER LOGOUT
# ==========================================

@method_decorator(csrf_protect, name="dispatch")
class LogoutView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        logout(request)

        return Response({
            "message": "Logout successful"
        })


# ==========================================
# CURRENT USER
# ==========================================

class CurrentUserView(APIView):

    permission_classes = [AllowAny]

    def get(self, request):

        if request.user.is_authenticated:

            return Response({
                "isLoggedIn": True,
                "email": request.user.email
            })

        return Response({
            "isLoggedIn": False
        })


# ==========================================
# CSRF TOKEN
# ==========================================

@ensure_csrf_cookie
def csrf_token_view(request):

    return JsonResponse({
        "message": "CSRF cookie set"
    })


# ==========================================
# FORGOT PASSWORD
# ==========================================

@method_decorator(csrf_protect, name="dispatch")
class ForgotPasswordView(APIView):

    permission_classes = [AllowAny]

    authentication_classes = []

    def post(self, request):

        email = str(
            request.data.get("email", "")
        ).strip().lower()

        if not email:

            return Response(
                {"error": "Email is required"},
                status=400
            )

        message = {
            "message": (
                "If an account exists with this email, "
                "a password reset link will be sent."
            )
        }

        users = User.objects.filter(
            email__iexact=email,
            is_active=True
        )

        for user in users:

            if not user.has_usable_password():
                continue

            uid = urlsafe_base64_encode(
                force_bytes(user.pk)
            )

            token = default_token_generator.make_token(
                user
            )

            reset_url = (
                "http://localhost:5173/reset-password"
                f"?uid={uid}&token={token}"
            )
            if settings.DEBUG:
                print("\n========== CLEAN RESET LINK ==========")
                print(reset_url)
                print("======================================\n")

            send_mail(

                subject="StyleNest Password Reset",

                message=(
                    "Click the link below to reset "
                    "your password:\n\n"
                    f"{reset_url}\n\n"
                    "If you did not request this, "
                    "ignore this email."
                ),

                from_email="noreply@stylenest.example",

                recipient_list=[user.email],

                fail_silently=False
            )

        return Response(message)


# ==========================================
# RESET PASSWORD
# ==========================================

@method_decorator(csrf_protect, name="dispatch")
class ResetPasswordView(APIView):

    permission_classes = [AllowAny]

    authentication_classes = []

    def post(self, request):

        uid = request.data.get("uid")

        token = request.data.get("token")

        password = request.data.get("password")

        confirm_password = request.data.get(
            "confirm_password"
        )

        # Check required fields

        if not all([
            uid,
            token,
            password,
            confirm_password
        ]):

            return Response(
                {"error": "All fields are required"},
                status=400
            )

        # Check password matching

        if password != confirm_password:

            return Response(
                {"error": "Passwords do not match"},
                status=400
            )

        # Decode UID and locate user

        try:

            user_id = urlsafe_base64_decode(
                uid
            ).decode()

            print("Decoded user ID:", repr(user_id))

            user = User.objects.get(
                pk=user_id,
                is_active=True
            )

            print("Reset user found:", user.pk)

        except (
            ValueError,
            TypeError,
            OverflowError,
            UnicodeDecodeError,
            User.DoesNotExist
        ) as error:

            print(
                "Password reset lookup failed:",
                type(error).__name__
            )

            return Response(
                {
                    "error": "Invalid password reset link"
                },
                status=400
            )

        # IMPORTANT: Validate reset token

        if not default_token_generator.check_token(
            user,
            token
        ):

            print("Password reset token validation failed")

            return Response(
                {
                    "error": "Invalid or expired reset link"
                },
                status=400
            )

        # Validate new password

        try:

            validate_password(
                password,
                user=user
            )

        except ValidationError as error:

            return Response(
                {
                    "error": error.messages
                },
                status=400
            )

        # Save new password securely

        user.set_password(password)

        user.save(
            update_fields=["password"]
        )

        return Response({
            "message": "Password reset successful"
        })
# ==========================================
# STRIPE WEBHOOK
# ==========================================

@method_decorator(csrf_exempt, name="dispatch")
class StripeWebhookView(APIView):

    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):

        payload = request.body

        signature = request.META.get(
            "HTTP_STRIPE_SIGNATURE"
        )

        if not signature:
            return Response(
                {"error": "Missing Stripe signature"},
                status=400
            )

        try:
            event = stripe.Webhook.construct_event(
                payload,
                signature,
                settings.STRIPE_WEBHOOK_SECRET
            )

        except (ValueError, stripe.error.SignatureVerificationError):
            return Response(
                {"error": "Invalid webhook signature"},
                status=400
            )

        if event["type"] == "checkout.session.completed":

            session = event["data"]["object"].to_dict()

            if session.get("payment_status") != "paid":
                return Response(
                    {"message": "Payment not completed"}
                )

            session_id = session["id"]
            print("Webhook received for session:", session_id[:12])

            try:
                with transaction.atomic():

                    try:
                        order = Order.objects.select_for_update().get(
                            stripe_session_id=session_id
                        )

                    except Order.DoesNotExist:
                        print("Order not found for webhook session")
                        print(
                            "Webhook order lookup failed for session:",
                            session_id[:12]
                        )

                        return Response(
                            {"error": "Order not found"},
                            status=404
                        )

                    if order.stock_updated:
                        return Response(
                            {"message": "Order already processed"},
                            status=200
                        )

                    order_items = OrderItem.objects.filter(
                        order=order
                    )

                    for item in order_items:

                        updated = Product.objects.filter(
                            id=item.product_id,
                            stock__gte=item.quantity
                        ).update(
                            stock=F("stock") - item.quantity
                        )

                        if updated == 0:
                            raise ValueError(
                                f"Insufficient stock for product {item.product_id}"
                            )

                    order.payment_status = "paid"
                    order.stock_updated = True

                    order.save(
                        update_fields=[
                            "payment_status",
                            "stock_updated"
                        ]
                    )

            except ValueError:
                return Response(
                    {"error": "Insufficient stock"},
                    status=409
                )

        return Response(
            {"message": "Webhook received"},
            status=200
        )
# ==========================================
# MY ORDERS
# ==========================================

class MyOrdersView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        orders = Order.objects.filter(
            customer=request.user
        ).prefetch_related(
            "items__product"
        ).order_by("-created_at")

        serializer = OrderSerializer(
            orders,
            many=True
        )

        return Response(serializer.data)