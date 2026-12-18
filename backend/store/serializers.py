
from rest_framework import serializers
from .models import Category, Product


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
