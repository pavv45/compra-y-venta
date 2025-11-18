// ===============================
//  VARIABLES GLOBALES
// ===============================
let transferProducts = [];

// ===============================
//  AGREGAR PRODUCTO A TRANSFERENCIA
// ===============================
function addTransferProduct() {

    const select = document.getElementById('product');
    const productId = select.value;

    if (!productId) return alert("Seleccione un producto");

    const productName = select.options[select.selectedIndex].getAttribute('data-name');
    const stock = parseInt(select.options[select.selectedIndex].getAttribute('data-stock'));
    const qty = parseInt(document.getElementById('quantity').value);

    if (!qty || qty <= 0) return alert("Ingrese una cantidad válida");
    if (qty > stock) return alert(`Stock insuficiente (Máx: ${stock})`);

    if (transferProducts.some(p => p.id == productId))
        return alert("Este producto ya está agregado");

    transferProducts.push({
        id: productId,
        name: productName,
        quantity: qty
    });

    renderTransferProducts();
    clearTransferForm();
}

// ===============================
//  ELIMINAR PRODUCTO
// ===============================
function removeTransferProduct(index) {
    transferProducts.splice(index, 1);
    renderTransferProducts();
}

// ===============================
//  RENDERIZAR TABLA
// ===============================
function renderTransferProducts() {

    const tbody = document.getElementById('tblProducts');
    tbody.innerHTML = "";

    if (!transferProducts.length) {
        tbody.innerHTML = `<tr><td colspan="3" class="text-center">No hay productos agregados</td></tr>`;
        return;
    }

    transferProducts.forEach((p, index) => {

        tbody.innerHTML += `
            <tr>
                <td>${p.name}</td>
                <td>${p.quantity}</td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="removeTransferProduct(${index})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    });
}

// ===============================
//  LIMPIAR CAMPOS
// ===============================
function clearTransferForm() {
    document.getElementById('product').value = "";
    document.getElementById('quantity').value = 1;
}

// ===============================
//  GUARDAR TRANSFERENCIA
// ===============================
function saveTransfer(btn) {

    const origin = document.querySelector('[name="origin"]').value;
    const destination = document.querySelector('[name="destination"]').value;
    const observations = document.querySelector('[name="observations"]').value;

    if (!origin) return alert("Ingrese bodega de origen");
    if (!destination) return alert("Ingrese bodega de destino");
    if (!transferProducts.length) return alert("Debe agregar productos");

    const formData = new FormData();
    formData.append('csrfmiddlewaretoken', document.querySelector('[name=csrfmiddlewaretoken]').value);
    formData.append('origin', origin);
    formData.append('destination', destination);
    formData.append('observations', observations);
    formData.append('details', JSON.stringify(transferProducts));

    // DESHABILITAR BOTÓN
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';

    fetch(window.location.href, {
        method: 'POST',
        body: formData
    })
        .then(res => res.json())
        .then(data => {

            if (data.success) {
                alert(data.message);
                window.location.href = "/ventas/transfer/list/";
            }

            else {
                alert("Error: " + data.message);
                btn.disabled = false;
                btn.innerHTML = '<i class="fas fa-save"></i> Guardar Transferencia';
            }

        })
        .catch(err => {
            alert('Error: ' + err);
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-save"></i> Guardar Transferencia';
        });
}
