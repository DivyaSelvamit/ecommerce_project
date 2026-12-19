from django.shortcuts import render

# Create your views here.

from rest_framework import viewsets
from rest_framework.permissions import AllowAny
from rest_framework.generics import CreateAPIView
from rest_framework.permissions import AllowAny
from .models import Feedback
from .serializers import FeedbackSerializer

from .models import Category, Product
from .serializers import (
    CategorySerializer,
    ProductSerializer
)

from rest_framework.viewsets import ReadOnlyModelViewSet
from .pagination import ProductPagination

class CategoryViewSet(viewsets.ReadOnlyModelViewSet):

    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]

class FeedbackView(CreateAPIView):
    queryset = Feedback.objects.all()
    serializer_class = FeedbackSerializer
    permission_classes = [AllowAny]


class ProductViewSet(viewsets.ReadOnlyModelViewSet):

    queryset = Product.objects.select_related("category").all()

    serializer_class = ProductSerializer

    pagination_class = ProductPagination

    permission_classes = [AllowAny]

    def get_queryset(self):

        queryset = Product.objects.select_related(
            "category"
        ).all().order_by("id")

        category = self.request.query_params.get("category")
        search = self.request.query_params.get("search")

        if category and category.lower() != "all":
            queryset = queryset.filter(
                category__name__iexact=category
            )

        if search:
            queryset = queryset.filter(
                name__icontains=search
            )

        return queryset
   
import stripe
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

class VerifyPaymentView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        session_id = request.query_params.get("session_id")

        if not session_id:
            return Response(
                {"error": "Session ID required"},
                status=400
            )

        stripe.api_key = settings.STRIPE_SECRET_KEY

        try:
            session = stripe.checkout.Session.retrieve(session_id)

            return Response({
                "payment_status": session.payment_status
            })

        except stripe.error.StripeError:
            return Response(
                {"error": "Unable to verify payment"},
                status=502
            )

class CheckoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        customer = request.data.get("customer", {})
        items = request.data.get("items", [])

        if not customer.get("email") or not items:
            return Response(
                {"error": "Customer and cart details required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not settings.STRIPE_SECRET_KEY:
            return Response(
                {"error": "Payment gateway is not configured"},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

        stripe.api_key = settings.STRIPE_SECRET_KEY

        line_items = []

        try:
            for item in items:
                product = Product.objects.get(
                    id=item["product_id"]
                )

                quantity = int(item["quantity"])

                if quantity < 1 or quantity > product.stock:
                    return Response(
                        {"error": "Invalid product quantity"},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                line_items.append({
                    "price_data": {
                        "currency": "usd",
                        "product_data": {
                            "name": product.name
                        },
                        "unit_amount": int(product.price * 100)
                    },
                    "quantity": quantity
                })

            session = stripe.checkout.Session.create(
                mode="payment",
                line_items=line_items,
                customer_email=customer["email"],
                billing_address_collection="required",
                success_url="http://localhost:5173/payment-success?session_id={CHECKOUT_SESSION_ID}",
                cancel_url="http://localhost:5173/",
            )

            return Response({"url": session.url})

        except (Product.DoesNotExist, KeyError, ValueError):
            return Response(
                {"error": "Invalid product or cart details"},
                status=status.HTTP_400_BAD_REQUEST
            )
        except stripe.error.StripeError as e:
            print("STRIPE ERROR TYPE:", type(e).__name__)
            print("STRIPE ERROR:", str(e))

            return Response(
        {"error": "Payment service error"},
        status=status.HTTP_502_BAD_GATEWAY
    )


