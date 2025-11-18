from django.shortcuts import render, redirect
from django.urls import reverse_lazy
from django.views.generic import ListView, CreateView, UpdateView, DeleteView
from django.contrib import messages
from django.contrib.auth.decorators import login_required

# Modelos y Formularios
from .models import Category, Brand, Customer, Supplier, Product
from .forms import CategoryForm, BrandForm, CustomerForm, SupplierForm, ProductForm
from .mixins import ListViewMixin, CreateViewMixin, UpdateViewMixin, DeleteViewMixin

# Login / Registro / Logout
from django.contrib.auth.views import LoginView
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth.models import User
from django.contrib.auth import logout


# ===================== HOME =====================
@login_required(login_url='core:login')
def home(request):
    return render(request, 'home.html')


# ===================== CATEGORÍA =====================
class CategoryListView(ListViewMixin, ListView):
    model = Category
    template_name = 'category/list.html'
    success_url = reverse_lazy('core:category_list')


class CategoryCreateView(CreateViewMixin, CreateView):
    model = Category
    form_class = CategoryForm
    template_name = 'category/form.html'
    success_url = reverse_lazy('core:category_list')


class CategoryUpdateView(UpdateViewMixin, UpdateView):
    model = Category
    form_class = CategoryForm
    template_name = 'category/form.html'
    success_url = reverse_lazy('core:category_list')


class CategoryDeleteView(DeleteViewMixin, DeleteView):
    model = Category
    template_name = 'category/delete.html'
    success_url = reverse_lazy('core:category_list')


# ===================== MARCA =====================
class BrandListView(ListViewMixin, ListView):
    model = Brand
    template_name = 'brand/list.html'
    success_url = reverse_lazy('core:brand_list')


class BrandCreateView(CreateViewMixin, CreateView):
    model = Brand
    form_class = BrandForm
    template_name = 'brand/form.html'
    success_url = reverse_lazy('core:brand_list')


class BrandUpdateView(UpdateViewMixin, UpdateView):
    model = Brand
    form_class = BrandForm
    template_name = 'brand/form.html'
    success_url = reverse_lazy('core:brand_list')


class BrandDeleteView(DeleteViewMixin, DeleteView):
    model = Brand
    template_name = 'brand/delete.html'
    success_url = reverse_lazy('core:brand_list')


# ===================== CLIENTE =====================
class CustomerListView(ListViewMixin, ListView):
    model = Customer
    template_name = 'customer/list.html'
    success_url = reverse_lazy('core:customer_list')


class CustomerCreateView(CreateViewMixin, CreateView):
    model = Customer
    form_class = CustomerForm
    template_name = 'customer/form.html'
    success_url = reverse_lazy('core:customer_list')


class CustomerUpdateView(UpdateViewMixin, UpdateView):
    model = Customer
    form_class = CustomerForm
    template_name = 'customer/form.html'
    success_url = reverse_lazy('core:customer_list')


class CustomerDeleteView(DeleteViewMixin, DeleteView):
    model = Customer
    template_name = 'customer/delete.html'
    success_url = reverse_lazy('core:customer_list')


# ===================== PROVEEDOR =====================
class SupplierListView(ListViewMixin, ListView):
    model = Supplier
    template_name = 'supplier/list.html'
    success_url = reverse_lazy('core:supplier_list')


class SupplierCreateView(CreateViewMixin, CreateView):
    model = Supplier
    form_class = SupplierForm
    template_name = 'supplier/form.html'
    success_url = reverse_lazy('core:supplier_list')


class SupplierUpdateView(UpdateViewMixin, UpdateView):
    model = Supplier
    form_class = SupplierForm
    template_name = 'supplier/form.html'
    success_url = reverse_lazy('core:supplier_list')


class SupplierDeleteView(DeleteViewMixin, DeleteView):
    model = Supplier
    template_name = 'supplier/delete.html'
    success_url = reverse_lazy('core:supplier_list')


# ===================== PRODUCTO =====================
class ProductListView(ListViewMixin, ListView):
    model = Product
    template_name = 'product/list.html'
    success_url = reverse_lazy('core:product_list')


class ProductCreateView(CreateViewMixin, CreateView):
    model = Product
    form_class = ProductForm
    template_name = 'product/form.html'
    success_url = reverse_lazy('core:product_list')


class ProductUpdateView(UpdateViewMixin, UpdateView):
    model = Product
    form_class = ProductForm
    template_name = 'product/form.html'
    success_url = reverse_lazy('core:product_list')


class ProductDeleteView(DeleteViewMixin, DeleteView):
    model = Product
    template_name = 'product/delete.html'
    success_url = reverse_lazy('core:product_list')


# ===================== LOGIN =====================
class LoginFormView(LoginView):
    template_name = 'auth/login.html'
    redirect_authenticated_user = True

    def get_success_url(self):
        return reverse_lazy('core:home')


# ===================== REGISTRO =====================
class RegisterFormView(CreateView):
    template_name = 'auth/register.html'
    form_class = UserCreationForm
    success_url = reverse_lazy('core:login')

    def form_valid(self, form):
        form.save()
        messages.success(self.request, "Cuenta creada exitosamente. Ahora puede iniciar sesión.")
        return super().form_valid(form)


# ===================== LOGOUT (SOLUCIÓN REAL) =====================
def logout_user(request):
    logout(request)
    return redirect('core:login')
