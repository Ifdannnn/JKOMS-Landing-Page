document.addEventListener('DOMContentLoaded', () => {

    // Loader
    const loader = document.getElementById('loader');

    // Simulate slight loading for effect + asset loading
    window.addEventListener('load', () => {
        setTimeout(() => {
            loader.classList.add('hidden');
        }, 800);
    });

    // Navigation Scroll Effect
    const navbar = document.querySelector('.navbar');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Mobile Menu
    const toggle = document.querySelector('.mobile-toggle');
    const menu = document.querySelector('.mobile-menu');
    const menuLinks = document.querySelectorAll('.mobile-menu a');

    toggle.addEventListener('click', () => {
        toggle.classList.toggle('active');
        menu.classList.toggle('active');
        document.body.style.overflow = menu.classList.contains('active') ? 'hidden' : '';
    });

    menuLinks.forEach(link => {
        link.addEventListener('click', () => {
            toggle.classList.remove('active');
            menu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // Intersection Observer for Scroll Animations (and Story Images)
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
                // Also handle the specific story image container class if needed, or simply map it to .in-view in CSS
                if (entry.target.classList.contains('story-image-container')) {
                    entry.target.classList.add('visible');
                }
                observer.unobserve(entry.target); // Only animate once
            }
        });
    }, observerOptions);

    const scrollElements = document.querySelectorAll('[data-scroll], .story-image-container'); // Observe story images too
    scrollElements.forEach(el => observer.observe(el));


    // Simple Parallax Effect for Hero
    const heroBg = document.querySelector('.hero-bg');
    if (heroBg) { // Check if heroBg exists before accessing styles
        window.addEventListener('scroll', () => {
            const scrolled = window.scrollY;
            if (scrolled < window.innerHeight) {
                heroBg.style.transform = `translateY(${scrolled * 0.5}px)`;
            }
        });
    }

    // ==========================================
    // SHOPPING CART LOGIC
    // ==========================================

    // State
    let cart = [];

    // DOM Elements
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalElement = document.getElementById('cart-total-price');
    const cartCountElement = document.getElementById('cart-count');
    const cartOpenBtn = document.querySelector('button[aria-label="Cart"]');
    const cartCloseBtn = document.querySelector('.cart-close');
    const addToCartBtns = document.querySelectorAll('.btn-add');

    // --- Functions --- //

    // Open Cart
    function openCart() {
        cartSidebar.classList.add('active');
        cartOverlay.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent scrolling
    }

    // Close Cart
    function closeCart() {
        cartSidebar.classList.remove('active');
        cartOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    // Render Cart Items
    function renderCart() {
        cartItemsContainer.innerHTML = '';

        let total = 0;
        let totalCount = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="cart-empty-state">
                    <p>Your bag is empty.</p>
                    <a href="#collection" class="btn btn-outline dark-btn" onclick="closeCart()">Shop Scents</a>
                </div>
            `;
            cartTotalElement.innerText = '$0.00';
            cartCountElement.innerText = '0';
            return;
        }

        cart.forEach((item, index) => {
            total += item.price * item.quantity;
            totalCount += item.quantity;

            const itemEl = document.createElement('div');
            itemEl.classList.add('cart-item');
            itemEl.innerHTML = `
                <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-details">
                    <div class="cart-item-header">
                        <div>
                            <h4 class="cart-item-title">${item.name}</h4>
                            <span class="cart-item-price">$${item.price.toFixed(2)}</span>
                        </div>
                    </div>
                    
                    <div class="cart-item-actions">
                        <div class="quantity-controls">
                            <button class="qty-btn" onclick="updateQuantity(${index}, -1)">-</button>
                            <span class="qty-display">${item.quantity}</span>
                            <button class="qty-btn" onclick="updateQuantity(${index}, 1)">+</button>
                        </div>
                        <button class="cart-item-remove" onclick="removeFromCart(${index})">Remove</button>
                    </div>
                </div>
            `;
            cartItemsContainer.appendChild(itemEl);
        });

        cartTotalElement.innerText = '$' + total.toFixed(2);
        cartCountElement.innerText = totalCount;
    }

    // Add to Cart
    function addToCart(product) {
        // Check if item already exists
        const existingItemIndex = cart.findIndex(item => item.name === product.name);

        if (existingItemIndex > -1) {
            cart[existingItemIndex].quantity += 1;
        } else {
            product.quantity = 1;
            cart.push(product);
        }

        renderCart();
        openCart();
    }

    // Update Quantity
    window.updateQuantity = function (index, change) {
        if (cart[index].quantity + change > 0) {
            cart[index].quantity += change;
            renderCart();
        }
    }

    // Remove from Cart
    window.removeFromCart = function (index) {
        cart.splice(index, 1);
        renderCart();
    }

    // Checkout Logic
    function checkout() {
        if (cart.length === 0) return;

        let message = "I want to buy this product:\n";
        let total = 0;

        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            message += `- ${item.name} (Qty: ${item.quantity}) - $${itemTotal.toFixed(2)}\n`;
            total += itemTotal;
        });

        message += `\nTotal: $${total.toFixed(2)}`;

        // Replace with your actual WhatsApp number
        const phoneNumber = "";
        const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

        window.open(url, '_blank');
    }

    // --- Event Listeners --- //

    // Checkout Button
    document.querySelector('.btn-checkout').addEventListener('click', checkout);

    // Open Cart Button
    cartOpenBtn.addEventListener('click', openCart);

    // Close Cart Button
    cartCloseBtn.addEventListener('click', closeCart);

    // Close on Overlay Click
    cartOverlay.addEventListener('click', closeCart);

    // Add to Cart Buttons
    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Find parent product card
            const card = e.target.closest('.product-card');

            // Extract Data
            const name = card.querySelector('h3').innerText;
            const priceStr = card.querySelector('.price').innerText.replace('$', '');
            const price = parseFloat(priceStr);
            const image = card.querySelector('img').src;

            const product = {
                name,
                price,
                image
            };

            addToCart(product);
        });
    });

});
