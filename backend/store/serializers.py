
from rest_framework import serializers
from .models import Category, Product, Order, OrderItem


class CategorySerializer(serializers.ModelSerializer):

    class Meta:
        model = Category
        fields = "__all__"


class ProductSerializer(serializers.ModelSerializer):

    category = serializers.CharField(
        source="category.name",
        read_only=True
    )

    price = serializers.FloatField()

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "category",
            "price",
            "image",
            "badge",
            "description",
            "stock",
        ]
from rest_framework import serializers
from .models import Feedback

class FeedbackSerializer(serializers.ModelSerializer):
    class Meta:
        model = Feedback
        fields = ["id", "name", "email", "message", "created_at"]
        read_only_fields = ["id", "created_at"]
# ==========================================
# ORDER ITEM SERIALIZER
# ==========================================

class OrderItemSerializer(serializers.ModelSerializer):

    product_name = serializers.CharField(
        source="product.name",
        read_only=True
    )

    product_image = serializers.CharField(
        source="product.image",
        read_only=True
    )

    class Meta:
        model = OrderItem

        fields = [
            "id",
            "product_name",
            "product_image",
            "quantity",
            "price"
        ]


# ==========================================
# ORDER SERIALIZER
# ==========================================

class OrderSerializer(serializers.ModelSerializer):

    items = OrderItemSerializer(
        many=True,
        read_only=True
    )

    class Meta:
        model = Order

        fields = [
            "id",
            "created_at",
            "payment_status",
            "total_amount",
            "items"
        ]