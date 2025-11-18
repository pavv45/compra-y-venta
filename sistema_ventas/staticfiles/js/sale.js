// ===============================
//  VARIABLES GLOBALES
// ===============================
let saleProducts = [];
const IVA_RATE = 0.15;

// ===============================
//  INICIALIZAR EVENTOS
// ===============================
document.addEventListener('DOMContentLoaded', function () {
    const productSelect = document.getElementById('product');

    if (productSelect) {
        productSelect.addEventListener('change', function () {
            const opt = this.options[this.selectedIndex];
            const price = opt.getAttribute('data-price');
            document.getElementById('price').value = price || "";
        });
    }
});

// ===============================
//  AGREGAR PRODUCTO A LA VENTA
// ===============================
function addSaleProduct() {

    const select = document.getElementById('product');
    const productId = select.value;

    if (!productId) return alert("Seleccione un producto");

    const productName = select.options[select.selectedIndex].getAttribute('data-name');
    const stock = parseInt(select.options[select.selectedIndex].getAttribute('data-stock'));
    const qty = parseInt(document.getElementById('quantity').value);
    const price = parseFloat(document.getElementById('price').value);

    if (!qty || qty <= 0) return alert("Ingrese una cantidad válida");
    if (!price || price <= 0) return alert("Ingrese un precio válido");
    if (qty > stock) return alert(`Stock insuficiente. Máximo disponible: ${stock}`);

    if (saleProducts.some(p => p.id == productId))
        return alert("Este producto ya está agregado");

    const subtotal = qty * price;

    saleProducts.push({
        id: productId,
        name: productName,
        quantity: qty,
        price: price,
        subtotal: subtotal
    });

    renderSaleProducts();
    calculateSaleTotals();
    clearSaleForm();
}

// ===============================
//  ELIMINAR PRODUCTO
// ===============================
function removeSaleProduct(index) {
    saleProducts.splice(index, 1);
    renderSaleProducts();
    calculateSaleTotals();
}

// ===============================
//  RENDERIZAR TABLA
// ===============================
function renderSaleProducts() {
    const tbody = document.getElementById('tblProducts');
    tbody.innerHTML = "";

    if (!saleProducts.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center">No hay productos agregados</td>
            </tr>
        `;
        return;
    }

    saleProducts.forEach((p, index) => {

        tbody.innerHTML += `
            <tr>
                <td>${p.name}</td>
                <td>${p.quantity}</td>
                <td>$${p.price.toFixed(2)}</td>
                <td>$${p.subtotal.toFixed(2)}</td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="removeSaleProduct(${index})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    });
}

// ===============================
//  CALCULAR SUBTOTAL, IVA Y TOTAL
// ===============================
function calculateSaleTotals() {
    const subtotal = saleProducts.reduce((sum, p) => sum + p.subtotal, 0);
    const iva = subtotal * IVA_RATE;
    const total = subtotal + iva;

    document.getElementById("subtotal").textContent = subtotal.toFixed(2);
    document.getElementById("iva").textContent = iva.toFixed(2);
    document.getElementById("total").textContent = total.toFixed(2);
}

// ===============================
//  LIMPIAR CAMPOS
// ===============================
function clearSaleForm() {
    document.getElementById('product').value = "";
    document.getElementById('quantity').value = 1;
    document.getElementById('price').value = "";
}

// ===============================
//  GUARDAR VENTA
// ===============================
function saveSale(btn) {

    const customer = document.querySelector('[name="customer"]').value;
    const invoiceNumber = document.querySelector('[name="invoice_number"]').value;

    if (!customer) return alert("Seleccione un cliente");
    if (!invoiceNumber) return alert("Ingrese el número de factura");
    if (!saleProducts.length) return alert("Debe agregar productos");

    const formData = new FormData();
    formData.append('csrfmiddlewaretoken', document.querySelector('[name=csrfmiddlewaretoken]').value);
    formData.append('customer', customer);
    formData.append('invoice_number', invoiceNumber);
    formData.append('details', JSON.stringify(saleProducts));

    // Deshabilitar botón
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';

    fetch(window.location.href, {
        method: "POST",
        body: formData
    })
        .then(res => res.json())
        .then(data => {

            if (data.success) {
                alert(data.message);

                // Preguntar si desea imprimir factura
                if (confirm("¿Desea imprimir la factura?")) {
                    window.open(`/ventas/sale/print/${data.sale_id}/`, "_blank");
                }

                window.location.href = "/ventas/sale/list/";
            } else {
                alert("Error: " + data.message);
                btn.disabled = false;
                btn.innerHTML = '<i class="fas fa-save"></i> Guardar Venta';
            }
        })
        .catch(error => {
            alert("Error: " + error);
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-save"></i> Guardar Venta';
        });
}
