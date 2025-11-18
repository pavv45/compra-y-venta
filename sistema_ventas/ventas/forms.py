from django import forms
from .models import Purchase, Sale, Transfer

class PurchaseForm(forms.ModelForm):
    class Meta:
        model = Purchase
        fields = ['supplier', 'voucher_type', 'voucher_series', 'invoice_number']
        widgets = {
            'supplier': forms.Select(attrs={'class': 'form-control', 'id': 'supplier'}),
            'voucher_type': forms.Select(attrs={'class': 'form-control'}),
            'voucher_series': forms.TextInput(attrs={'class': 'form-control', 'placeholder': '001', 'maxlength': '4'}),
            'invoice_number': forms.TextInput(attrs={'class': 'form-control', 'placeholder': '0000001'}),
        }
        
class SaleForm(forms.ModelForm):
    class Meta:
        model = Sale
        fields = ['customer', 'voucher_type', 'voucher_series', 'invoice_number']
        widgets = {
            'customer': forms.Select(attrs={'class': 'form-control', 'id': 'customer'}),
            'voucher_type': forms.Select(attrs={'class': 'form-control'}),
            'voucher_series': forms.TextInput(attrs={'class': 'form-control', 'placeholder': '001', 'maxlength': '4'}),
            'invoice_number': forms.TextInput(attrs={'class': 'form-control', 'placeholder': '0000001'}),
        }
        
class TransferForm(forms.ModelForm):
    class Meta:
        model = Transfer
        fields = ['origin', 'destination', 'observations']
        widgets = {
            'origin': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Bodega de origen'}),
            'destination': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'Bodega de destino'}),
            'observations': forms.Textarea(attrs={'class': 'form-control', 'rows': 3, 'placeholder': 'Observaciones'}),
        }