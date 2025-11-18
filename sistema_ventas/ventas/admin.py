from django.contrib import admin
from .models import Purchase, PurchaseDetail, Sale, SaleDetail, Transfer, TransferDetail

class PurchaseDetailInline(admin.TabularInline):
    model = PurchaseDetail
    extra = 1

@admin.register(Purchase)
class PurchaseAdmin(admin.ModelAdmin):
    list_display = ['invoice_number', 'supplier', 'date', 'total']
    search_fields = ['invoice_number']
    inlines = [PurchaseDetailInline]

class SaleDetailInline(admin.TabularInline):
    model = SaleDetail
    extra = 1

@admin.register(Sale)
class SaleAdmin(admin.ModelAdmin):
    list_display = ['invoice_number', 'customer', 'date', 'total']
    search_fields = ['invoice_number']
    inlines = [SaleDetailInline]

class TransferDetailInline(admin.TabularInline):
    model = TransferDetail
    extra = 1

@admin.register(Transfer)
class TransferAdmin(admin.ModelAdmin):
    list_display = ['id', 'origin', 'destination', 'date']
    inlines = [TransferDetailInline]