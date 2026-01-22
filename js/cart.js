// ===== SHOPPING CART MANAGEMENT =====
class ShoppingCart {
    constructor() {
        this.items = this.loadCart();
        this.init();
    }

    init() {
        this.updateCartUI();
    }

    // Load cart from localStorage
    loadCart() {
        const savedCart = DataManager.getFromLocalStorage('cart');
        return savedCart || [];
    }

    // Save cart to localStorage
    saveCart() {
        DataManager.saveToLocalStorage('cart', this.items);
    }

    // Add item to cart
    addItem(productId, quantity = 1) {
        const product = ProductManager.getProductById(productId);
        
        if (!product) {
            console.error('Product not found');
            return false;
        }

        // Calculate price with discount if available
        let finalPrice = product.price;
        if (window.discountTimer) {
            finalPrice = window.discountTimer.calculateDiscountedPrice(product);
        }

        const existingItem = this.items.find(item => item.id === productId);

        if (existingItem) {
            existingItem.quantity += quantity;
            // Update price in case discount changed
            existingItem.price = finalPrice;
        } else {
            this.items.push({
                id: product.id,
                name: product.name,
                price: finalPrice,
                originalPrice: product.price, // Store original for display
                category: product.category,
                icon: product.icon,
                image: product.image,
                quantity: quantity
            });
        }

        this.saveCart();
        this.updateCartUI();
        this.showNotification(`${product.name} added to cart!`, 'success');
        return true;
    }

    // Remove item from cart
    removeItem(productId) {
        const itemIndex = this.items.findIndex(item => item.id === productId);
        
        if (itemIndex !== -1) {
            const itemName = this.items[itemIndex].name;
            this.items.splice(itemIndex, 1);
            this.saveCart();
            this.updateCartUI();
            this.showNotification(`${itemName} removed from cart`, 'info');
            return true;
        }
        
        return false;
    }

    // Update item quantity
    updateQuantity(productId, quantity) {
        const item = this.items.find(item => item.id === productId);
        
        if (item) {
            if (quantity <= 0) {
                this.removeItem(productId);
            } else {
                item.quantity = quantity;
                this.saveCart();
                this.updateCartUI();
            }
            return true;
        }
        
        return false;
    }

    // Increase quantity
    increaseQuantity(productId) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            item.quantity += 1;
            this.saveCart();
            this.updateCartUI();
        }
    }

    // Decrease quantity
    decreaseQuantity(productId) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            if (item.quantity > 1) {
                item.quantity -= 1;
                this.saveCart();
                this.updateCartUI();
            } else {
                this.removeItem(productId);
            }
        }
    }

    // Get cart items
    getItems() {
        return this.items;
    }

    // Get item count
    getItemCount() {
        return this.items.reduce((total, item) => total + item.quantity, 0);
    }

    // Calculate total price
    getTotal() {
        return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    // Clear cart
    clearCart() {
        this.items = [];
        this.saveCart();
        this.updateCartUI();
        this.showNotification('Cart cleared', 'info');
    }

    // Check if product is in cart
    isInCart(productId) {
        return this.items.some(item => item.id === productId);
    }

    // Update cart UI
    updateCartUI() {
        this.updateCartCount();
        this.updateCartSidebar();
        this.updateCartTotal();
    }

    // Update cart count badge
    updateCartCount() {
        const cartCountElement = document.getElementById('cartCount');
        if (cartCountElement) {
            const count = this.getItemCount();
            cartCountElement.textContent = count;
            cartCountElement.style.display = count > 0 ? 'flex' : 'none';
        }
    }

    // Update cart sidebar
    updateCartSidebar() {
        const cartItemsContainer = document.getElementById('cartItems');
        if (!cartItemsContainer) return;

        if (this.items.length === 0) {
            const translations = window.settingsManager ? window.settingsManager.getTranslations() : {};
            const lang = window.settingsManager ? window.settingsManager.settings.language : 'en';
            const texts = translations[lang] || translations['en'] || {};
            
            cartItemsContainer.innerHTML = `
                <div class="cart-empty">
                    <i class="fas fa-shopping-cart"></i>
                    <p>${texts['yourCartIsEmpty'] || 'Your cart is empty'}</p>
                </div>
            `;
            return;
        }

        cartItemsContainer.innerHTML = this.items.map(item => {
            // Use image if available, otherwise fallback to icon
            const itemImageHTML = item.image 
                ? `<img src="${item.image}" alt="${item.name}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 8px;" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                   <i class="fas ${item.icon}" style="display:none;"></i>`
                : `<i class="fas ${item.icon}"></i>`;
            
            return `
            <div class="cart-item" data-id="${item.id}">
                <div class="cart-item-image">
                    ${itemImageHTML}
                </div>
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">
                        ${Utils.formatPrice(item.price)}
                        ${item.originalPrice && item.originalPrice > item.price ? `<span style="text-decoration: line-through; color: var(--text-light); font-size: 0.9rem; margin-left: 0.5rem;">${Utils.formatPrice(item.originalPrice)}</span>` : ''}
                    </div>
                    <div class="cart-item-quantity">
                        <button class="qty-btn" onclick="cart.decreaseQuantity(${item.id})">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span>${item.quantity}</span>
                        <button class="qty-btn" onclick="cart.increaseQuantity(${item.id})">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                </div>
                <button class="cart-item-remove" onclick="cart.removeItem(${item.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        }).join('');
    }

    // Update cart total
    updateCartTotal() {
        const cartTotalElement = document.getElementById('cartTotal');
        if (cartTotalElement) {
            cartTotalElement.textContent = Utils.formatPrice(this.getTotal());
        }
    }

    // Show notification
    showNotification(message, type = 'info') {
        // Remove existing notification
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        // Create notification
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        `;

        // Add notification styles
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : '#3b82f6'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
            display: flex;
            align-items: center;
            gap: 0.75rem;
            z-index: 10000;
            animation: slideInRight 0.3s ease;
            font-weight: 600;
        `;

        document.body.appendChild(notification);

        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Toggle cart sidebar
    toggleCartSidebar() {
        const cartSidebar = document.getElementById('cartSidebar');
        const cartBackdrop = document.getElementById('cartBackdrop');
        
        if (cartSidebar) {
            cartSidebar.classList.toggle('active');
        }
        
        if (cartBackdrop) {
            cartBackdrop.classList.toggle('active');
        }
    }
}

// Add animation keyframes
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize cart globally
let cart;

// Single consolidated initialization
function initializeCart() {
    // Create cart instance
    cart = new ShoppingCart();
    
    // Cart button event listeners
    const cartBtn = document.getElementById('cartBtn');
    const closeCartBtn = document.getElementById('closeCart');

    if (cartBtn) {
        cartBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            cart.toggleCartSidebar();
        });
    }

    if (closeCartBtn) {
        closeCartBtn.addEventListener('click', () => {
            cart.toggleCartSidebar();
        });
    }
    
    // Close cart when clicking backdrop
    const cartBackdrop = document.getElementById('cartBackdrop');
    if (cartBackdrop) {
        cartBackdrop.addEventListener('click', () => {
            cart.toggleCartSidebar();
        });
    }

    // Close cart when clicking outside
    document.addEventListener('click', (e) => {
        const cartSidebar = document.getElementById('cartSidebar');
        const cartBtn = document.getElementById('cartBtn');
        
        if (cartSidebar && cartSidebar.classList.contains('active')) {
            if (!cartSidebar.contains(e.target) && !cartBtn.contains(e.target)) {
                cart.toggleCartSidebar();
            }
        }
    });
    
    // Checkout functionality
    const checkoutBtn = document.querySelector('.btn-checkout');
    
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.getItemCount() === 0) {
                cart.showNotification('Your cart is empty!', 'info');
                return;
            }

            // Redirect to checkout page
            cart.showNotification('Redirecting to checkout...', 'success');
            setTimeout(() => {
                window.location.href = 'checkout.html';
            }, 500);
        });
    }
}

// Wait for DOM to load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeCart);
} else {
    initializeCart();
}
