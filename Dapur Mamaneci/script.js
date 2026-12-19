(() => {
    const whatsappNumber = "6289664382479";

    function sendWhatsAppMessage(message) {
        if (!/^\d{10,15}$/.test(whatsappNumber)) {
            window.alert("Isi nomor WhatsApp tujuan di konstanta whatsappNumber pada script.js.");
            return;
        }

        const normalizedMessage = message.normalize("NFC");
        const url = `https://api.whatsapp.com/send?phone=${whatsappNumber}&text=${encodeURIComponent(normalizedMessage)}`;
        window.location.href = url;
    }

    function getProductDetails(card) {
        const name = card.querySelector("h2").textContent.trim();
        const quantityInput = card.querySelector(".jumlah-rekomendasi");
        const parsedQuantity = Number.parseInt(quantityInput.value, 10);
        const quantity = Number.isFinite(parsedQuantity) ? Math.max(0, parsedQuantity) : 0;
        const unitPrice = Number.parseInt(
            card.querySelector(".harga-produk").textContent.replace(/\D/g, ""),
            10
        );

        return { name, quantity, quantityInput, unitPrice };
    }

    function formatCurrency(amount) {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0
        }).format(amount);
    }

    function updateOrderTotal() {
        const products = new Map();
        document.querySelectorAll(".rekomendasi, .menu-item").forEach((card) => {
            const product = getProductDetails(card);
            if (product.quantity > 0) {
                const current = products.get(product.name);
                products.set(product.name, {
                    quantity: Math.max(current ? current.quantity : 0, product.quantity),
                    unitPrice: product.unitPrice
                });
            }
        });

        const total = Array.from(products.values()).reduce(
            (sum, product) => sum + product.quantity * product.unitPrice,
            0
        );
        document.querySelector("#total-harga").textContent = formatCurrency(total);
    }

    function getBuyerDetails() {
        const nameInput = document.querySelector("#nama-pembeli");
        const addressInput = document.querySelector("#alamat-pembeli");
        const name = nameInput.value.trim();
        const address = addressInput.value.trim();

        if (!name || !address) {
            window.alert("Isi nama dan alamat pembeli terlebih dahulu.");
            (!name ? nameInput : addressInput).focus();
            return null;
        }

        return { name, address };
    }

    function createOrderMessage(buyer, orderLines, total) {
        return `Halo Dapur Mamaneci  \u{1F917}\nNama      : ${buyer.name}\nAlamat    : ${buyer.address}\n\nsaya ingin memesan :\n${orderLines.join("\n")}\n\nTotal harga  : ${formatCurrency(total)}\nOngkir          :\nTotal bayar  :\n\nNo. Rek BCA 4760437404\na.n Deasi Afriyenti\n\nTerimakasih  \u{1F64F}`;
    }

    function requireBuyerConfirmation() {
        const confirmButton = document.querySelector(".btn-konfirmasi-data");
        if (confirmButton.getAttribute("aria-pressed") !== "true") {
            window.alert("Tekan tombol Data sudah benar sebelum melanjutkan pesanan.");
            confirmButton.focus();
            return false;
        }

        return true;
    }

    function orderProduct(card) {
        if (!requireBuyerConfirmation()) {
            return;
        }

        const product = getProductDetails(card);
        if (product.quantity < 1) {
            window.alert("Pilih jumlah produk terlebih dahulu.");
            product.quantityInput.focus();
            return;
        }

        const buyer = getBuyerDetails();
        if (!buyer) {
            return;
        }

        sendWhatsAppMessage(
            createOrderMessage(
                buyer,
                [`- ${product.name}: ${product.quantity} pcs`],
                product.unitPrice * product.quantity
            )
        );
    }

    function orderSelectedProducts() {
        if (!requireBuyerConfirmation()) {
            return;
        }

        const quantities = new Map();
        document.querySelectorAll(".rekomendasi, .menu-item").forEach((card) => {
            const product = getProductDetails(card);
            if (product.quantity > 0) {
                const current = quantities.get(product.name);
                quantities.set(
                    product.name,
                    {
                        quantity: Math.max(current ? current.quantity : 0, product.quantity),
                        unitPrice: product.unitPrice
                    }
                );
            }
        });

        if (quantities.size === 0) {
            window.alert("Pilih jumlah produk yang ingin dipesan terlebih dahulu.");
            document.querySelector(".jumlah-rekomendasi").focus();
            return;
        }

        const orderLines = Array.from(quantities, ([name, product]) =>
            `- ${name}: ${product.quantity} pcs`
        );
        const total = Array.from(quantities.values()).reduce(
            (sum, product) => sum + product.quantity * product.unitPrice,
            0
        );
        const buyer = getBuyerDetails();
        if (!buyer) {
            return;
        }

        sendWhatsAppMessage(
            createOrderMessage(buyer, orderLines, total)
        );
    }

    function changeQuantity(button, amount) {
        const card = button.closest(".rekomendasi, .menu-item");
        const product = getProductDetails(card);
        const quantity = Math.max(0, product.quantity + amount);
        synchronizeProductQuantity(product.name, quantity);
    }

    function synchronizeProductQuantity(name, quantity) {
        document.querySelectorAll(".rekomendasi, .menu-item").forEach((card) => {
            const product = getProductDetails(card);
            if (product.name === name) {
                product.quantityInput.value = String(quantity);
            }
        });
        updateOrderTotal();
    }

    function toggleBuyerDetailsLock(button) {
        const nameInput = document.querySelector("#nama-pembeli");
        const addressInput = document.querySelector("#alamat-pembeli");
        const isLocked = button.getAttribute("aria-pressed") === "true";

        if (isLocked) {
            nameInput.readOnly = false;
            addressInput.readOnly = false;
            button.setAttribute("aria-pressed", "false");
            button.textContent = "Data sudah benar";
            nameInput.focus();
            return;
        }

        if (!nameInput.value.trim() || !addressInput.value.trim()) {
            window.alert("Isi nama dan alamat pembeli sebelum mengunci data.");
            (!nameInput.value.trim() ? nameInput : addressInput).focus();
            return;
        }

        nameInput.readOnly = true;
        addressInput.readOnly = true;
        button.setAttribute("aria-pressed", "true");
        button.textContent = "Ubah data";
    }

    document.addEventListener("click", (event) => {
        if (!(event.target instanceof Element)) {
            return;
        }

        const button = event.target.closest("button");
        if (!button) {
            return;
        }

        if (button.matches(".btn-konfirmasi-data")) {
            toggleBuyerDetailsLock(button);
        } else if (button.matches(".btn-menu, .btn-menu-header")) {
            document.querySelector(".menu").scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        } else if (button.matches(".btn-contact")) {
            sendWhatsAppMessage("Halo Dapur Mamaneci, saya ingin bertanya tentang menu.");
        } else if (button.matches(".btn-pesan")) {
            orderSelectedProducts();
        } else if (button.matches(".btn-pesan-rekomendasi")) {
            orderProduct(button.closest(".rekomendasi, .menu-item"));
        } else if (button.matches(".btn-kurang-rekomendasi")) {
            changeQuantity(button, -1);
        } else if (button.matches(".btn-tambah-rekomendasi")) {
            changeQuantity(button, 1);
        }
    });

    document.addEventListener("change", (event) => {
        if (!(event.target instanceof HTMLInputElement) ||
            !event.target.matches(".jumlah-rekomendasi")) {
            return;
        }

        const card = event.target.closest(".rekomendasi, .menu-item");
        const product = getProductDetails(card);
        synchronizeProductQuantity(product.name, product.quantity);
    });

    updateOrderTotal();
})();