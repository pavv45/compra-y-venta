// Variables globales
let saleProducts = [];
const IVA_RATE = 0.15;

// Inicializar
document.addEventListener('DOMContentLoaded', function() {
    initializeSale();
});

// Inicialización general
function initializeSale() {
    console.log('Sale.js iniciado');

    // Eventos
    document.getElementById('category').addEventListener('change', loadProductsByCategory);
    document.getElementById('product').addEventListener('change', cargarDatosProducto);
}


// Importar el transaction manager (asegúrate de cargarlo primero en el HTML)

// Guardar venta CON TRANSACCIÓN
async function saveSale() {
    try {
        // INICIAR TRANSACCIÓN
        transactionManager.begin('VENTA');

        // PASO 1: Validar productos
        transactionManager.addStep('Validar productos', { count: saleProducts.length });
        if (saleProducts.length === 0) {
            throw new Error("Debe agregar productos");
        }

        // PASO 2: Validar cliente
        const customer = document.getElementById('customer').value;
        transactionManager.addStep('Validar cliente', { customerId: customer });
        if (!customer) {
            throw new Error("Seleccione un cliente");
        }

        // PASO 3: Validar comprobante
        const voucherSeries = document.querySelector('[name="voucher_series"]').value;
        const invoiceNumber = document.querySelector('[name="invoice_number"]').value;
        transactionManager.addStep('Validar comprobante', { series: voucherSeries, number: invoiceNumber });
        if (!voucherSeries || !invoiceNumber) {
            throw new Error("Complete los datos del comprobante");
        }

        // PASO 4: Validar stock de todos los productos
        transactionManager.addStep('Validar stock', null);
        for (let product of saleProducts) {
            if (product.quantity > product.stock) {
                throw new Error(`Stock insuficiente para ${product.name}`);
            }
        }

        // PASO 5: Preparar datos
        transactionManager.addStep('Preparar datos', null);
        const formData = new FormData();
        formData.append('csrfmiddlewaretoken', document.querySelector('[name=csrfmiddlewaretoken]').value);
        formData.append('customer', customer);
        formData.append('voucher_type', document.querySelector('[name="voucher_type"]').value);
        formData.append('voucher_series', voucherSeries);
        formData.append('invoice_number', invoiceNumber);
        formData.append('details', JSON.stringify(saleProducts));

        // PASO 6: COMMIT - Enviar al servidor
        const result = await transactionManager.commit(window.location.href, formData);

        // ÉXITO
        alert(result.message);

        if (confirm("¿Desea imprimir la factura?")) {
            window.open(`/ventas/sale/print/${result.sale_id}/`, "_blank");
        }

        window.location.href = "/ventas/sale/list/";

    } catch (error) {
        // ROLLBACK AUTOMÁTICO
        alert("Error en la transacción: " + error.message);
        console.error('Error detallado:', error);
    }
}




/* ===============================
   CARGAR PRODUCTOS POR CATEGORÍA (DINÁMICO)
================================ */
function loadProductsByCategory() {
    const categoryId = document.getElementById('category').value;
    const productSelect = document.getElementById('product');
    const stockInput = document.getElementById('stock');
    const priceInput = document.getElementById('price');

    productSelect.innerHTML = `<option value="">Cargando...</option>`;
    stockInput.value = '';
    priceInput.value = '';

    if (!categoryId) {
        productSelect.innerHTML = `<option value="">Seleccione un producto</option>`;
        return;
    }

    fetch(`/ventas/api/products-sale/${categoryId}/`)
        .then(res => res.json())
        .then(data => {
            productSelect.innerHTML = `<option value="">Seleccione un producto</option>`;

            if (!data.products || data.products.length === 0) {
                productSelect.innerHTML = `<option value="">No hay productos con stock</option>`;
                return;
            }

            data.products.forEach(p => {
                productSelect.innerHTML += `
                    <option value="${p.id}"
                            data-price="${p.price}"
                            data-stock="${p.stock}"
                            data-name="${p.name}"
                            data-unit="${p.unit}">
                        ${p.name} (${p.unit}) - Stock: ${p.stock}
                    </option>
                `;
            });
        })
        .catch(err => {
            console.error("Error cargando productos:", err);
            productSelect.innerHTML = `<option value="">Error al cargar</option>`;
        });
}

// Cargar precio y stock del producto
function cargarDatosProducto() {
    const option = this.options[this.selectedIndex];
    const price = option.getAttribute('data-price');
    const stock = option.getAttribute('data-stock');

    document.getElementById('price').value = price || "";
    document.getElementById('stock').value = stock || "";
}

// Agregar producto
function addProduct() {
    const productSelect = document.getElementById('product');
    const id = productSelect.value;

    if (!id) return alert("Seleccione un producto");

    const option = productSelect.options[productSelect.selectedIndex];
    const name = option.getAttribute('data-name');
    const unit = option.getAttribute('data-unit');
    const stock = parseInt(option.getAttribute('data-stock'));
    const price = parseFloat(document.getElementById('price').value);
    const qty = 1; // Siempre empieza en 1

    if (price <= 0) {
        alert("Precio inválido");
        return;
    }

    if (stock <= 0) {
        alert("Producto sin stock");
        return;
    }

    // Verificar si ya existe
    if (saleProducts.some(p => p.id === id)) {
        return alert("Producto ya agregado. Use + y - para cambiar cantidad");
    }

    const subtotal = qty * price;
    const iva = subtotal * IVA_RATE;

    saleProducts.push({
        id,
        name,
        unit,
        quantity: qty,
        price,
        stock,
        iva,
        subtotal: subtotal + iva
    });

    renderSaleProducts();
    calculateSaleTotal();
    clearForm();
}

// Renderizar tabla
function renderSaleProducts() {
    const tbody = document.getElementById('tblProducts');
    tbody.innerHTML = "";

    if (saleProducts.length === 0) {
        return tbody.innerHTML = `<tr>
            <td colspan="7" class="text-center text-muted">No hay productos agregados</td>
        </tr>`;
    }

    saleProducts.forEach((p, i) => {
        tbody.innerHTML += `
            <tr>
                <td>${i + 1}</td>
                <td>${p.name} (${p.unit})</td>
                <td>S/. ${p.price.toFixed(2)}</td>

                <td>
                    <div class="qty-controls">
                        <button type="button" class="btn btn-sm btn-danger" onclick="changeQuantity(${i}, -1)">
                            <i class="fas fa-minus"></i>
                        </button>
                        <input type="number" class="form-control form-control-sm" value="${p.quantity}" readonly>
                        <button type="button" class="btn btn-sm btn-success" onclick="changeQuantity(${i}, 1)">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                </td>

                <td>S/. ${p.iva.toFixed(2)}</td>
                <td>S/. ${p.subtotal.toFixed(2)}</td>

                <td>
                    <button class="btn btn-danger btn-sm" onclick="removeProduct(${i})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>`;
    });
}

// Cambiar cantidad
function changeQuantity(index, delta) {
    const p = saleProducts[index];
    p.quantity += delta;

    if (p.quantity <= 0) p.quantity = 1;

    // No permitir más que el stock
    if (p.quantity > p.stock) {
        alert(`Stock insuficiente. Máximo: ${p.stock}`);
        p.quantity = p.stock;
    }

    const subtotal = p.quantity * p.price;
    p.iva = subtotal * IVA_RATE;
    p.subtotal = subtotal + p.iva;

    renderSaleProducts();
    calculateSaleTotal();
}

// Eliminar producto
function removeProduct(index) {
    if (confirm('¿Eliminar producto?')) {
        saleProducts.splice(index, 1);
        renderSaleProducts();
        calculateSaleTotal();
    }
}

// Totales
function calculateSaleTotal() {
    let subtotal = 0;
    saleProducts.forEach(p => subtotal += (p.quantity * p.price));

    const iva = subtotal * IVA_RATE;
    const total = subtotal + iva;

    document.getElementById("subtotal").innerText = subtotal.toFixed(2);
    document.getElementById("iva").innerText = iva.toFixed(2);
    document.getElementById("total").innerText = total.toFixed(2);
}

// Limpiar formulario
function clearForm() {
    document.getElementById('category').value = '';
    document.getElementById('product').innerHTML = '<option value="">Seleccione una categoría primero</option>';
    document.getElementById('price').value = '';
    document.getElementById('stock').value = '';
}

// Guardar venta
function saveSale() {
    if (saleProducts.length === 0) {
        return alert("Debe agregar productos");
    }

    const formData = new FormData();
    formData.append('csrfmiddlewaretoken', document.querySelector('[name=csrfmiddlewaretoken]').value);
    formData.append('customer', document.getElementById('customer').value);
    formData.append('voucher_type', document.querySelector('[name="voucher_type"]').value);
    formData.append('voucher_series', document.querySelector('[name="voucher_series"]').value);
    formData.append('invoice_number', document.querySelector('[name="invoice_number"]').value);
    formData.append('details', JSON.stringify(saleProducts));

    fetch(window.location.href, {
        method: "POST",
        body: formData
    })
    .then(r => r.json())
    .then(data => {
        if (data.success) {
            alert(data.message);

            if (confirm("¿Desea imprimir la factura?")) {
                window.open(`/ventas/sale/print/${data.sale_id}/`, "_blank");
            }

            window.location.href = "/ventas/sale/list/";
        } else {
            alert("Error: " + data.message);
        }
    });
}