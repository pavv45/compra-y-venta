// Variables globales para ventas
let saleProducts = [];
const IVA_RATE = 0.15; // 15% IVA
let allProducts = [];

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    initializeSale();
});

function initializeSale() {
    console.log('Inicializando venta...');
    console.log('Total productos disponibles:', allProducts.length);
    
    // Event listener para cambio de categoría
    const categorySelect = document.getElementById('category');
    if (categorySelect) {
        categorySelect.addEventListener('change', filterProductsByCategory);
        console.log('Event listener de categoría agregado');
    }
    
    // Event listener para cambio de producto
    const productSelect = document.getElementById('product');
    if (productSelect) {
        productSelect.addEventListener('change', loadProductData);
        console.log('Event listener de producto agregado');
    }
}
// Filtrar productos por categoría
// Filtrar productos por categoría
function filterProductsByCategory() {
    const categoryId = parseInt(this.value);
    const productSelect = document.getElementById('product');
    
    console.log('Categoría seleccionada ID:', categoryId);
    
    productSelect.innerHTML = '<option value="">Seleccione un producto</option>';
    
    // Limpiar campos
    document.getElementById('price').value = '';
    document.getElementById('stock').value = '';
    
    let filteredProducts = [];
    
    if (categoryId) {
        // Filtrar por categoría
        filteredProducts = allProducts.filter(p => p.category_id === categoryId);
        console.log('Productos filtrados por categoría:', filteredProducts.length);
    } else {
        // Mostrar todos
        filteredProducts = allProducts;
        console.log('Mostrando todos los productos:', filteredProducts.length);
    }
    
    // Agregar productos al select
    filteredProducts.forEach(product => {
        const option = document.createElement('option');
        option.value = product.id;
        option.setAttribute('data-name', product.name);
        option.setAttribute('data-price', product.price);
        option.setAttribute('data-stock', product.stock);
        option.setAttribute('data-unit', product.unit);
        option.textContent = `${product.name} (${product.unit}) - Stock: ${product.stock}`;
        productSelect.appendChild(option);
    });
    
    console.log('Opciones agregadas al select:', productSelect.options.length - 1);
}
// Cargar datos del producto (precio y stock)
// Cargar datos del producto (precio y stock)
function loadProductData() {
    const selectedOption = this.options[this.selectedIndex];
    
    if (this.value === '') {
        document.getElementById('price').value = '';
        document.getElementById('stock').value = '';
        return;
    }
    
    const price = selectedOption.getAttribute('data-price');
    const stock = selectedOption.getAttribute('data-stock');
    
    console.log('Producto seleccionado:');
    console.log('  - Precio:', price);
    console.log('  - Stock:', stock);
    
    document.getElementById('price').value = price || '';
    document.getElementById('stock').value = stock || '';
}
// Agregar producto a la venta
function addSaleProduct() {
    const productSelect = document.getElementById('product');
    const productId = productSelect.value;
    const productName = productSelect.options[productSelect.selectedIndex].getAttribute('data-name');
    const productUnit = productSelect.options[productSelect.selectedIndex].getAttribute('data-unit');
    const stock = parseInt(productSelect.options[productSelect.selectedIndex].getAttribute('data-stock'));
    const quantity = 1; // Siempre empieza en 1
    const price = parseFloat(document.getElementById('price').value);
    
    // Validaciones
    if (!productId) {
        alert('Seleccione un producto');
        return;
    }
    
    if (!price || price <= 0) {
        alert('El producto no tiene precio válido');
        return;
    }
    
    if (stock <= 0) {
        alert('El producto no tiene stock disponible');
        return;
    }
    
    // Verificar si el producto ya existe
    const exists = saleProducts.find(p => p.id == productId);
    if (exists) {
        alert('El producto ya está agregado. Use los botones + y - para cambiar la cantidad.');
        return;
    }
    
    const subtotal = quantity * price;
    const igv = subtotal * IVA_RATE;
    const total = subtotal + igv;
    
    // Agregar producto
    saleProducts.push({
        id: productId,
        name: productName,
        unit: productUnit,
        quantity: quantity,
        price: price,
        stock: stock,
        igv: igv,
        subtotal: total
    });
    
    renderSaleProducts();
    calculateSaleTotal();
    clearSaleForm();
}

// Cambiar cantidad con botones + y -
function changeSaleQuantity(index, delta) {
    saleProducts[index].quantity += delta;
    
    // No permitir cantidad menor a 1
    if (saleProducts[index].quantity <= 0) {
        saleProducts[index].quantity = 1;
    }
    
    // No permitir cantidad mayor al stock
    if (saleProducts[index].quantity > saleProducts[index].stock) {
        alert(`Stock insuficiente. Stock disponible: ${saleProducts[index].stock}`);
        saleProducts[index].quantity = saleProducts[index].stock;
    }
    
    // Recalcular subtotal e IVA
    const subtotal = saleProducts[index].quantity * saleProducts[index].price;
    saleProducts[index].igv = subtotal * IVA_RATE;
    saleProducts[index].subtotal = subtotal + saleProducts[index].igv;
    
    renderSaleProducts();
    calculateSaleTotal();
}

// Eliminar producto de la venta
function removeSaleProduct(index) {
    if (confirm('¿Está seguro de eliminar este producto?')) {
        saleProducts.splice(index, 1);
        renderSaleProducts();
        calculateSaleTotal();
    }
}

// Renderizar tabla de productos
function renderSaleProducts() {
    const tbody = document.getElementById('tblProducts');
    tbody.innerHTML = '';
    
    if (saleProducts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">No hay productos agregados</td></tr>';
        return;
    }
    
    saleProducts.forEach((product, index) => {
        tbody.innerHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${product.name} (${product.unit})</td>
                <td>S/. ${product.price.toFixed(2)}</td>
                <td>
                    <div class="qty-controls">
                        <button type="button" class="btn btn-sm btn-danger" onclick="changeSaleQuantity(${index}, -1)">
                            <i class="fas fa-minus"></i>
                        </button>
                        <input type="number" class="form-control form-control-sm" value="${product.quantity}" readonly>
                        <button type="button" class="btn btn-sm btn-success" onclick="changeSaleQuantity(${index}, 1)">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                </td>
                <td>S/. ${product.igv.toFixed(2)}</td>
                <td>S/. ${product.subtotal.toFixed(2)}</td>
                <td>
                    <button type="button" class="btn btn-danger btn-sm" onclick="removeSaleProduct(${index})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    });
}

// Calcular totales (subtotal, IVA, total)
function calculateSaleTotal() {
    const subtotal = saleProducts.reduce((sum, p) => sum + (p.quantity * p.price), 0);
    const iva = subtotal * IVA_RATE;
    const total = subtotal + iva;
    
    document.getElementById('subtotal').textContent = subtotal.toFixed(2);
    document.getElementById('iva').textContent = iva.toFixed(2);
    document.getElementById('total').textContent = total.toFixed(2);
}

// Limpiar formulario de producto
function clearSaleForm() {
    document.getElementById('category').value = '';
    document.getElementById('product').value = '';
    document.getElementById('product').innerHTML = '<option value="">Seleccione un producto</option>';
    document.getElementById('price').value = '';
    document.getElementById('stock').value = '';
}

// Guardar venta
function saveSale() {
    const customer = document.getElementById('customer').value;
    const voucherType = document.querySelector('[name="voucher_type"]').value;
    const voucherSeries = document.querySelector('[name="voucher_series"]').value;
    const invoiceNumber = document.querySelector('[name="invoice_number"]').value;
    
    // Validaciones
    if (!customer) {
        alert('Seleccione un cliente');
        return;
    }
    
    if (!voucherSeries || !invoiceNumber) {
        alert('Complete los datos del comprobante');
        return;
    }
    
    if (saleProducts.length === 0) {
        alert('Debe agregar al menos un producto');
        return;
    }
    
    // Preparar datos
    const formData = new FormData();
    formData.append('csrfmiddlewaretoken', document.querySelector('[name=csrfmiddlewaretoken]').value);
    formData.append('customer', customer);
    formData.append('voucher_type', voucherType);
    formData.append('voucher_series', voucherSeries);
    formData.append('invoice_number', invoiceNumber);
    formData.append('details', JSON.stringify(saleProducts));
    
    // Deshabilitar botón
    const btnSave = document.querySelector('button[onclick="saveSale()"]');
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
            
            // Preguntar si desea imprimir
            if (confirm('¿Desea imprimir la factura?')) {
                window.open(`/ventas/sale/print/${data.sale_id}/`, '_blank');
            }
            
            window.location.href = '/ventas/sale/list/';
        } else {
            alert('Error: ' + data.message);
            if (btnSave) {
                btnSave.disabled = false;
                btnSave.innerHTML = '<i class="fas fa-save"></i> Guardar Venta';
            }
        }
    })
    .catch(error => {
        alert('Error al guardar: ' + error);
        if (btnSave) {
            btnSave.disabled = false;
            btnSave.innerHTML = '<i class="fas fa-save"></i> Guardar Venta';
        }
    });
}

// Alias para compatibilidad
function addProduct() {
    addSaleProduct();
}

function changeQuantity(index, delta) {
    changeSaleQuantity(index, delta);
}

function removeProduct(index) {
    removeSaleProduct(index);
}