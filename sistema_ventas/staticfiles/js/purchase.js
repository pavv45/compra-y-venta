// Variables globales para compras
let purchaseProducts = [];
const IGV_RATE = 0.15;

// Datos de productos (se cargarán desde el template)
let allProducts = [];

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    initializePurchase();
});

function initializePurchase() {
    // Event listener para cambio de proveedor
    const supplierSelect = document.getElementById('supplier');
    if (supplierSelect) {
        supplierSelect.addEventListener('change', loadSupplierData);
    }
    
    // Event listener para cambio de categoría
    const categorySelect = document.getElementById('category');
    if (categorySelect) {
        categorySelect.addEventListener('change', filterProductsByCategory);
    }
    
    // Event listener para cambio de producto
    const productSelect = document.getElementById('product');
    if (productSelect) {
        productSelect.addEventListener('change', loadProductPrice);
    }
    
    // Establecer fecha y hora actual por defecto
    setCurrentDateTime();
}

// Establecer fecha y hora actual
function setCurrentDateTime() {
    const dateInput = document.getElementById('purchase_date');
    const timeInput = document.getElementById('purchase_time');
    
    if (dateInput && timeInput) {
        const now = new Date();
        
        // Formato YYYY-MM-DD
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        dateInput.value = `${year}-${month}-${day}`;
        
        // Formato HH:MM
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        timeInput.value = `${hours}:${minutes}`;
    }
}
// Cargar datos del proveedor
function loadSupplierData() {
    const supplierId = this.value;
    
    console.log('Proveedor seleccionado ID:', supplierId);
    
    if (supplierId) {
        const url = `/ventas/api/supplier/${supplierId}/`;
        console.log('Haciendo petición a:', url);
        
        fetch(url)
            .then(response => {
                console.log('Respuesta recibida:', response.status);
                return response.json();
            })
            .then(data => {
                console.log('Datos del proveedor:', data);
                document.getElementById('supplier_document').textContent = data.document || '-';
                document.getElementById('supplier_name').textContent = data.name || '-';
                document.getElementById('supplier_address').textContent = data.address || '-';
            })
            .catch(error => {
                console.error('Error completo:', error);
                alert('Error al cargar datos del proveedor: ' + error);
            });
    } else {
        document.getElementById('supplier_document').textContent = '-';
        document.getElementById('supplier_name').textContent = '-';
        document.getElementById('supplier_address').textContent = '-';
    }
}

// Actualizar fecha y hora


// Filtrar productos por categoría
function filterProductsByCategory() {
    const categoryId = parseInt(this.value);
    const productSelect = document.getElementById('product');
    
    productSelect.innerHTML = '<option value="">Seleccione un producto</option>';
    
    const filteredProducts = categoryId 
        ? allProducts.filter(p => p.category_id === categoryId)
        : allProducts;
    
    filteredProducts.forEach(product => {
        const option = document.createElement('option');
        option.value = product.id;
        option.setAttribute('data-name', product.name);
        option.setAttribute('data-price', product.price);
        option.setAttribute('data-unit', product.unit);
        option.textContent = `${product.name} (${product.unit})`;
        productSelect.appendChild(option);
    });
}

// Cargar precio del producto
function loadProductPrice() {
    const selectedOption = this.options[this.selectedIndex];
    const price = selectedOption.getAttribute('data-price');
    document.getElementById('price').value = price || '';
}

// Agregar producto a la compra
function addPurchaseProduct() {
    const productSelect = document.getElementById('product');
    const productId = productSelect.value;
    const productName = productSelect.options[productSelect.selectedIndex].getAttribute('data-name');
    const productUnit = productSelect.options[productSelect.selectedIndex].getAttribute('data-unit');
    const quantity = parseInt(document.getElementById('quantity').value);
    const price = parseFloat(document.getElementById('price').value);
    
    // Validaciones
    if (!productId) {
        alert('Seleccione un producto');
        return;
    }
    
    if (!quantity || quantity <= 0) {
        alert('Ingrese una cantidad válida');
        return;
    }
    
    if (!price || price <= 0) {
        alert('Ingrese un precio válido');
        return;
    }
    
    // Verificar si el producto ya existe
    const exists = purchaseProducts.find(p => p.id == productId);
    if (exists) {
        alert('El producto ya está agregado. Elimínelo primero si desea modificarlo.');
        return;
    }
    
    const subtotal = quantity * price;
    const igv = subtotal * IGV_RATE;
    const total = subtotal + igv;
    
    // Agregar producto
    purchaseProducts.push({
        id: productId,
        name: productName,
        unit: productUnit,
        quantity: quantity,
        price: price,
        igv: igv,
        subtotal: total
    });
    
    renderPurchaseProducts();
    calculatePurchaseTotal();
    clearPurchaseForm();
}

// Cambiar cantidad con botones + y -
function changePurchaseQuantity(index, delta) {
    purchaseProducts[index].quantity += delta;
    
    if (purchaseProducts[index].quantity <= 0) {
        purchaseProducts[index].quantity = 1;
    }
    
    const subtotal = purchaseProducts[index].quantity * purchaseProducts[index].price;
    purchaseProducts[index].igv = subtotal * IGV_RATE;
    purchaseProducts[index].subtotal = subtotal + purchaseProducts[index].igv;
    
    renderPurchaseProducts();
    calculatePurchaseTotal();
}

// Eliminar producto de la compra
function removePurchaseProduct(index) {
    if (confirm('¿Está seguro de eliminar este producto?')) {
        purchaseProducts.splice(index, 1);
        renderPurchaseProducts();
        calculatePurchaseTotal();
    }
}

// Renderizar tabla de productos
function renderPurchaseProducts() {
    const tbody = document.getElementById('tblProducts');
    tbody.innerHTML = '';
    
    if (purchaseProducts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">No hay productos agregados</td></tr>';
        return;
    }
    
    purchaseProducts.forEach((product, index) => {
        tbody.innerHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${product.name} (${product.unit})</td>
                <td>S/. ${product.price.toFixed(2)}</td>
                <td>
                    <div class="qty-controls">
                        <button type="button" class="btn btn-sm btn-danger" onclick="changePurchaseQuantity(${index}, -1)">
                            <i class="fas fa-minus"></i>
                        </button>
                        <input type="number" class="form-control form-control-sm" value="${product.quantity}" readonly>
                        <button type="button" class="btn btn-sm btn-success" onclick="changePurchaseQuantity(${index}, 1)">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                </td>
                <td>S/. ${product.igv.toFixed(2)}</td>
                <td>S/. ${product.subtotal.toFixed(2)}</td>
                <td>
                    <button type="button" class="btn btn-danger btn-sm" onclick="removePurchaseProduct(${index})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    });
}

// Calcular totales
function calculatePurchaseTotal() {
    const subtotal = purchaseProducts.reduce((sum, p) => sum + (p.quantity * p.price), 0);
    const igv = subtotal * IGV_RATE;
    const total = subtotal + igv;
    
    document.getElementById('subtotal').textContent = subtotal.toFixed(2);
    document.getElementById('igv').textContent = igv.toFixed(2);
    document.getElementById('total').textContent = total.toFixed(2);
}

// Limpiar formulario de producto
function clearPurchaseForm() {
    document.getElementById('category').value = '';
    document.getElementById('product').value = '';
    document.getElementById('product').innerHTML = '<option value="">Seleccione un producto</option>';
    document.getElementById('quantity').value = '1';
    document.getElementById('price').value = '';
}

// Guardar compra
// Guardar compra
// Guardar compra
function savePurchase() {
    const supplier = document.getElementById('supplier').value;
    const voucherType = document.querySelector('[name="voucher_type"]').value;
    const voucherSeries = document.querySelector('[name="voucher_series"]').value;
    const invoiceNumber = document.querySelector('[name="invoice_number"]').value;
    const purchaseDate = document.getElementById('purchase_date').value;
    const purchaseTime = document.getElementById('purchase_time').value;
    
    // Validaciones
    if (!supplier) {
        alert('Seleccione un proveedor');
        return;
    }
    
    if (!voucherSeries || !invoiceNumber) {
        alert('Complete los datos del comprobante');
        return;
    }
    
    if (!purchaseDate || !purchaseTime) {
        alert('Complete la fecha y hora de compra');
        return;
    }
    
    if (purchaseProducts.length === 0) {
        alert('Debe agregar al menos un producto');
        return;
    }
    
    // Preparar datos
    const formData = new FormData();
    formData.append('csrfmiddlewaretoken', document.querySelector('[name=csrfmiddlewaretoken]').value);
    formData.append('supplier', supplier);
    formData.append('voucher_type', voucherType);
    formData.append('voucher_series', voucherSeries);
    formData.append('invoice_number', invoiceNumber);
    formData.append('purchase_date', purchaseDate);
    formData.append('purchase_time', purchaseTime);
    formData.append('details', JSON.stringify(purchaseProducts));
    
    // Deshabilitar botón
    const btnSave = document.querySelector('button[onclick="savePurchase()"]');
    if (btnSave) {
        btnSave.disabled = true;
        btnSave.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';
    }
    
    // Enviar datos
    fetch(window.location.href, {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert(data.message);
            window.location.href = '/ventas/purchase/list/';  // ← URL CORRECTA
        } else {
            alert('Error: ' + data.message);
            if (btnSave) {
                btnSave.disabled = false;
                btnSave.innerHTML = '<i class="fas fa-save"></i> Guardar Compra';
            }
        }
    })
    .catch(error => {
        alert('Error al guardar: ' + error);
        if (btnSave) {
            btnSave.disabled = false;
            btnSave.innerHTML = '<i class="fas fa-save"></i> Guardar Compra';
        }
    });
}
// Alias para compatibilidad con el HTML
function addProduct() {
    addPurchaseProduct();
}

function changeQuantity(index, delta) {
    changePurchaseQuantity(index, delta);
}

function removeProduct(index) {
    removePurchaseProduct(index);
}