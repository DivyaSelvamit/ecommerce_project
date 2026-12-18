from django.shortcuts import render

# Create your views here.

from rest_framework import viewsets
from rest_framework.permissions import AllowAny

from .models import Category, Product
from .serializers import (
    CategorySerializer,
    ProductSerializer
)


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):

    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]


class ProductViewSet(viewsets.ReadOnlyModelViewSet):

    queryset = Product.objects.select_related("category").all()
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):

        queryset = Product.objects.select_related(
            "category"
        ).all()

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
