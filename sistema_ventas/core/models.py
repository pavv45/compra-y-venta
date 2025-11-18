from django.db import models

# Modelo Categoría
class Category(models.Model):
    name = models.CharField(max_length=100, verbose_name='Nombre')
    description = models.TextField(blank=True, null=True, verbose_name='Descripción')
    state = models.BooleanField(default=True, verbose_name='Estado')
    
    class Meta:
        verbose_name = 'Categoría'
        verbose_name_plural = 'Categorías'
    
    def __str__(self):
        return self.name

# Modelo Marca
class Brand(models.Model):
    name = models.CharField(max_length=100, verbose_name='Nombre')
    description = models.TextField(blank=True, null=True, verbose_name='Descripción')
    state = models.BooleanField(default=True, verbose_name='Estado')
    
    class Meta:
        verbose_name = 'Marca'
        verbose_name_plural = 'Marcas'
    
    def __str__(self):
        return self.name

# Modelo Cliente
class Customer(models.Model):
    name = models.CharField(max_length=100, verbose_name='Nombre')
    document = models.CharField(max_length=13, unique=True, verbose_name='Cédula/RUC')
    phone = models.CharField(max_length=10, blank=True, null=True, verbose_name='Teléfono')
    email = models.EmailField(blank=True, null=True, verbose_name='Email')
    address = models.TextField(blank=True, null=True, verbose_name='Dirección')
    state = models.BooleanField(default=True, verbose_name='Estado')
    
    class Meta:
        verbose_name = 'Cliente'
        verbose_name_plural = 'Clientes'
    
    def __str__(self):
        return self.name

# Modelo Proveedor
class Supplier(models.Model):
    name = models.CharField(max_length=100, verbose_name='Nombre')
    document = models.CharField(max_length=13, unique=True, verbose_name='RUC')
    phone = models.CharField(max_length=10, blank=True, null=True, verbose_name='Teléfono')
    email = models.EmailField(blank=True, null=True, verbose_name='Email')
    address = models.TextField(blank=True, null=True, verbose_name='Dirección')
    state = models.BooleanField(default=True, verbose_name='Estado')
    
    class Meta:
        verbose_name = 'Proveedor'
        verbose_name_plural = 'Proveedores'
    
    def __str__(self):
        return self.name

# Modelo Producto
# Modelo Producto
class Product(models.Model):
    UNIT_CHOICES = [
        ('UND', 'Unidad'),
        ('KG', 'Kilogramo'),
        ('LB', 'Libra'),
        ('LT', 'Litro'),
        ('MT', 'Metro'),
        ('CJ', 'Caja'),
        ('PAQ', 'Paquete'),
    ]
    
    category = models.ForeignKey(Category, on_delete=models.CASCADE, verbose_name='Categoría')
    brand = models.ForeignKey(Brand, on_delete=models.CASCADE, verbose_name='Marca')
    name = models.CharField(max_length=200, verbose_name='Nombre')
    description = models.TextField(blank=True, null=True, verbose_name='Descripción')
    unit_measure = models.CharField(max_length=3, choices=UNIT_CHOICES, default='UND', verbose_name='Unidad de Medida')
    price = models.DecimalField(max_digits=10, decimal_places=2, verbose_name='Precio')
    stock = models.IntegerField(default=0, verbose_name='Stock', editable=False)  # ← NO EDITABLE
    state = models.BooleanField(default=True, verbose_name='Estado')
    
    class Meta:
        verbose_name = 'Producto'
        verbose_name_plural = 'Productos'
    
    def __str__(self):
        return self.name