from django.shortcuts import render, redirect, get_object_or_404
from django.urls import reverse_lazy
from django.views.generic import ListView, CreateView, UpdateView, DeleteView, DetailView
from django.db import transaction
from django.http import JsonResponse
from core.mixins import ListViewMixin, CreateViewMixin, UpdateViewMixin, DeleteViewMixin
from .models import Purchase, PurchaseDetail, Sale, SaleDetail, Transfer, TransferDetail
from core.models import Product,Category
from .forms import PurchaseForm, SaleForm, TransferForm
import json
from django.http import JsonResponse
from core.models import Supplier
from django.db.models import Sum, Count, F
from django.db.models.functions import TruncMonth
from datetime import datetime
# ============ VISTAS DE COMPRA ============
class PurchaseListView(ListViewMixin, ListView):
    model = Purchase
    template_name = 'purchase/list.html'
    success_url = reverse_lazy('ventas:purchase_list')

class PurchaseCreateView(CreateView):
    model = Purchase
    form_class = PurchaseForm
    template_name = 'purchase/form.html'
    success_url = reverse_lazy('ventas:purchase_list')
    
    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Nueva Compra'
        context['entity'] = 'Compra'
        context['list_url'] = self.success_url
        context['action'] = 'add'
        context['products'] = Product.objects.filter(state=True)
        context['categories'] = Category.objects.filter(state=True)
        return context
    
    def post(self, request, *args, **kwargs):
        data = {}
        try:
            with transaction.atomic():
                
                # Combinar fecha y hora
                purchase_date = request.POST.get('purchase_date')
                purchase_time = request.POST.get('purchase_time')
                # Crear la compra
                purchase = Purchase()
                purchase.supplier_id = request.POST['supplier']
            
                if purchase_date and purchase_time:
                    datetime_str = f"{purchase_date} {purchase_time}"
                    purchase.date = datetime_str
                purchase.voucher_type = request.POST['voucher_type']
                purchase.voucher_series = request.POST['voucher_series']
                purchase.invoice_number = request.POST['invoice_number']
                purchase.subtotal = 0
                purchase.igv = 0
                purchase.total = 0
                purchase.save()
                # Obtener los detalles desde el POST
                details = json.loads(request.POST['details'])
                subtotal = 0
                
                for detail in details:
                    det = PurchaseDetail()
                    det.purchase = purchase
                    det.product_id = detail['id']
                    det.quantity = int(detail['quantity'])
                    det.price = float(detail['price'])
                    det.subtotal = det.quantity * det.price
                    det.save()
                    
                    # Actualizar stock del producto
                    product = Product.objects.get(id=detail['id'])
                    product.stock += det.quantity
                    product.save()
                    
                    subtotal += det.subtotal
                
                # Calcular IGV y total
                purchase.subtotal = subtotal
                purchase.igv = subtotal * 0.15
                purchase.total = subtotal + purchase.igv
                purchase.save()
                
                data['success'] = True
                data['message'] = 'Compra registrada correctamente'
        except Exception as e:
            data['success'] = False
            data['message'] = str(e)
        
        return JsonResponse(data)
    
class PurchaseDetailView(DetailView):
    model = Purchase
    template_name = 'purchase/detail.html'
    
    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Detalle de Compra'
        context['list_url'] = reverse_lazy('ventas:purchase_list')
        return context

class PurchaseDeleteView(DeleteViewMixin, DeleteView):
    model = Purchase
    template_name = 'purchase/delete.html'
    success_url = reverse_lazy('ventas:purchase_list')

# ============ VISTAS DE VENTA ============
class SaleListView(ListViewMixin, ListView):
    model = Sale
    template_name = 'sale/list.html'
    success_url = reverse_lazy('ventas:sale_list')

class SaleCreateView(CreateView):
    model = Sale
    form_class = SaleForm
    template_name = 'sale/form.html'
    success_url = reverse_lazy('ventas:sale_list')
    
    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Nueva Venta'
        context['entity'] = 'Venta'
        context['list_url'] = self.success_url
        context['action'] = 'add'
        context['products'] = Product.objects.filter(state=True, stock__gt=0)
        context['categories'] = Category.objects.filter(state=True)  # ← AGREGAR ESTA LÍNEA

        return context
    
    def post(self, request, *args, **kwargs):
        data = {}
        try:
            with transaction.atomic():
                # Crear la venta
                sale = Sale()
                sale.customer_id = request.POST['customer']
                sale.voucher_type = request.POST['voucher_type']
                sale.voucher_series = request.POST['voucher_series']
                sale.invoice_number = request.POST['invoice_number']
                sale.subtotal = 0
                sale.iva = 0
                sale.total = 0
                sale.save()
                
                # Obtener los detalles desde el POST
                details = json.loads(request.POST['details'])
                subtotal = 0
                
                for detail in details:
                    det = SaleDetail()
                    det.sale = sale
                    det.product_id = detail['id']
                    det.quantity = int(detail['quantity'])
                    det.price = float(detail['price'])
                    det.subtotal = det.quantity * det.price
                    det.save()
                    
                    # Actualizar stock del producto
                    product = Product.objects.get(id=detail['id'])
                    product.stock -= det.quantity
                    product.save()
                    
                    subtotal += det.subtotal
                
                # Calcular IVA (15%) y total
                sale.subtotal = subtotal
                sale.iva = subtotal * 0.15
                sale.total = subtotal + sale.iva
                sale.save()
                
                data['success'] = True
                data['message'] = 'Venta registrada correctamente'
                data['sale_id'] = sale.id
        except Exception as e:
            data['success'] = False
            data['message'] = str(e)
        
        return JsonResponse(data)

class SaleDetailView(DetailView):
    model = Sale
    template_name = 'sale/detail.html'
    
    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Detalle de Venta'
        context['list_url'] = reverse_lazy('ventas:sale_list')
        return context

class SaleDeleteView(DeleteViewMixin, DeleteView):
    model = Sale
    template_name = 'sale/delete.html'
    success_url = reverse_lazy('ventas:sale_list')

# Vista para imprimir factura
def print_sale(request, pk):
    sale = get_object_or_404(Sale, pk=pk)
    return render(request, 'sale/print.html', {'sale': sale})

# ============ VISTAS DE TRANSFERENCIA ============
class TransferListView(ListViewMixin, ListView):
    model = Transfer
    template_name = 'transfer/list.html'
    success_url = reverse_lazy('ventas:transfer_list')

class TransferCreateView(CreateView):
    model = Transfer
    form_class = TransferForm
    template_name = 'transfer/form.html'
    success_url = reverse_lazy('ventas:transfer_list')
    
    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Nueva Transferencia'
        context['entity'] = 'Transferencia'
        context['list_url'] = self.success_url
        context['action'] = 'add'
        context['products'] = Product.objects.filter(state=True)
        return context
    
    def post(self, request, *args, **kwargs):
        data = {}
        try:
            with transaction.atomic():
                # Crear la transferencia
                transfer = Transfer()
                transfer.origin = request.POST['origin']
                transfer.destination = request.POST['destination']
                transfer.observations = request.POST.get('observations', '')
                transfer.save()
                
                # Obtener los detalles desde el POST
                details = json.loads(request.POST['details'])
                
                for detail in details:
                    det = TransferDetail()
                    det.transfer = transfer
                    det.product_id = detail['id']
                    det.quantity = int(detail['quantity'])
                    det.save()
                
                data['success'] = True
                data['message'] = 'Transferencia registrada correctamente'
        except Exception as e:
            data['success'] = False
            data['message'] = str(e)
        
        return JsonResponse(data)

class TransferDetailView(DetailView):
    model = Transfer
    template_name = 'transfer/detail.html'
    
    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Detalle de Transferencia'
        context['list_url'] = reverse_lazy('ventas:transfer_list')
        return context

class TransferDeleteView(DeleteViewMixin, DeleteView):
    model = Transfer
    template_name = 'transfer/delete.html'
    success_url = reverse_lazy('ventas:transfer_list')
    
# ============ API: DATOS DEL PROVEEDOR ============

def get_supplier_data(request, pk):
    try:
        supplier = Supplier.objects.get(pk=pk)

        data = {
            'id': supplier.id,
            'name': supplier.name,
            'email': supplier.email,
            'phone': supplier.phone,
            'address': supplier.address,
        }
        return JsonResponse(data)

    except Supplier.DoesNotExist:
        return JsonResponse({'error': 'Proveedor no encontrado'}, status=404)
   
def get_products_by_category(request, category_id):
    try:
        products = Product.objects.filter(category_id=category_id, state=True)

        data = [{
            'id': p.id,
            'name': p.name,
            'price': float(p.price),
            'unit': p.unit_measure
        } for p in products]

        return JsonResponse({'products': data})

    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


def get_products_by_category_sale(request, category_id):
    """
    API para obtener productos con STOCK > 0 para ventas
    """
    try:
        products = Product.objects.filter(
            category_id=category_id,
            state=True,
            stock__gt=0  # ← IMPORTANTE: Solo productos con stock para vender
        )

        data = {
            'products': [
                {
                    'id': p.id,
                    'name': p.name,
                    'price': float(p.price),
                    'stock': p.stock,
                    'unit': p.get_unit_measure_display()
                }
                for p in products
            ]
        }
        return JsonResponse(data)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ============ REPORTES ============

# Reporte: Productos más vendidos
def report_top_products(request):
    top_products = (
        SaleDetail.objects
        .values('product__name', 'product__category__name', 'product__unit_measure')  # ← CAMBIAR AQUÍ
        .annotate(
            total_vendido=Sum('quantity'),
            veces_vendido=Count('id')
        )
        .order_by('-total_vendido')[:10]
    )

    context = {
        'title': 'Productos Más Vendidos',
        'products': top_products
    }
    return render(request, 'reports/top_products.html', context)

# Reporte: Egresos mensuales (compras)
def report_monthly_expenses(request):
    year = request.GET.get('year', datetime.now().year)

    # Agrupar compras por mes
    monthly_expenses = (
        Purchase.objects
        .filter(date__year=year)
        .annotate(month=TruncMonth('date'))
        .values('month')
        .annotate(total=Sum('total'))
        .order_by('month')
    )

    # Calcular el total anual
    total_anual = Purchase.objects.filter(date__year=year).aggregate(total=Sum('total'))['total'] or 0

    context = {
        'title': 'Egresos Mensuales',
        'expenses': monthly_expenses,
        'year': year,
        'total_anual': total_anual  # ← AGREGADO
    }
    return render(request, 'reports/monthly_expenses.html', context)

# Reporte: Productos con stock mínimo
def report_low_stock(request):
    # Productos con stock menor o igual a 10 unidades
    low_stock_products = Product.objects.filter(
        state=True,
        stock__lte=10
    ).order_by('stock')

    context = {
        'title': 'Productos con Stock Mínimo',
        'products': low_stock_products
    }
    return render(request, 'reports/low_stock.html', context)


# ============ IMPRESIÓN DE REPORTES ============

# Imprimir: Productos más vendidos
def print_top_products(request):
    top_products = (
        SaleDetail.objects
        .values('product__name', 'product__category__name', 'product__unit_measure')  # ← CAMBIAR AQUÍ
        .annotate(
            total_vendido=Sum('quantity'),
            veces_vendido=Count('id')
        )
        .order_by('-total_vendido')[:10]
    )

    context = {
        'title': 'Productos Más Vendidos',
        'products': top_products
    }
    return render(request, 'reports/print_top_products.html', context)

# Imprimir: Egresos mensuales
def print_monthly_expenses(request):
    year = request.GET.get('year', datetime.now().year)

    monthly_expenses = (
        Purchase.objects
        .filter(date__year=year)
        .annotate(month=TruncMonth('date'))
        .values('month')
        .annotate(total=Sum('total'))
        .order_by('month')
    )

    total_anual = Purchase.objects.filter(date__year=year).aggregate(total=Sum('total'))['total'] or 0

    context = {
        'title': 'Egresos Mensuales',
        'expenses': monthly_expenses,
        'year': year,
        'total_anual': total_anual
    }
    return render(request, 'reports/print_monthly_expenses.html', context)


# Imprimir: Stock mínimo
def print_low_stock(request):
    low_stock_products = Product.objects.filter(
        state=True,
        stock__lte=10
    ).order_by('stock')

    context = {
        'title': 'Productos con Stock Mínimo',
        'products': low_stock_products
    }
    return render(request, 'reports/print_low_stock.html', context)