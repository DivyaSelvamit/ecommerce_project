
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (ProductViewSet, CategoryViewSet, FeedbackView, CheckoutView, VerifyPaymentView, RegisterView, LoginView, LogoutView, CurrentUserView, csrf_token_view,  ForgotPasswordView, ResetPasswordView, MyOrdersView, StripeWebhookView)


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
    path("register/", RegisterView.as_view()),
    path("login/", LoginView.as_view()),
    path("logout/", LogoutView.as_view()),
    path("current-user/", CurrentUserView.as_view()),
    path("csrf/", csrf_token_view),
    path("forgot-password/", ForgotPasswordView.as_view(), name="forgot-password"),
    path("reset-password/", ResetPasswordView.as_view(), name="reset-password"),
    path("stripe/webhook/", StripeWebhookView.as_view(), name="stripe-webhook"),
    path("my-orders/", MyOrdersView.as_view(), name="my-orders"),
]

