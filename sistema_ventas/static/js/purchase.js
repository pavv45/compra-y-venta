// Variables globales
let purchaseProducts = [];
const IGV_RATE = 0.15;

// Inicializar
document.addEventListener('DOMContentLoaded', function() {
    initializePurchase();
});

// Inicialización general
function initializePurchase() {
    // Establecer fecha y hora
    setCurrentDateTime();

    // Eventos
    document.getElementById('category').addEventListener('change', loadProductsByCategory);
    document.getElementById('product').addEventListener('change', cargarPrecio);
}

// Fecha y hora actual
function setCurrentDateTime() {
    const dateInput = document.getElementById('purchase_date');
    const timeInput = document.getElementById('purchase_time');

    if (dateInput && timeInput) {
        const now = new Date();
        dateInput.value = now.toISOString().slice(0, 10);
        timeInput.value = now.toTimeString().slice(0, 5);
    }
}

/* ===============================
   🚀 CARGAR PRODUCTOS POR CATEGORÍA (DINÁMICO)
================================ */
function loadProductsByCategory() {
    const categoryId = document.getElementById('category').value;
    const productSelect = document.getElementById('product');

    productSelect.innerHTML = `<option value="">Cargando...</option>`;

    if (!categoryId) {
        productSelect.innerHTML = `<option value="">Seleccione un producto</option>`;
        return;
    }

    fetch(`/ventas/api/products/${categoryId}/`)
        .then(res => res.json())
        .then(data => {
            productSelect.innerHTML = `<option value="">Seleccione un producto</option>`;

            if (!data.products || data.products.length === 0) {
                productSelect.innerHTML = `<option value="">No hay productos</option>`;
                return;
            }

            data.products.forEach(p => {
                productSelect.innerHTML += `
                    <option value="${p.id}"
                            data-price="${p.price}"
                            data-name="${p.name}">
                        ${p.name}
                    </option>
                `;
            });
        })
        .catch(err => {
            console.error("Error cargando productos:", err);
            productSelect.innerHTML = `<option value="">Error al cargar</option>`;
        });
}

/* =============================== */

// Cargar precio del producto
function cargarPrecio() {
    const option = this.options[this.selectedIndex];
    document.getElementById('price').value = option.getAttribute('data-price') || "";
}

// Agregar producto
function addProduct() {
    const productSelect = document.getElementById('product');
    const id = productSelect.value;

    if (!id) return alert("Seleccione un producto");

    const name = productSelect.options[productSelect.selectedIndex].getAttribute('data-name');
    const unit = "UND"; // Puedes cambiar si añades unidad desde backend
    const qty = parseInt(document.getElementById('quantity').value);
    const price = parseFloat(document.getElementById('price').value);

    if (qty <= 0 || price <= 0) {
        alert("Cantidad y precio válidos");
        return;
    }

    const subtotal = qty * price;
    const igv = subtotal * IGV_RATE;

    purchaseProducts.push({
        id,
        name,
        unit,
        quantity: qty,
        price,
        igv,
        subtotal: subtotal + igv
    });

    renderPurchaseProducts();
    calculatePurchaseTotal();
}

// Renderizar tabla
function renderPurchaseProducts() {
    const tbody = document.getElementById('tblProducts');
    tbody.innerHTML = "";

    if (purchaseProducts.length === 0) {
        return tbody.innerHTML = `<tr>
            <td colspan="7" class="text-center text-muted">No hay productos agregados</td>
        </tr>`;
    }

    purchaseProducts.forEach((p, i) => {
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

                <td>S/. ${p.igv.toFixed(2)}</td>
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
    const p = purchaseProducts[index];
    p.quantity += delta;

    if (p.quantity <= 0) p.quantity = 1;

    const subtotal = p.quantity * p.price;
    p.igv = subtotal * IGV_RATE;
    p.subtotal = subtotal + p.igv;

    renderPurchaseProducts();
    calculatePurchaseTotal();
}

// Eliminar producto
function removeProduct(index) {
    purchaseProducts.splice(index, 1);
    renderPurchaseProducts();
    calculatePurchaseTotal();
}

// Totales
function calculatePurchaseTotal() {
    let subtotal = 0;
    purchaseProducts.forEach(p => subtotal += (p.quantity * p.price));

    const igv = subtotal * IGV_RATE;
    const total = subtotal + igv;

    document.getElementById("subtotal").innerText = subtotal.toFixed(2);
    document.getElementById("igv").innerText = igv.toFixed(2);
    document.getElementById("total").innerText = total.toFixed(2);
}

// Guardar compra

async function savePurchase() {
    try {
        // INICIAR TRANSACCIÓN
        transactionManager.begin('COMPRA');

        // PASO 1: Validar productos
        transactionManager.addStep('Validar productos', { count: purchaseProducts.length });
        if (purchaseProducts.length === 0) {
            throw new Error("Debe agregar productos");
        }

        // PASO 2: Validar proveedor
        const supplier = document.getElementById('supplier').value;
        transactionManager.addStep('Validar proveedor', { supplierId: supplier });
        if (!supplier) {
            throw new Error("Seleccione un proveedor");
        }

        // PASO 3: Validar comprobante
        const voucherSeries = document.querySelector('[name="voucher_series"]').value;
        const invoiceNumber = document.querySelector('[name="invoice_number"]').value;
        transactionManager.addStep('Validar comprobante', {
            series: voucherSeries,
            number: invoiceNumber
        });
        if (!voucherSeries || !invoiceNumber) {
            throw new Error("Complete los datos del comprobante");
        }

        // PASO 4: Validar fecha y hora
        const purchaseDate = document.getElementById('purchase_date').value;
        const purchaseTime = document.getElementById('purchase_time').value;
        transactionManager.addStep('Validar fecha/hora', {
            date: purchaseDate,
            time: purchaseTime
        });
        if (!purchaseDate || !purchaseTime) {
            throw new Error("Complete la fecha y hora de compra");
        }

        // PASO 5: Validar precios y cantidades
        transactionManager.addStep('Validar precios y cantidades', null);
        for (let product of purchaseProducts) {
            if (product.quantity <= 0) {
                throw new Error(`Cantidad inválida para ${product.name}`);
            }
            if (product.price <= 0) {
                throw new Error(`Precio inválido para ${product.name}`);
            }
        }

        // PASO 6: Calcular totales
        transactionManager.addStep('Calcular totales', null);
        const subtotal = purchaseProducts.reduce((sum, p) => sum + (p.quantity * p.price), 0);
        const igv = subtotal * IGV_RATE;
        const total = subtotal + igv;

        transactionManager.addStep('Totales calculados', {
            subtotal: subtotal.toFixed(2),
            igv: igv.toFixed(2),
            total: total.toFixed(2)
        });

        // PASO 7: Preparar datos
        transactionManager.addStep('Preparar datos para envío', null);
        const formData = new FormData();
        formData.append('csrfmiddlewaretoken', document.querySelector('[name=csrfmiddlewaretoken]').value);
        formData.append('supplier', supplier);
        formData.append('voucher_type', document.querySelector('[name="voucher_type"]').value);
        formData.append('voucher_series', voucherSeries);
        formData.append('invoice_number', invoiceNumber);
        formData.append('purchase_date', purchaseDate);
        formData.append('purchase_time', purchaseTime);
        formData.append('details', JSON.stringify(purchaseProducts));

        // Deshabilitar botón durante transacción
        const btnSave = document.querySelector('button[onclick="savePurchase()"]');
        if (btnSave) {
            btnSave.disabled = true;
            btnSave.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando transacción...';
        }

        // PASO 8: COMMIT - Enviar al servidor
        const result = await transactionManager.commit(window.location.href, formData);

        // ÉXITO - TRANSACCIÓN COMPLETADA
        alert(result.message);
        window.location.href = "/ventas/purchase/list/";

    } catch (error) {
        // ROLLBACK AUTOMÁTICO
        alert("Error en la transacción: " + error.message);
        console.error('Error detallado:', error);

        // Rehabilitar botón
        const btnSave = document.querySelector('button[onclick="savePurchase()"]');
        if (btnSave) {
            btnSave.disabled = false;
            btnSave.innerHTML = '<i class="fas fa-save"></i> Guardar Compra';
        }
    }
}