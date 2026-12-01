
/* =====================================
   SIPESTA - JAVASCRIPT
===================================== */

// DATA PRODUK SIMULASI
const PRODUCT = {
    name: "Seragam Olahraga SMP Kristen Tomohon",
    price: 150000
};

// BATAS JUMLAH SEMENTARA
const MAX_QUANTITY = 3;

// FORMAT RUPIAH
function formatRupiah(number) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(number);
}

// AMBIL KERANJANG
function getCart() {
    return JSON.parse(localStorage.getItem("sipestaCart")) || [];
}

// SIMPAN KERANJANG
function saveCart(cart) {
    localStorage.setItem("sipestaCart", JSON.stringify(cart));
    updateCartCount();
}

// JUMLAH TOTAL BARANG
function getTotalQuantity(cart) {
    return cart.reduce((total, item) => total + item.quantity, 0);
}

// UPDATE JUMLAH DI NAVBAR
function updateCartCount() {
    const countElement = document.getElementById("cart-count");

    if (!countElement) return;

    countElement.textContent = getTotalQuantity(getCart());
}

// PILIH UKURAN
document.querySelectorAll(".size-option").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".size-option").forEach(item => {
            item.classList.remove("selected");
        });

        button.classList.add("selected");

        const sizeInput = document.getElementById("selected-size");

        if (sizeInput) {
            sizeInput.value = button.dataset.size;
        }
    });
});

// TAMBAH KE KERANJANG
function addToCart() {
    const sizeInput = document.getElementById("selected-size");
    const quantityInput = document.getElementById("product-quantity");
    const message = document.getElementById("product-message");

    if (!sizeInput || !sizeInput.value) {
        showMessage(message, "Silakan pilih ukuran seragam terlebih dahulu.", "error");
        return;
    }

    const size = sizeInput.value;
    const quantity = Number(quantityInput.value);

    if (!Number.isInteger(quantity) || quantity < 1) {
        showMessage(message, "Jumlah pesanan tidak valid.", "error");
        return;
    }

    const cart = getCart();
    const existing = cart.find(item => item.size === size);
    const currentQuantity = existing ? existing.quantity : 0;

    if (getTotalQuantity(cart) + quantity > MAX_QUANTITY) {
        showMessage(message, `Jumlah pesanan sementara dibatasi maksimal ${MAX_QUANTITY} potong.`, "error");
        return;
    }

    if (existing) {
        existing.quantity += quantity;
    } else {
        cart.push({
            name: PRODUCT.name,
            size: size,
            quantity: quantity,
            price: PRODUCT.price
        });
    }

    saveCart(cart);

    showMessage(message, "Seragam berhasil ditambahkan ke keranjang.", "success");
}

// TAMPILKAN PESAN
function showMessage(element, text, type) {
    if (!element) return;

    element.textContent = text;
    element.className = "message " + type;
}

// RENDER KERANJANG
function renderCart() {
    const cartContainer = document.getElementById("cart-list");
    const subtotalElement = document.getElementById("cart-subtotal");
    const totalElement = document.getElementById("cart-total");
    const emptyState = document.getElementById("empty-cart");

    if (!cartContainer) return;

    const cart = getCart();

    cartContainer.innerHTML = "";

    if (cart.length === 0) {
        if (emptyState) emptyState.style.display = "block";
        if (subtotalElement) subtotalElement.textContent = formatRupiah(0);
        if (totalElement) totalElement.textContent = formatRupiah(0);
        return;
    }

    if (emptyState) emptyState.style.display = "none";

    cart.forEach((item, index) => {
        const itemElement = document.createElement("div");

        itemElement.className = "cart-item";

        itemElement.innerHTML = `
            <div>
                <h3>${item.name}</h3>
                <p>Ukuran: ${item.size}</p>
                <p>Harga: ${formatRupiah(item.price)}</p>
                <div class="quantity-control">
                    <button type="button" onclick="changeQuantity(${index}, -1)">−</button>
                    <strong>${item.quantity}</strong>
                    <button type="button" onclick="changeQuantity(${index}, 1)">+</button>
                </div>
            </div>

            <div>
                <strong>${formatRupiah(item.price * item.quantity)}</strong>
                <br><br>
                <button class="btn btn-danger" onclick="removeItem(${index})">
                    Hapus
                </button>
            </div>
        `;

        cartContainer.appendChild(itemElement);
    });

    const subtotal = cart.reduce((sum, item) => {
        return sum + item.price * item.quantity;
    }, 0);

    if (subtotalElement) subtotalElement.textContent = formatRupiah(subtotal);
    if (totalElement) totalElement.textContent = formatRupiah(subtotal);
}

// UBAH JUMLAH
function changeQuantity(index, change) {
    const cart = getCart();

    if (!cart[index]) return;

    const newQuantity = cart[index].quantity + change;
    const currentTotal = getTotalQuantity(cart);
    const newTotal = currentTotal + change;

    if (newQuantity < 1) return;

    if (newTotal > MAX_QUANTITY) {
        alert(`Jumlah pesanan sementara maksimal ${MAX_QUANTITY} potong.`);
        return;
    }

    cart[index].quantity = newQuantity;

    saveCart(cart);
    renderCart();
}

// HAPUS PRODUK
function removeItem(index) {
    const cart = getCart();

    cart.splice(index, 1);

    saveCart(cart);
    renderCart();
}

// RINGKASAN PESANAN
function getOrderSummary() {
    const cart = getCart();

    const total = cart.reduce((sum, item) => {
        return sum + item.price * item.quantity;
    }, 0);

    return { cart, total };
}

// TAMPILKAN RINGKASAN CHECKOUT
function renderCheckout() {
    const summaryElement = document.getElementById("checkout-summary");

    if (!summaryElement) return;

    const { cart, total } = getOrderSummary();

    summaryElement.innerHTML = "";

    if (cart.length === 0) {
        summaryElement.textContent = "Keranjang masih kosong.";
        return;
    }

    cart.forEach(item => {
        const row = document.createElement("p");

        row.textContent =
            `${item.name} - Ukuran ${item.size} - ${item.quantity} pcs`;

        summaryElement.appendChild(row);
    });

    const totalElement = document.getElementById("checkout-total");

    if (totalElement) {
        totalElement.textContent = formatRupiah(total);
    }
}

// PROSES FORMULIR DAN WHATSAPP
function sendOrder() {
    const name = document.getElementById("student-name")?.value.trim();
    const studentClass = document.getElementById("student-class")?.value;
    const parent = document.getElementById("parent-name")?.value.trim();
    const phone = document.getElementById("phone-number")?.value.trim();
    const message = document.getElementById("checkout-message");

    const { cart, total } = getOrderSummary();

    if (cart.length === 0) {
        showMessage(message, "Keranjang masih kosong. Silakan pilih produk terlebih dahulu.", "error");
        return;
    }

    if (!name || !studentClass || !parent || !phone) {
        showMessage(message, "Mohon lengkapi semua data pemesanan.", "error");
        return;
    }

    if (!/^[0-9+\-\s]{8,16}$/.test(phone)) {
        showMessage(message, "Nomor HP tidak valid.", "error");
        return;
    }

    let orderText = `Halo, saya ingin memesan seragam olahraga melalui SIPESTA.\n\n`;
    orderText += `Nama Siswa: ${name}\n`;
    orderText += `Kelas: ${studentClass}\n`;
    orderText += `Nama Orang Tua: ${parent}\n`;
    orderText += `Nomor HP: ${phone}\n\n`;
    orderText += `Detail Pesanan:\n`;

    cart.forEach((item, index) => {
        orderText += `${index + 1}. ${item.name}\n`;
        orderText += `   Ukuran: ${item.size}\n`;
        orderText += `   Jumlah: ${item.quantity}\n`;
        orderText += `   Harga: ${formatRupiah(item.price * item.quantity)}\n`;
    });

    orderText += `\nTotal Simulasi: ${formatRupiah(total)}\n`;
    orderText += `\nCatatan: Harga merupakan data simulasi prototipe SIPESTA. Mohon konfirmasi kepada pihak sekolah.`;

    const whatsappURL =
        "https://wa.me/?text=" + encodeURIComponent(orderText);

    window.open(whatsappURL, "_blank");
}

// JALANKAN FUNGSI SESUAI HALAMAN
document.addEventListener("DOMContentLoaded", () => {
    updateCartCount();
    renderCart();
    renderCheckout();
});
