from django.urls import path
from . import views

app_name = 'ventas'

urlpatterns = [

    # COMPRAS
    path('purchase/list/', views.PurchaseListView.as_view(), name='purchase_list'),
    path('purchase/add/', views.PurchaseCreateView.as_view(), name='purchase_add'),
    path('purchase/detail/<int:pk>/', views.PurchaseDetailView.as_view(), name='purchase_detail'),
    path('purchase/delete/<int:pk>/', views.PurchaseDeleteView.as_view(), name='purchase_delete'),

    # VENTAS
    path('sale/list/', views.SaleListView.as_view(), name='sale_list'),
    path('sale/add/', views.SaleCreateView.as_view(), name='sale_add'),
    path('sale/detail/<int:pk>/', views.SaleDetailView.as_view(), name='sale_detail'),
    path('sale/delete/<int:pk>/', views.SaleDeleteView.as_view(), name='sale_delete'),
    path('sale/print/<int:pk>/', views.print_sale, name='sale_print'),

    # TRANSFERENCIAS
    path('transfer/list/', views.TransferListView.as_view(), name='transfer_list'),
    path('transfer/add/', views.TransferCreateView.as_view(), name='transfer_add'),
    path('transfer/detail/<int:pk>/', views.TransferDetailView.as_view(), name='transfer_detail'),
    path('transfer/delete/<int:pk>/', views.TransferDeleteView.as_view(), name='transfer_delete'),

    # API PROVEEDORES
    path('api/supplier/<int:pk>/', views.get_supplier_data, name='get_supplier_data'),
    path('api/products/<int:category_id>/', views.get_products_by_category, name='get_products_by_category'),
    path('api/products-sale/<int:category_id>/', views.get_products_by_category_sale, name='get_products_by_category_sale'),
    # ----------------------
    #       REPORTES
    # ----------------------
    path('reports/top-products/', views.report_top_products, name='report_top_products'),
    path('reports/monthly-expenses/', views.report_monthly_expenses, name='report_monthly_expenses'),
    path('reports/low-stock/', views.report_low_stock, name='report_low_stock'),
    # IMPRESIÓN DE REPORTES
    path('reports/print/top-products/', views.print_top_products, name='print_top_products'),
    path('reports/print/monthly-expenses/', views.print_monthly_expenses, name='print_monthly_expenses'),
    path('reports/print/low-stock/', views.print_low_stock, name='print_low_stock'),
]
