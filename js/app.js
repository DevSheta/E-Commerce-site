// ===== MAIN APPLICATION =====
class EcommerceApp {
    constructor() {
        this.currentFilter = 'all';
        this.currentSort = 'default';
        this.currentProducts = [];
        this.init();
    }

    init() {
        this.loadProducts();
        this.setupEventListeners();
        this.loadDeals();
        this.setupCategoryCards();
    }

    // Load and display products
    loadProducts(filter = 'all', sort = 'default') {
        this.currentFilter = filter;
        this.currentSort = sort;

        // Get products by category
        let products = ProductManager.getProductsByCategory(filter);

        // Sort products
        products = ProductManager.sortProducts(products, sort);

        this.currentProducts = products;
        this.renderProducts(products);
    }

    // Render products to grid
    renderProducts(products) {
        const productsGrid = document.getElementById('productsGrid');
        if (!productsGrid) return;

        if (products.length === 0) {
            const translations = window.settingsManager ? window.settingsManager.getTranslations() : {};
            const lang = window.settingsManager ? window.settingsManager.settings.language : 'en';
            const texts = translations[lang] || translations['en'] || {};
            
            productsGrid.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 3rem;">
                    <i class="fas fa-search" style="font-size: 4rem; color: #9ca3af; margin-bottom: 1rem;"></i>
                    <h3 style="color: #6b7280;">${texts['noProductsFound'] || 'No products found'}</h3>
                    <p style="color: #9ca3af;">${texts['tryAdjusting'] || 'Try adjusting your search or filter'}</p>
                </div>
            `;
            return;
        }

        productsGrid.innerHTML = products.map(product => this.createProductCard(product)).join('');
        
        // Apply translations to newly rendered products
        if (window.settingsManager) {
            setTimeout(() => {
                window.settingsManager.applyLanguage();
            }, 100);
        }
    }

    // Create product card HTML
    createProductCard(product) {
        // Check for active discount
        let finalPrice = product.price;
        let discountBadge = '';
        let originalPriceHTML = '';
        
        if (window.discountTimer) {
            const discount = window.discountTimer.getProductDiscount(product.id);
            if (discount) {
                finalPrice = window.discountTimer.calculateDiscountedPrice(product);
                discountBadge = `<span class="product-badge discount" style="background: var(--danger-color);">${discount.discountPercent}% OFF</span>`;
                originalPriceHTML = `<span class="original-price">${Utils.formatPrice(product.price)}</span>`;
            }
        }
        
        const badgeHTML = (product.badge && !discountBadge) ? `<span class="product-badge ${product.badge}">${product.badge}</span>` : discountBadge;
        if (!originalPriceHTML && product.originalPrice) {
            originalPriceHTML = `<span class="original-price">${Utils.formatPrice(product.originalPrice)}</span>`;
        }
        
        // Use image if available, otherwise fallback to icon
        const imageHTML = product.image 
            ? `<img src="${product.image}" alt="${product.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
               <i class="fas ${product.icon} product-icon" style="display:none;"></i>`
            : `<i class="fas ${product.icon} product-icon"></i>`;

        return `
            <div class="product-card" data-id="${product.id}">
                <div class="product-image" onclick="app.showProductModal(${product.id})">
                    ${badgeHTML}
                    ${imageHTML}
                </div>
                <div class="product-info">
                    <div class="product-category">${this.getCategoryName(product.category)}</div>
                    <h3 class="product-name">${product.name}</h3>
                    <p class="product-description">${product.description}</p>
                    <div class="product-rating">
                        <div class="stars">${Utils.generateStars(product.rating)}</div>
                        <span class="rating-count">(${product.reviews})</span>
                    </div>
                    <div class="product-footer">
                        <div>
                            <span class="product-price">${Utils.formatPrice(finalPrice)}</span>
                            ${originalPriceHTML}
                        </div>
                        <div style="display: flex; gap: 0.5rem;">
                        <button class="add-to-cart-btn" onclick="app.addToCart(${product.id})" style="flex: 1;" data-translate="add">
                            <i class="fas fa-cart-plus"></i>
                            Add
                        </button>
                            <button class="wishlist-btn" onclick="wishlist.toggleItem(${product.id})" 
                                    style="padding: 0.75rem; background: ${window.wishlist && window.wishlist.isInWishlist(product.id) ? 'var(--secondary-color)' : 'transparent'}; color: ${window.wishlist && window.wishlist.isInWishlist(product.id) ? 'white' : 'var(--text-secondary)'}; border: 1px solid var(--border-color); border-radius: 8px; cursor: pointer;">
                                <i class="fas fa-heart"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // Get category display name
    getCategoryName(categoryId) {
        const category = categories.find(cat => cat.id === categoryId);
        return category ? category.name : categoryId;
    }

    // Add product to cart
    addToCart(productId) {
        cart.addItem(productId);
    }

    // Show product modal
    showProductModal(productId) {
        const product = ProductManager.getProductById(productId);
        if (!product) return;

        const modal = document.getElementById('productModal');
        const modalBody = document.getElementById('modalBody');

        if (!modal || !modalBody) return;

        // Check for active discount
        let finalPrice = product.price;
        let discountBadge = '';
        let originalPriceHTML = '';
        
        if (window.discountTimer) {
            const discount = window.discountTimer.getProductDiscount(product.id);
            if (discount) {
                finalPrice = window.discountTimer.calculateDiscountedPrice(product);
                discountBadge = `<span class="product-badge discount" style="background: var(--danger-color); margin-bottom: 1rem; display: inline-block;">${discount.discountPercent}% OFF - Limited Time!</span>`;
                originalPriceHTML = `<span class="original-price">${Utils.formatPrice(product.price)}</span>`;
            }
        }
        
        if (!originalPriceHTML && product.originalPrice) {
            originalPriceHTML = `<span class="original-price">${Utils.formatPrice(product.originalPrice)}</span>`;
        }

        const sizesHTML = product.sizes 
            ? `<div style="margin-bottom: 1rem;">
                <strong data-translate="availableSizes">Available Sizes:</strong> ${product.sizes.join(', ')}
               </div>`
            : '';

        const colorsHTML = product.colors 
            ? `<div style="margin-bottom: 1rem;">
                <strong data-translate="availableColors">Available Colors:</strong> ${product.colors.join(', ')}
               </div>`
            : '';
        
        // Use image if available, otherwise fallback to icon
        const modalImageHTML = product.image 
            ? `<img src="${product.image}" alt="${product.name}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
               <i class="fas ${product.icon}" style="display:none;"></i>`
            : `<i class="fas ${product.icon}"></i>`;

        const isInWishlist = window.wishlist && window.wishlist.isInWishlist(product.id);

        modalBody.innerHTML = `
            <div class="modal-product">
                <div class="modal-product-image">
                    ${modalImageHTML}
                </div>
                <div class="modal-product-details">
                    <div class="product-category">${this.getCategoryName(product.category)}</div>
                    <h2>${product.name}</h2>
                    ${discountBadge}
                    <div class="product-rating" style="margin-bottom: 1rem;">
                        <div class="stars">${Utils.generateStars(product.rating)}</div>
                        <span class="rating-count">(${product.reviews} <span data-translate="reviews">reviews</span>)</span>
                    </div>
                    <div style="margin-bottom: 1.5rem;">
                        <span class="product-price">${Utils.formatPrice(finalPrice)}</span>
                        ${originalPriceHTML}
                    </div>
                    <p class="product-description">${product.description}</p>
                    ${sizesHTML}
                    ${colorsHTML}
                    <div style="margin-bottom: 1rem;">
                        <strong data-translate="stock">Stock:</strong> ${product.inStock ? '✓ <span data-translate="inStock">In Stock</span>' : '✗ <span data-translate="outOfStock">Out of Stock</span>'}
                    </div>
                    <div style="display: flex; gap: 0.5rem; margin-top: 1.5rem;">
                    <button class="btn btn-primary" onclick="app.addToCart(${product.id}); app.closeModal();" 
                            ${!product.inStock ? 'disabled' : ''} style="flex: 1;" data-translate="addToCart">
                        <i class="fas fa-cart-plus"></i>
                        Add to Cart
                    </button>
                    <button class="btn ${isInWishlist ? 'btn-secondary' : 'btn-primary'}" 
                            onclick="wishlist.toggleItem(${product.id}); app.showProductModal(${product.id});" 
                            style="padding: 0.75rem 1.5rem;" data-translate="${isInWishlist ? 'removeFromWishlist' : 'addToWishlist'}">
                        <i class="fas fa-heart"></i>
                        ${isInWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
                    </button>
                    </div>
                </div>
            </div>
        `;

        modal.classList.add('active');
    }

    // Close modal
    closeModal() {
        const modal = document.getElementById('productModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    // Setup event listeners
    setupEventListeners() {
        // Filter buttons
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Update active state
                filterButtons.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');

                // Load filtered products
                const filter = e.target.dataset.filter;
                this.loadProducts(filter, this.currentSort);
            });
        });

        // Sort select
        const sortSelect = document.getElementById('sortSelect');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.loadProducts(this.currentFilter, e.target.value);
            });
        }

        // Search input
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', Utils.debounce((e) => {
                this.searchProducts(e.target.value);
            }, 300));
        }

        // Modal close button
        const modalClose = document.getElementById('modalClose');
        if (modalClose) {
            modalClose.addEventListener('click', () => {
                this.closeModal();
            });
        }

        // Close modal when clicking outside
        const modal = document.getElementById('productModal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal();
                }
            });
        }

        // Escape key to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });
    }

    // Search products
    searchProducts(query) {
        if (!query.trim()) {
            this.loadProducts(this.currentFilter, this.currentSort);
            return;
        }

        const results = ProductManager.searchProducts(query);
        this.renderProducts(results);
    }

    // Setup category cards
    setupCategoryCards() {
        const categoryCards = document.querySelectorAll('.category-card');
        categoryCards.forEach(card => {
            card.addEventListener('click', () => {
                const category = card.dataset.category;
                
                // Scroll to products section
                this.scrollToSection('products');

                // Update filter
                setTimeout(() => {
                    const filterBtn = document.querySelector(`.filter-btn[data-filter="${category}"]`);
                    if (filterBtn) {
                        filterBtn.click();
                    }
                }, 500);
            });
        });
    }

    // Load deals
    loadDeals() {
        const dealsGrid = document.getElementById('dealsGrid');
        if (!dealsGrid) return;

        dealsGrid.innerHTML = dealsData.map(deal => `
            <div class="deal-card">
                <div class="deal-badge">${deal.discount}</div>
                <h3>${deal.title}</h3>
                <p>${deal.description}</p>
                <div style="margin-top: 1rem; padding: 0.75rem; background: #f3f4f6; border-radius: 8px; font-weight: 700; color: #6366f1;">
                    Code: ${deal.code}
                </div>
            </div>
        `).join('');
    }

    // Scroll to section
    scrollToSection(sectionId) {
        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }
}

// Utility function for smooth scrolling (used in HTML onclick)
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// Initialize app
let app;

// Wait for DOM to load
document.addEventListener('DOMContentLoaded', () => {
    app = new EcommerceApp();
    
    // Add smooth scrolling to navigation links
    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            scrollToSection(targetId);
            
            // Update active state
            document.querySelectorAll('.nav-menu a').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });
});

// Handle window resize for responsive features
let resizeTimer;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        // Handle any resize-dependent features here
        console.log('Window resized');
    }, 250);
});

// Add scroll effect to header
let lastScroll = 0;
window.addEventListener('scroll', () => {
    const header = document.querySelector('.header');
    const currentScroll = window.pageYOffset;

    if (currentScroll > lastScroll && currentScroll > 100) {
        // Scrolling down
        if (header) {
            header.style.transform = 'translateY(-100%)';
        }
    } else {
        // Scrolling up
        if (header) {
            header.style.transform = 'translateY(0)';
        }
    }

    lastScroll = currentScroll;
});

// Add header transition
const header = document.querySelector('.header');
if (header) {
    header.style.transition = 'transform 0.3s ease';
}

// Product quick view on hover (optional enhancement)
document.addEventListener('DOMContentLoaded', () => {
    // Add any additional enhancements here
    console.log('E-commerce website loaded successfully!');
    console.log(`Total products: ${productsDatabase.length}`);
    console.log(`Categories: ${categories.length}`);
});
