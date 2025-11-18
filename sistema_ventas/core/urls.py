from django.urls import path
from . import views
from django.conf import settings
from django.conf.urls.static import static
app_name = 'core'

urlpatterns = [
    # Login, Logout y registro
    path('login/', views.LoginFormView.as_view(), name='login'),
    path('logout/', views.logout_user, name='logout'),
    path('register/', views.RegisterFormView.as_view(), name='register'),

    # Home
    path('', views.home, name='home'),
    
    # URLs de Categoría
    path('category/list/', views.CategoryListView.as_view(), name='category_list'),
    path('category/create/', views.CategoryCreateView.as_view(), name='category_create'),
    path('category/update/<int:pk>/', views.CategoryUpdateView.as_view(), name='category_update'),
    path('category/delete/<int:pk>/', views.CategoryDeleteView.as_view(), name='category_delete'),
    
    # URLs de Marca
    path('brand/list/', views.BrandListView.as_view(), name='brand_list'),
    path('brand/create/', views.BrandCreateView.as_view(), name='brand_create'),
    path('brand/update/<int:pk>/', views.BrandUpdateView.as_view(), name='brand_update'),
    path('brand/delete/<int:pk>/', views.BrandDeleteView.as_view(), name='brand_delete'),
    
    # URLs de Cliente
    path('customer/list/', views.CustomerListView.as_view(), name='customer_list'),
    path('customer/create/', views.CustomerCreateView.as_view(), name='customer_create'),
    path('customer/update/<int:pk>/', views.CustomerUpdateView.as_view(), name='customer_update'),
    path('customer/delete/<int:pk>/', views.CustomerDeleteView.as_view(), name='customer_delete'),
    
    # URLs de Proveedor
    path('supplier/list/', views.SupplierListView.as_view(), name='supplier_list'),
    path('supplier/create/', views.SupplierCreateView.as_view(), name='supplier_create'),
    path('supplier/update/<int:pk>/', views.SupplierUpdateView.as_view(), name='supplier_update'),
    path('supplier/delete/<int:pk>/', views.SupplierDeleteView.as_view(), name='supplier_delete'),
    
    # URLs de Producto
    path('product/list/', views.ProductListView.as_view(), name='product_list'),
    path('product/create/', views.ProductCreateView.as_view(), name='product_create'),
    path('product/update/<int:pk>/', views.ProductUpdateView.as_view(), name='product_update'),
    path('product/delete/<int:pk>/', views.ProductDeleteView.as_view(), name='product_delete'),
]