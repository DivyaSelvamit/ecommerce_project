
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ProductViewSet, CategoryViewSet, FeedbackView, CheckoutView, VerifyPaymentView


router = DefaultRouter()

router.register(
    "products",
    ProductViewSet,
    basename="products"
)

router.register(
    "categories",
    CategoryViewSet,
    basename="categories"
)

urlpatterns = [
    path("", include(router.urls)),
    path("checkout/", CheckoutView.as_view()),
    path("feedback/", FeedbackView.as_view()),
    path("verify-payment/", VerifyPaymentView.as_view(), name="verify-payment"),
]

