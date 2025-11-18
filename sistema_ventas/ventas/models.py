from django.db import models
from core.models import Customer, Supplier, Product

# Modelo Compra
# Modelo Compra
# Modelo Compra
class Purchase(models.Model):
    VOUCHER_TYPE_CHOICES = [
        ('FAC', 'Factura'),
        ('BOL', 'Boleta'),
        ('REC', 'Recibo'),
        ('NOT', 'Nota de Crédito'),
    ]
    
    supplier = models.ForeignKey(Supplier, on_delete=models.CASCADE, verbose_name='Proveedor')
    date = models.DateTimeField(verbose_name='Fecha y Hora')  # ← QUITAR auto_now_add
    voucher_type = models.CharField(max_length=3, choices=VOUCHER_TYPE_CHOICES, default='FAC', verbose_name='Tipo Comprobante')
    voucher_series = models.CharField(max_length=4, verbose_name='Serie', default='001')
    invoice_number = models.CharField(max_length=20, verbose_name='Número de Comprobante')
    subtotal = models.DecimalField(max_digits=10, decimal_places=2, default=0, verbose_name='Subtotal')
    igv = models.DecimalField(max_digits=10, decimal_places=2, default=0, verbose_name='IGV (15%)')
    total = models.DecimalField(max_digits=10, decimal_places=2, default=0, verbose_name='Total')
    
    class Meta:
        verbose_name = 'Compra'
        verbose_name_plural = 'Compras'
        db_table = 'purchase'
    
    def __str__(self):
        return f"Compra {self.voucher_series}-{self.invoice_number} - {self.supplier.name}"
    
# Detalle de Compra
class PurchaseDetail(models.Model):
    purchase = models.ForeignKey(Purchase, on_delete=models.CASCADE, related_name='details', verbose_name='Compra')
    product = models.ForeignKey(Product, on_delete=models.CASCADE, verbose_name='Producto')
    quantity = models.IntegerField(verbose_name='Cantidad')
    price = models.DecimalField(max_digits=10, decimal_places=2, verbose_name='Precio')
    subtotal = models.DecimalField(max_digits=10, decimal_places=2, verbose_name='Subtotal')
    
    class Meta:
        verbose_name = 'Detalle de Compra'
        verbose_name_plural = 'Detalles de Compra'
    
    def __str__(self):
        return f"{self.product.name} - {self.quantity}"

# Modelo Venta
# Modelo Venta
class Sale(models.Model):
    VOUCHER_TYPE_CHOICES = [
        ('FAC', 'Factura'),
        ('BOL', 'Boleta'),
        ('REC', 'Recibo'),
        ('NOT', 'Nota de Crédito'),
    ]
    
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, verbose_name='Cliente')
    date = models.DateTimeField(auto_now_add=True, verbose_name='Fecha y Hora')
    voucher_type = models.CharField(max_length=3, choices=VOUCHER_TYPE_CHOICES, default='FAC', verbose_name='Tipo Comprobante')
    voucher_series = models.CharField(max_length=4, verbose_name='Serie', default='001')
    invoice_number = models.CharField(max_length=20, verbose_name='Número de Comprobante')
    subtotal = models.DecimalField(max_digits=10, decimal_places=2, default=0, verbose_name='Subtotal')
    iva = models.DecimalField(max_digits=10, decimal_places=2, default=0, verbose_name='IVA')
    total = models.DecimalField(max_digits=10, decimal_places=2, default=0, verbose_name='Total')
    
    class Meta:
        verbose_name = 'Venta'
        verbose_name_plural = 'Ventas'
    
    def __str__(self):
        return f"Venta {self.voucher_series}-{self.invoice_number} - {self.customer.name}"

# Detalle de Venta
class SaleDetail(models.Model):
    sale = models.ForeignKey(Sale, on_delete=models.CASCADE, related_name='details', verbose_name='Venta')
    product = models.ForeignKey(Product, on_delete=models.CASCADE, verbose_name='Producto')
    quantity = models.IntegerField(verbose_name='Cantidad')
    price = models.DecimalField(max_digits=10, decimal_places=2, verbose_name='Precio')
    subtotal = models.DecimalField(max_digits=10, decimal_places=2, verbose_name='Subtotal')
    
    class Meta:
        verbose_name = 'Detalle de Venta'
        verbose_name_plural = 'Detalles de Venta'
    
    def __str__(self):
        return f"{self.product.name} - {self.quantity}"

# Modelo Transferencia
class Transfer(models.Model):
    date = models.DateField(auto_now_add=True, verbose_name='Fecha')
    origin = models.CharField(max_length=100, verbose_name='Origen')
    destination = models.CharField(max_length=100, verbose_name='Destino')
    observations = models.TextField(blank=True, null=True, verbose_name='Observaciones')
    
    class Meta:
        verbose_name = 'Transferencia'
        verbose_name_plural = 'Transferencias'
    
    def __str__(self):
        return f"Transferencia {self.id} - {self.date}"

# Detalle de Transferencia
class TransferDetail(models.Model):
    transfer = models.ForeignKey(Transfer, on_delete=models.CASCADE, related_name='details', verbose_name='Transferencia')
    product = models.ForeignKey(Product, on_delete=models.CASCADE, verbose_name='Producto')
    quantity = models.IntegerField(verbose_name='Cantidad')
    
    class Meta:
        verbose_name = 'Detalle de Transferencia'
        verbose_name_plural = 'Detalles de Transferencia'
    
    def __str__(self):
        return f"{self.product.name} - {self.quantity}"