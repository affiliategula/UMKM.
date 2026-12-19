/* =========================================================
   SCRIPT.JS — TOKO UMKM NUSANTARA
   Fitur: Daftar Produk, Filter Kategori, Keranjang Belanja,
          Perhitungan Otomatis, & Checkout via WhatsApp
   ========================================================= */

// Nomor WhatsApp tujuan (format internasional tanpa tanda + atau 0 di depan)
const WHATSAPP_NUMBER = "6281234567890";

// Daftar produk UMKM Nusantara (mudah ditambah atau diubah)
const products = [
  {
    id: 1,
    name: "Kopi Arabika Gayo Aceh (250g)",
    category: "Kuliner",
    price: 68000,
    image: "images/kopi-gayo.jpg",
    description: "Biji kopi pilihan dari dataran tinggi Gayo dengan aroma cokelat dan rempah yang khas."
  },
  {
    id: 2,
    name: "Kain Batik Tulis Motif Kawung",
    category: "Fashion",
    price: 245000,
    image: "images/batik-tulis.jpg",
    description: "Batik tulis katun primisima karya pengrajin Solo dengan pewarnaan alami yang elegan."
  },
  {
    id: 3,
    name: "Tas Rotan Anyaman Bulat Bali",
    category: "Kerajinan",
    price: 165000,
    image: "images/tas-rotan.jpg",
    description: "Tas selempang rotan anyaman tangan pengrajin Bali, dilengkapi tali kulit sintetis kuat."
  },
  {
    id: 4,
    name: "Keripik Tempe Renyah Daun Jeruk",
    category: "Kuliner",
    price: 22000,
    image: "images/keripik-tempe.jpg",
    description: "Camilan tradisional kedelai pilihan yang digoreng tipis, gurih, dan bebas bahan pengawet."
  },
  {
    id: 5,
    name: "Madu Hutan Murni Sumbawa (350ml)",
    category: "Kuliner",
    price: 95000,
    image: "images/madu-hutan.jpg",
    description: "Madu nektar bunga liar alami dari hutan Sumbawa untuk menjaga daya tahan tubuh harian."
  },
  {
    id: 6,
    name: "Sambal Roa Asli Manado (180g)",
    category: "Kuliner",
    price: 42000,
    image: "images/sambal-roa.jpg",
    description: "Sambal pedas gurih dengan suwiran ikan roa asap khas Manado, cocok untuk pendamping nasi hangat."
  }
];

// State keranjang & filter aktif
let cart = loadCart();
let activeCategory = "Semua";

// Ambil elemen DOM
const productGrid = document.getElementById("productGrid");
const filterButtons = document.querySelectorAll(".filter-btn");
const cartCountEl = document.getElementById("cartCount");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const cartFooterEl = document.getElementById("cartFooter");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const openCartBtn = document.getElementById("openCartBtn");
const closeCartBtn = document.getElementById("closeCartBtn");
const checkoutBtn = document.getElementById("checkoutBtn");
const customerNameInput = document.getElementById("customerName");
const customerAddressInput = document.getElementById("customerAddress");
const hamburgerBtn = document.getElementById("hamburgerBtn");
const navLinks = document.getElementById("navLinks");
const contactForm = document.getElementById("contactForm");
const toastEl = document.getElementById("toast");

let toastTimer = null;

// Format angka ke Rupiah Indonesia
function formatRupiah(amount) {
  return "Rp " + amount.toLocaleString("id-ID");
}

// Simpan & muat keranjang dari localStorage secara aman
function loadCart() {
  try {
    const saved = localStorage.getItem("umkm_nusantara_cart");
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem("umkm_nusantara_cart", JSON.stringify(cart));
  } catch (error) {
    // Abaikan jika penyimpanan lokal dibatasi browser
  }
}

// Tampilkan notifikasi singkat (Toast)
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2400);
}

// Render daftar produk sesuai kategori aktif
function renderProducts() {
  const filteredProducts =
    activeCategory === "Semua"
      ? products
      : products.filter((item) => item.category === activeCategory);

  productGrid.innerHTML = filteredProducts
    .map(
      (product) => `
      <article class="product-card">
        <div class="product-image-wrap">
          <img src="${product.image}" alt="${product.name}" loading="lazy" />
          <span class="product-category-badge">${product.category}</span>
        </div>
        <div class="product-body">
          <h3 class="product-title">${product.name}</h3>
          <p class="product-desc">${product.description}</p>
          <div class="product-footer">
            <span class="product-price">${formatRupiah(product.price)}</span>
            <button type="button" class="add-to-cart-btn" data-id="${product.id}">
              + Keranjang
            </button>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

// Tambah produk ke keranjang
function addToCart(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;

  const existingItem = cart.find((item) => item.id === productId);
  if (existingItem) {
    existingItem.qty += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty: 1
    });
  }

  saveCart();
  renderCart();
  showToast(`"${product.name}" ditambahkan ke keranjang.`);
}

// Ubah jumlah item (+1 atau -1)
function updateQuantity(productId, delta) {
  const item = cart.find((entry) => entry.id === productId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((entry) => entry.id !== productId);
  }

  saveCart();
  renderCart();
}

// Hapus produk dari keranjang
function removeFromCart(productId) {
  cart = cart.filter((entry) => entry.id !== productId);
  saveCart();
  renderCart();
}

// Render isi keranjang & hitung total harga otomatis
function renderCart() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartCountEl.textContent = totalItems;
  cartTotalEl.textContent = formatRupiah(totalPrice);

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `
      <div class="cart-empty">
        <p>Keranjang belanja Anda masih kosong.</p>
        <small>Pilih produk lokal favorit Anda terlebih dahulu.</small>
      </div>
    `;
    cartFooterEl.style.display = "none";
    return;
  }

  cartFooterEl.style.display = "block";
  cartItemsEl.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" />
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <p>${formatRupiah(item.price)} x ${item.qty} = <strong>${formatRupiah(item.price * item.qty)}</strong></p>
          <div class="qty-controls">
            <button type="button" class="qty-btn" data-action="decrease" data-id="${item.id}" aria-label="Kurangi jumlah">-</button>
            <span>${item.qty}</span>
            <button type="button" class="qty-btn" data-action="increase" data-id="${item.id}" aria-label="Tambah jumlah">+</button>
          </div>
        </div>
        <button type="button" class="remove-btn" data-action="remove" data-id="${item.id}">Hapus</button>
      </div>
    `
    )
    .join("");
}

// Buka & tutup panel keranjang
function openCart() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
}

// Checkout: buat pesan WhatsApp terstruktur
function checkoutWhatsApp() {
  if (cart.length === 0) {
    showToast("Keranjang masih kosong.");
    return;
  }

  const customerName = customerNameInput.value.trim();
  const customerAddress = customerAddressInput.value.trim();
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  let message = "Halo Admin *Toko UMKM Nusantara*, saya ingin memesan produk berikut:\n\n";

  cart.forEach((item, index) => {
    message += `${index + 1}. ${item.name} (${item.qty}x) — ${formatRupiah(item.price * item.qty)}\n`;
  });

  message += `\n*Total Pembayaran: ${formatRupiah(totalPrice)}*`;

  if (customerName) {
    message += `\nNama Pemesan: ${customerName}`;
  }
  if (customerAddress) {
    message += `\nAlamat / Catatan: ${customerAddress}`;
  }

  message += "\n\nMohon info ongkos kirim dan rekening pembayarannya. Terima kasih!";

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
}

// ================= EVENT LISTENERS =================

// Filter kategori produk
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    activeCategory = button.dataset.category;
    renderProducts();
  });
});

// Klik tombol "Tambah ke Keranjang" di grid produk
productGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest(".add-to-cart-btn");
  if (!addButton) return;
  const productId = Number(addButton.dataset.id);
  addToCart(productId);
});

// Klik tombol +, -, atau Hapus di dalam keranjang
cartItemsEl.addEventListener("click", (event) => {
  const target = event.target.closest("button");
  if (!target) return;

  const productId = Number(target.dataset.id);
  const action = target.dataset.action;

  if (action === "increase") updateQuantity(productId, 1);
  if (action === "decrease") updateQuantity(productId, -1);
  if (action === "remove") removeFromCart(productId);
});

// Buka & tutup keranjang
openCartBtn.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);
checkoutBtn.addEventListener("click", checkoutWhatsApp);

// Tutup keranjang dengan tombol Escape
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartDrawer.classList.contains("open")) {
    closeCart();
  }
});

// Menu mobile (hamburger)
hamburgerBtn.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  hamburgerBtn.setAttribute("aria-expanded", String(isOpen));
});

// Tutup menu mobile saat salah satu tautan diklik
navLinks.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    hamburgerBtn.setAttribute("aria-expanded", "false");
  });
});

// Highlight tautan navigasi aktif saat scroll
const sections = document.querySelectorAll("main section[id]");
window.addEventListener("scroll", () => {
  const scrollPos = window.scrollY + 120;
  sections.forEach((section) => {
    const top = section.offsetTop;
    const height = section.offsetHeight;
    const id = section.getAttribute("id");
    const navLink = document.querySelector(`.nav-link[href="#${id}"]`);
    if (!navLink) return;

    if (scrollPos >= top && scrollPos < top + height) {
      document.querySelectorAll(".nav-link").forEach((el) => el.classList.remove("active"));
      navLink.classList.add("active");
    }
  });
});

// Form kontak cepat ke WhatsApp
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.getElementById("contactName").value.trim();
  const userMsg = document.getElementById("contactMessage").value.trim();

  if (!name || !userMsg) return;

  const text = `Halo Admin *Toko UMKM Nusantara*,\n\nSaya *${name}* ingin bertanya:\n${userMsg}`;
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  contactForm.reset();
});

// Inisialisasi tampilan awal
renderProducts();
renderCart();

