// Product Catalog
const products = [
    {
        id: 1,
        name: "Místico Andino",
        price: 240.00,
        image: "https://images.unsplash.com/photo-1541643600914-78b084683601?q=80&w=1000&auto=format&fit=crop",
        description: "Notas de madera y eucalipto."
    },
    {
        id: 2,
        name: "Lima de Oro",
        price: 190.00,
        image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?q=80&w=1000&auto=format&fit=crop",
        description: "Cítricos vibrantes y jazmín."
    },
    {
        id: 3,
        name: "Noche en Barranco",
        price: 320.00,
        image: "https://images.unsplash.com/photo-1523293182086-7651a899d60f?q=80&w=1000&auto=format&fit=crop",
        description: "Seductora mezcla de vainilla y especias."
    },
    {
        id: 4,
        name: "Viento del Colca",
        price: 210.00,
        image: "https://images.unsplash.com/photo-1594122230689-45899d9e6f69?q=80&w=1000&auto=format&fit=crop",
        description: "Fresco, aireado y puro."
    }
];

// State
let cart = JSON.parse(localStorage.getItem('frangis_cart')) || [];

// DOM Elements
const productsContainer = document.getElementById('products-container');
const cartSidebar = document.querySelector('.cart-sidebar');
const cartOverlay = document.querySelector('.cart-overlay');
const cartBtn = document.querySelector('.cart-btn');
const closeCartBtn = document.querySelector('.close-cart');
const cartItemsContainer = document.querySelector('.cart-items');
const cartTotalEl = document.getElementById('cart-total-amount');
const checkoutBtn = document.getElementById('checkout-btn');

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartUI();
    setupSmoothScroll();
    setupScrollEffects();
});

// Render Products
function renderProducts() {
    productsContainer.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-img">
                <img src="${product.image}" alt="${product.name}">
                <div class="overlay">
                    <button class="btn btn-secondary" onclick="addToCart(${product.id})">Agregar al Carrito</button>
                </div>
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p class="price">S/. ${product.price.toFixed(2)}</p>
            </div>
        </div>
    `).join('');

    // Re-trigger animations for new elements
    const newCards = document.querySelectorAll('.product-card');
    newCards.forEach(el => {
        el.style.opacity = '1'; // Reset for simplicity or hook up intersection observer again
    });
}

// Cart Logic
window.addToCart = function (id) {
    const product = products.find(p => p.id === id);
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart();
    updateCartUI();
    openCart();
    showToast(`¡${product.name} agregado!`);
};

window.removeFromCart = function (id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCartUI();
};

window.changeQty = function (id, change) {
    const item = cart.find(item => item.id === id);
    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        removeFromCart(id);
    } else {
        saveCart();
        updateCartUI();
    }
};

function saveCart() {
    localStorage.setItem('frangis_cart', JSON.stringify(cart));
}

function updateCartUI() {
    // Update Badge
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    let badge = document.querySelector('.cart-badge');

    if (!badge) {
        badge = document.createElement('div');
        badge.className = 'cart-badge';
        cartBtn.appendChild(badge);
    }

    badge.textContent = totalItems;
    badge.classList.toggle('visible', totalItems > 0);

    // Update Sidebar List
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart-msg">Tu carrito está vacío.</p>';
        cartTotalEl.textContent = 'S/. 0.00';
    } else {
        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p class="cart-item-price">S/. ${(item.price * item.quantity).toFixed(2)}</p>
                    <div class="cart-item-controls">
                        <button class="qty-btn" onclick="changeQty(${item.id}, -1)">-</button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
                        <button class="remove-btn" onclick="removeFromCart(${item.id})">Eliminar</button>
                    </div>
                </div>
            </div>
        `).join('');

        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotalEl.textContent = `S/. ${total.toFixed(2)}`;
    }
}

// Checkout (WhatsApp)
checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) {
        showToast('Agrega productos primero.');
        return;
    }

    let message = "Hola Frangis, me gustaría realizar el siguiente pedido:%0A%0A";
    let total = 0;

    cart.forEach(item => {
        message += `- ${item.quantity}x ${item.name} (S/. ${item.price})%0A`;
        total += item.price * item.quantity;
    });

    message += `%0A*Total: S/. ${total.toFixed(2)}*`;
    message += "%0A%0AMe gustaría coordinar el pago y envío. Gracias.";

    // Replace with actual Peruvian number if provided, currently placeholder
    const phoneNumber = "51998167789";
    window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
});

// UI Interactions
function openCart() {
    document.body.classList.add('cart-open');
}

function closeCart() {
    document.body.classList.remove('cart-open');
}

cartBtn.addEventListener('click', openCart);
closeCartBtn.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

// Toast
function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast show';
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 3000);
}

// Smooth Scroll & Effects (Preserved from previous version)
function setupSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
                closeCart(); // Close cart if navigating
            }
        });
    });
}

function setupScrollEffects() {
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled'); // Use CSS class ideally, sticking to inline for now as in prev logic
            navbar.style.boxShadow = '0 5px 20px rgba(0,0,0,0.1)';
        } else {
            navbar.style.boxShadow = '0 2px 20px rgba(0,0,0,0.05)';
        }
    });
}
