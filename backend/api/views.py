from django.db import transaction
from django.db.models import Sum, F
from rest_framework import viewsets, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Category, Supplier, Product, StockMovement
from .serializers import CategorySerializer, SupplierSerializer, ProductSerializer, StockMovementSerializer

class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all().order_by("name")
    serializer_class = CategorySerializer

class SupplierViewSet(viewsets.ModelViewSet):
    queryset = Supplier.objects.all().order_by("name")
    serializer_class = SupplierSerializer

class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    queryset = Product.objects.select_related("category", "supplier").all().order_by("-created_at")
    def get_queryset(self):
        qs = super().get_queryset()
        search = self.request.query_params.get("search")
        low = self.request.query_params.get("low_stock")
        if search:
            from django.db.models import Q
            qs = qs.filter(Q(name__icontains=search) | Q(sku__icontains=search))
        if low == "true":
            qs = qs.filter(quantity__lte=F("reorder_level"))
        return qs

class StockMovementViewSet(viewsets.ModelViewSet):
    serializer_class = StockMovementSerializer
    queryset = StockMovement.objects.select_related("product", "created_by").all().order_by("-created_at")
    http_method_names = ["get", "post", "head", "options"]

    @transaction.atomic
    def perform_create(self, serializer):
        product = Product.objects.select_for_update().get(pk=self.request.data.get("product"))
        movement_type = self.request.data.get("movement_type")
        qty = int(self.request.data.get("quantity", 0))
        if qty < 1:
            raise ValueError("Quantity must be greater than zero.")
        if movement_type == StockMovement.OUT and product.quantity < qty:
            raise ValueError("Insufficient stock for this stock-out transaction.")
        if movement_type not in (StockMovement.IN, StockMovement.OUT):
            raise ValueError("Movement type must be IN or OUT.")
        product.quantity = product.quantity + qty if movement_type == StockMovement.IN else product.quantity - qty
        product.save(update_fields=["quantity", "updated_at"])
        serializer.save(product=product, created_by=self.request.user)

    def create(self, request, *args, **kwargs):
        try:
            return super().create(request, *args, **kwargs)
        except (ValueError, Product.DoesNotExist) as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def dashboard(request):
    products = Product.objects.all()
    total_products = products.count()
    low_stock = products.filter(quantity__lte=F("reorder_level")).count()
    total_units = products.aggregate(total=Sum("quantity"))["total"] or 0
    inventory_value = sum((p.unit_price * p.quantity for p in products), start=0)
    recent = StockMovement.objects.select_related("product").order_by("-created_at")[:8]
    return Response({
        "total_products": total_products,
        "low_stock": low_stock,
        "total_units": total_units,
        "inventory_value": str(inventory_value),
        "recent_movements": StockMovementSerializer(recent, many=True).data,
    })
