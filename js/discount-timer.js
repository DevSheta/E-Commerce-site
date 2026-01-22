// ===== DISCOUNT TIMER SYSTEM =====
class DiscountTimer {
    constructor() {
        this.activeDiscounts = [];
        this.timers = {};
        this.init();
    }

    init() {
        this.loadDiscounts();
        this.startTimers();
        this.renderDiscountBanners();
    }

    // Load discounts from localStorage
    loadDiscounts() {
        const discounts = DataManager.getFromLocalStorage('discounts') || [];
        const now = Date.now();
        
        this.activeDiscounts = discounts.filter(discount => {
            const startTime = discount.startTime || 0;
            const endTime = discount.endTime;
            return now >= startTime && now < endTime;
        });
    }

    // Start countdown timers for each discount
    startTimers() {
        this.activeDiscounts.forEach(discount => {
            this.startTimer(discount);
        });
    }

    // Start timer for a single discount
    startTimer(discount) {
        const timerId = `discount-${discount.id}`;
        
        // Clear existing timer if any
        if (this.timers[timerId]) {
            clearInterval(this.timers[timerId]);
        }

        // Update immediately
        this.updateTimer(discount);

        // Update every second
        this.timers[timerId] = setInterval(() => {
            const updated = this.updateTimer(discount);
            if (!updated) {
                // Timer expired, remove it
                clearInterval(this.timers[timerId]);
                delete this.timers[timerId];
                this.loadDiscounts();
                this.renderDiscountBanners();
            }
        }, 1000);
    }

    // Update timer display
    updateTimer(discount) {
        const now = Date.now();
        const endTime = discount.endTime;
        const remaining = endTime - now;

        if (remaining <= 0) {
            return false; // Timer expired
        }

        const days = Math.floor(remaining / (1000 * 60 * 60 * 24));
        const hours = Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((remaining % (1000 * 60)) / 1000);

        const timerElement = document.getElementById(`discount-timer-${discount.id}`);
        if (timerElement) {
            timerElement.innerHTML = `
                ${days > 0 ? `<span>${days}d</span>` : ''}
                <span>${String(hours).padStart(2, '0')}h</span>
                <span>${String(minutes).padStart(2, '0')}m</span>
                <span>${String(seconds).padStart(2, '0')}s</span>
            `;
        }

        return true;
    }

    // Render discount banners
    renderDiscountBanners() {
        const container = document.getElementById('discountBanners');
        if (!container) return;

        if (this.activeDiscounts.length === 0) {
            container.innerHTML = '';
            return;
        }

        container.innerHTML = this.activeDiscounts.map(discount => `
            <div class="discount-banner" data-discount-id="${discount.id}">
                <div class="discount-banner-content">
                    <div class="discount-banner-icon">
                        <i class="fas fa-fire"></i>
                    </div>
                    <div class="discount-banner-info">
                        <h3>${discount.name}</h3>
                        <p>${discount.discountPercent}% OFF - Limited Time!</p>
                    </div>
                    <div class="discount-timer" id="discount-timer-${discount.id}">
                        <span>00h</span>
                        <span>00m</span>
                        <span>00s</span>
                    </div>
                </div>
            </div>
        `).join('');

        // Start timers for newly rendered discounts
        this.activeDiscounts.forEach(discount => {
            this.startTimer(discount);
        });
    }

    // Get active discount for a product
    getProductDiscount(productId) {
        const now = Date.now();
        return this.activeDiscounts.find(discount => {
            if (discount.productIds === null) {
                // Apply to all products
                return true;
            }
            return discount.productIds.includes(productId);
        });
    }

    // Calculate discounted price
    calculateDiscountedPrice(product) {
        const discount = this.getProductDiscount(product.id);
        if (!discount) {
            return product.price;
        }

        const discountAmount = (product.price * discount.discountPercent) / 100;
        return Math.round(product.price - discountAmount);
    }
}

// Initialize discount timer
let discountTimer;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        discountTimer = new DiscountTimer();
        window.discountTimer = discountTimer;
    });
} else {
    discountTimer = new DiscountTimer();
    window.discountTimer = discountTimer;
}
