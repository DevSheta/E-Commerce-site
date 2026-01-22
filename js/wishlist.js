// ===== WISHLIST SYSTEM =====
class Wishlist {
    constructor() {
        this.items = this.loadWishlist();
        this.init();
    }

    init() {
        this.updateWishlistUI();
    }

    // Load wishlist from localStorage
    loadWishlist() {
        const saved = DataManager.getFromLocalStorage('wishlist');
        return saved || [];
    }

    // Save wishlist to localStorage
    saveWishlist() {
        DataManager.saveToLocalStorage('wishlist', this.items);
    }

    // Add item to wishlist
    addItem(productId) {
        const product = ProductManager.getProductById(productId);
        if (!product) return false;

        if (this.isInWishlist(productId)) {
            this.showNotification(`${product.name} is already in wishlist!`, 'info');
            return false;
        }

        this.items.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            icon: product.icon,
            category: product.category
        });

        this.saveWishlist();
        this.updateWishlistUI();
        this.showNotification(`${product.name} added to wishlist!`, 'success');
        return true;
    }

    // Remove item from wishlist
    removeItem(productId) {
        const index = this.items.findIndex(item => item.id === productId);
        if (index !== -1) {
            const itemName = this.items[index].name;
            this.items.splice(index, 1);
            this.saveWishlist();
            this.updateWishlistUI();
            this.showNotification(`${itemName} removed from wishlist`, 'info');
            return true;
        }
        return false;
    }

    // Toggle item in wishlist
    toggleItem(productId) {
        if (this.isInWishlist(productId)) {
            return this.removeItem(productId);
        } else {
            return this.addItem(productId);
        }
    }

    // Check if product is in wishlist
    isInWishlist(productId) {
        return this.items.some(item => item.id === productId);
    }

    // Get wishlist items
    getItems() {
        return this.items;
    }

    // Get wishlist count
    getItemCount() {
        return this.items.length;
    }

    // Clear wishlist
    clearWishlist() {
        this.items = [];
        this.saveWishlist();
        this.updateWishlistUI();
        this.showNotification('Wishlist cleared', 'info');
    }

    // Update wishlist UI
    updateWishlistUI() {
        this.updateWishlistButton();
        this.updateWishlistModal();
    }

    // Update wishlist button
    updateWishlistButton() {
        const wishlistBtn = document.getElementById('wishlistBtn');
        const wishlistCount = document.getElementById('wishlistCount');
        
        if (wishlistCount) {
            const count = this.getItemCount();
            wishlistCount.textContent = count;
            wishlistCount.style.display = count > 0 ? 'flex' : 'none';
        }
    }

    // Update wishlist modal
    updateWishlistModal() {
        const wishlistItems = document.getElementById('wishlistItems');
        if (!wishlistItems) return;

        if (this.items.length === 0) {
            const translations = window.settingsManager ? window.settingsManager.getTranslations() : {};
            const lang = window.settingsManager ? window.settingsManager.settings.language : 'en';
            const texts = translations[lang] || translations['en'] || {};
            
            wishlistItems.innerHTML = `
                <div style="text-align: center; padding: 3rem;">
                    <i class="fas fa-heart" style="font-size: 4rem; color: #9ca3af; margin-bottom: 1rem;"></i>
                    <h3 style="color: #6b7280;">${texts['yourWishlistIsEmpty'] || 'Your wishlist is empty'}</h3>
                    <p style="color: #9ca3af;">${texts['addItemsYouLove'] || 'Add items you love to your wishlist!'}</p>
                </div>
            `;
            return;
        }

        wishlistItems.innerHTML = this.items.map(item => {
            const itemImageHTML = item.image 
                ? `<img src="${item.image}" alt="${item.name}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 8px;" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                   <i class="fas ${item.icon}" style="display:none;"></i>`
                : `<i class="fas ${item.icon}"></i>`;

            return `
                <div class="wishlist-item" data-id="${item.id}">
                    <div class="wishlist-item-image" onclick="app.showProductModal(${item.id})">
                        ${itemImageHTML}
                    </div>
                    <div class="wishlist-item-details">
                        <h4>${item.name}</h4>
                        <p>${Utils.formatPrice(item.price)}</p>
                        <div style="display: flex; gap: 0.5rem; margin-top: 0.5rem;">
                            <button class="btn btn-primary" style="flex: 1; padding: 0.5rem;" onclick="cart.addItem(${item.id}); wishlist.removeItem(${item.id});">
                                <i class="fas fa-cart-plus"></i> Add to Cart
                            </button>
                            <button class="btn btn-secondary" onclick="wishlist.removeItem(${item.id})" style="padding: 0.5rem;">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Show wishlist modal
    showWishlistModal() {
        const modal = document.getElementById('wishlistModal');
        if (modal) {
            modal.classList.add('active');
            this.updateWishlistModal();
        }
    }

    // Close wishlist modal
    closeWishlistModal() {
        const modal = document.getElementById('wishlistModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    // Show notification
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        `;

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

        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
}

// Initialize wishlist
let wishlist;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        wishlist = new Wishlist();
        window.wishlist = wishlist;
    });
} else {
    wishlist = new Wishlist();
    window.wishlist = wishlist;
}
