// ===== ADMIN/SHOPKEEPER PANEL =====
class AdminPanel {
    constructor() {
        this.isAdmin = false;
        this.init();
    }

    init() {
        this.checkAdminStatus();
        this.setupEventListeners();
        this.updateAdminDropdown();
        this.setupModalEventListeners();
        
        // On page load, ensure admin panel is closed and hidden if not logged in
        if (!this.isAdmin) {
            this.closeAdminPanel();
            const modal = document.getElementById('adminPanel');
            if (modal) {
                modal.style.display = 'none';
            }
        }
        
        // Listen for storage changes (when admin logs out in another tab)
        window.addEventListener('storage', (e) => {
            if (e.key === 'admin') {
                this.checkAdminStatus();
                this.updateAdminDropdown();
                if (!this.isAdmin) {
                    this.closeAdminPanel();
                }
            }
        });
        
        // Check on page visibility change (when user switches tabs and comes back)
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                this.checkAdminStatus();
                if (!this.isAdmin) {
                    this.closeAdminPanel();
                }
            }
        });
    }

    // Setup modal event listeners
    setupModalEventListeners() {
        const modal = document.getElementById('adminPanel');
        if (!modal) return;

        // Close on backdrop click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeAdminPanel();
            }
        });

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('active')) {
                this.closeAdminPanel();
            }
        });

        // Ensure close button works
        const closeBtn = modal.querySelector('.modal-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.closeAdminPanel();
            });
        }
    }

    // Check if user is admin
    checkAdminStatus() {
        const adminData = DataManager.getFromLocalStorage('admin');
        this.isAdmin = adminData && adminData.isLoggedIn === true;
        
        if (this.isAdmin) {
            this.showAdminButton();
        } else {
            // Ensure admin button is hidden for new users
            this.hideAdminButton();
            // Close admin panel if open
            this.closeAdminPanel();
        }
    }

    // Show admin button in header
    showAdminButton() {
        const navActions = document.querySelector('.nav-actions');
        if (navActions && !document.getElementById('adminBtn')) {
            const adminBtn = document.createElement('button');
            adminBtn.id = 'adminBtn';
            adminBtn.className = 'admin-btn';
            adminBtn.innerHTML = '<i class="fas fa-cog"></i>';
            adminBtn.title = 'Admin Panel';
            adminBtn.style.cssText = `
                background: var(--accent-color);
                color: white;
                border: none;
                padding: 0.75rem;
                border-radius: 8px;
                cursor: pointer;
                font-size: 1.2rem;
                transition: all 0.3s ease;
            `;
            adminBtn.addEventListener('mouseenter', () => {
                adminBtn.style.background = '#d97706';
            });
            adminBtn.addEventListener('mouseleave', () => {
                adminBtn.style.background = 'var(--accent-color)';
            });
            adminBtn.addEventListener('click', () => this.openAdminPanel());
            navActions.insertBefore(adminBtn, navActions.firstChild);
        }
    }

    // Setup event listeners
    setupEventListeners() {
        // Admin login button (if exists)
        const adminLoginBtn = document.getElementById('adminLoginBtn');
        if (adminLoginBtn) {
            adminLoginBtn.addEventListener('click', () => this.showAdminLogin());
        }
    }

    // Show admin login modal
    showAdminLogin() {
        const modal = document.getElementById('adminLoginModal');
        if (modal) {
            modal.classList.add('active');
        }
    }

    // Handle admin login
    handleAdminLogin(username, password) {
        // Default admin credentials (in production, use secure authentication)
        const adminCredentials = {
            username: 'Dev',
            password: 'Dev@12345'
        };

        if (username === adminCredentials.username && password === adminCredentials.password) {
            this.isAdmin = true;
            DataManager.saveToLocalStorage('admin', { isLoggedIn: true, username: username });
            this.showAdminButton();
            this.updateAdminDropdown();
            this.closeAdminLogin();
            this.showNotification('Admin login successful!', 'success');
            return true;
        } else {
            this.showNotification('Invalid credentials!', 'error');
            return false;
        }
    }

    // Close admin login
    closeAdminLogin() {
        const modal = document.getElementById('adminLoginModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    // Handle admin logout
    handleAdminLogout() {
        if (confirm('Are you sure you want to logout from admin panel?')) {
            this.isAdmin = false;
            DataManager.removeFromLocalStorage('admin');
            this.hideAdminButton();
            this.closeAdminPanel();
            this.updateAdminDropdown();
            this.showNotification('Admin logged out successfully!', 'success');
        }
    }

    // Hide admin button
    hideAdminButton() {
        const adminBtn = document.getElementById('adminBtn');
        if (adminBtn) {
            adminBtn.remove();
        }
    }

    // Update admin dropdown menu
    updateAdminDropdown() {
        const adminLoginItem = document.getElementById('adminLoginDropdownItem');
        const adminLogoutItem = document.getElementById('adminLogoutDropdownItem');
        const adminPanelItem = document.getElementById('adminPanelDropdownItem');
        const adminDivider = document.getElementById('adminDivider');

        if (this.isAdmin) {
            // Show logout and panel options
            if (adminLoginItem) adminLoginItem.style.display = 'none';
            if (adminLogoutItem) adminLogoutItem.style.display = 'flex';
            if (adminPanelItem) adminPanelItem.style.display = 'flex';
            if (adminDivider) adminDivider.style.display = 'block';
        } else {
            // Show login option
            if (adminLoginItem) adminLoginItem.style.display = 'flex';
            if (adminLogoutItem) adminLogoutItem.style.display = 'none';
            if (adminPanelItem) adminPanelItem.style.display = 'none';
            if (adminDivider) adminDivider.style.display = 'none';
        }
    }

    // Open admin panel
    openAdminPanel() {
        // Check if admin is still logged in
        if (!this.isAdmin) {
            this.checkAdminStatus();
            if (!this.isAdmin) {
                this.showNotification('Please login as admin first!', 'error');
                this.showAdminLogin();
                return;
            }
        }
        
        const modal = document.getElementById('adminPanel');
        if (modal) {
            // Remove inline display style to let CSS handle it
            modal.style.display = '';
            // Add active class which will set display: flex via CSS
            modal.classList.add('active');
            this.loadAdminData();
        }
    }

    // Close admin panel
    closeAdminPanel() {
        const modal = document.getElementById('adminPanel');
        if (modal) {
            // Remove active class to trigger close animation
            modal.classList.remove('active');
            
            // Hide after animation completes
            setTimeout(() => {
                if (!modal.classList.contains('active')) {
                    modal.style.display = 'none';
                }
            }, 300); // Wait for CSS transition
        }
    }

    // Load admin data
    loadAdminData() {
        this.loadProductsTable();
        this.loadDiscountsTable();
    }

    // Load products table
    loadProductsTable() {
        const tbody = document.getElementById('adminProductsTable');
        if (!tbody) return;

        const products = ProductManager.getAllProducts();
        if (products.length === 0) {
            tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 2rem;">No products found. Add your first product!</td></tr>';
            return;
        }

        tbody.innerHTML = products.map(product => {
            const imagePreview = product.image 
                ? `<img src="${product.image}" alt="${product.name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 4px; cursor: pointer;" onclick="admin.showImageModal(${product.id})">`
                : `<div style="width: 60px; height: 60px; background: var(--bg-gray); border-radius: 4px; display: flex; align-items: center; justify-content: center; cursor: pointer;" onclick="admin.showImageModal(${product.id})"><i class="fas ${product.icon || 'fa-image'}"></i></div>`;
            
            return `
            <tr>
                <td>${product.id}</td>
                <td>
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        ${imagePreview}
                        <span>${product.name}</span>
                    </div>
                </td>
                <td>${Utils.formatPrice(product.price)}</td>
                <td>${product.originalPrice ? Utils.formatPrice(product.originalPrice) : '-'}</td>
                <td>
                    <input type="number" value="${product.price}" 
                           onchange="admin.updateProductPrice(${product.id}, this.value)"
                           style="width: 100px; padding: 0.25rem; border: 1px solid #ddd; border-radius: 4px;">
                </td>
                <td>
                    <input type="number" value="${product.originalPrice || product.price}" 
                           onchange="admin.updateProductOriginalPrice(${product.id}, this.value)"
                           style="width: 100px; padding: 0.25rem; border: 1px solid #ddd; border-radius: 4px;">
                </td>
                <td>
                    <select onchange="admin.updateProductStock(${product.id}, this.value)"
                            style="padding: 0.25rem; border: 1px solid #ddd; border-radius: 4px;">
                        <option value="true" ${product.inStock ? 'selected' : ''}>In Stock</option>
                        <option value="false" ${!product.inStock ? 'selected' : ''}>Out of Stock</option>
                    </select>
                </td>
                <td>
                    <button onclick="admin.showImageModal(${product.id})" 
                            style="background: var(--primary-color); color: white; padding: 0.5rem; border: none; border-radius: 4px; cursor: pointer; margin-right: 0.25rem;" title="Change Image">
                        <i class="fas fa-image"></i>
                    </button>
                    <button onclick="admin.deleteProduct(${product.id})" 
                            style="background: var(--danger-color); color: white; padding: 0.5rem; border: none; border-radius: 4px; cursor: pointer;" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
        }).join('');
    }

    // Load discounts table
    loadDiscountsTable() {
        const tbody = document.getElementById('adminDiscountsTable');
        if (!tbody) return;

        const discounts = this.getDiscounts();
        if (discounts.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 2rem;">No active discounts</td></tr>';
            return;
        }

        tbody.innerHTML = discounts.map(discount => `
            <tr>
                <td>${discount.id}</td>
                <td>${discount.name}</td>
                <td>${discount.discountPercent}%</td>
                <td>${discount.startTime ? new Date(discount.startTime).toLocaleString() : 'Immediate'}</td>
                <td>${discount.endTime ? new Date(discount.endTime).toLocaleString() : 'No end'}</td>
                <td>
                    <button onclick="admin.deleteDiscount(${discount.id})" 
                            style="background: var(--danger-color); color: white; padding: 0.5rem; border: none; border-radius: 4px; cursor: pointer;">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    // Get discounts from localStorage
    getDiscounts() {
        return DataManager.getFromLocalStorage('discounts') || [];
    }

    // Save discounts to localStorage
    saveDiscounts(discounts) {
        DataManager.saveToLocalStorage('discounts', discounts);
    }

    // Update product price
    updateProductPrice(productId, newPrice) {
        const product = ProductManager.getProductById(productId);
        if (product) {
            product.price = parseFloat(newPrice);
            this.saveProducts();
            this.showNotification(`Price updated for ${product.name}`, 'success');
            // Reload products in main app
            if (app) {
                app.loadProducts(app.currentFilter, app.currentSort);
            }
        }
    }

    // Update product original price
    updateProductOriginalPrice(productId, newOriginalPrice) {
        const product = ProductManager.getProductById(productId);
        if (product) {
            product.originalPrice = parseFloat(newOriginalPrice);
            this.saveProducts();
            this.showNotification(`Original price updated for ${product.name}`, 'success');
            if (app) {
                app.loadProducts(app.currentFilter, app.currentSort);
            }
        }
    }

    // Update product stock
    updateProductStock(productId, inStock) {
        const product = ProductManager.getProductById(productId);
        if (product) {
            product.inStock = inStock === 'true';
            this.saveProducts();
            this.showNotification(`Stock updated for ${product.name}`, 'success');
            if (app) {
                app.loadProducts(app.currentFilter, app.currentSort);
            }
        }
    }

    // Update product image
    updateProductImage(productId, imageUrl) {
        const product = ProductManager.getProductById(productId);
        if (product) {
            product.image = imageUrl;
            this.saveProducts();
            this.loadProductsTable();
            this.showNotification(`Image updated for ${product.name}`, 'success');
            if (app) {
                app.loadProducts(app.currentFilter, app.currentSort);
            }
        }
    }

    // Show image change modal
    showImageModal(productId) {
        const product = ProductManager.getProductById(productId);
        if (!product) return;

        const modal = document.getElementById('imageChangeModal');
        if (!modal) return;

        const currentImage = document.getElementById('currentProductImage');
        const imageUrlInput = document.getElementById('productImageUrl');
        const imagePreview = document.getElementById('imagePreview');
        
        if (currentImage) {
            if (product.image) {
                currentImage.innerHTML = `
                    <p style="margin-bottom: 0.5rem; font-weight: 600;">Current Image:</p>
                    <img src="${product.image}" alt="${product.name}" style="max-width: 100%; max-height: 300px; border-radius: 8px; border: 2px solid var(--border-color);" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                    <div style="display: none; width: 100%; height: 300px; background: var(--bg-gray); border-radius: 8px; align-items: center; justify-content: center; border: 2px solid var(--border-color);">
                        <i class="fas ${product.icon || 'fa-image'}" style="font-size: 4rem; color: var(--text-light);"></i>
                    </div>
                `;
            } else {
                currentImage.innerHTML = `
                    <p style="margin-bottom: 0.5rem; font-weight: 600;">Current Image:</p>
                    <div style="width: 100%; height: 300px; background: var(--bg-gray); border-radius: 8px; display: flex; align-items: center; justify-content: center; border: 2px solid var(--border-color);">
                        <i class="fas ${product.icon || 'fa-image'}" style="font-size: 4rem; color: var(--text-light);"></i>
                    </div>
                `;
            }
        }
        
        if (imageUrlInput) {
            imageUrlInput.value = product.image || '';
            // Add preview on input change
            imageUrlInput.oninput = () => {
                const url = imageUrlInput.value.trim();
                if (url && imagePreview) {
                    imagePreview.innerHTML = `
                        <img src="${url}" alt="Preview" style="width: 100%; max-height: 200px; border-radius: 8px; border: 2px solid var(--primary-color); object-fit: cover;" 
                             onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
                        <div style="display: none; padding: 1rem; background: var(--bg-gray); border-radius: 8px; text-align: center; border: 2px solid var(--danger-color);">
                            <i class="fas fa-exclamation-triangle" style="color: var(--danger-color); font-size: 1.5rem; margin-bottom: 0.5rem;"></i>
                            <p style="color: var(--danger-color); font-size: 0.875rem;">Invalid URL</p>
                        </div>
                    `;
                } else if (imagePreview) {
                    imagePreview.innerHTML = `
                        <i class="fas fa-image" style="font-size: 3rem; color: var(--text-light);"></i>
                        <p style="font-size: 0.875rem; color: var(--text-secondary); margin-top: 0.5rem;">Preview</p>
                    `;
                }
            };
        }

        if (imagePreview) {
            imagePreview.innerHTML = `
                <i class="fas fa-image" style="font-size: 3rem; color: var(--text-light);"></i>
                <p style="font-size: 0.875rem; color: var(--text-secondary); margin-top: 0.5rem;">Preview</p>
            `;
        }

        modal.dataset.productId = productId;
        modal.classList.add('active');
    }

    // Close image modal
    closeImageModal() {
        const modal = document.getElementById('imageChangeModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    // Save image change
    saveImageChange() {
        const modal = document.getElementById('imageChangeModal');
        const imageUrlInput = document.getElementById('productImageUrl');
        
        if (!modal || !imageUrlInput) return;

        const productId = parseInt(modal.dataset.productId);
        const imageUrl = imageUrlInput.value.trim();

        if (!imageUrl) {
            this.showNotification('Please enter an image URL!', 'error');
            return;
        }

        // Validate URL
        try {
            new URL(imageUrl);
        } catch (e) {
            this.showNotification('Please enter a valid image URL!', 'error');
            return;
        }

        this.updateProductImage(productId, imageUrl);
        this.closeImageModal();
    }

    // Add new product
    addNewProduct() {
        const name = document.getElementById('newProductName').value.trim();
        const category = document.getElementById('newProductCategory').value;
        const price = parseFloat(document.getElementById('newProductPrice').value);
        const originalPrice = document.getElementById('newProductOriginalPrice').value ? parseFloat(document.getElementById('newProductOriginalPrice').value) : null;
        const description = document.getElementById('newProductDescription').value.trim();
        const imageUrl = document.getElementById('newProductImageUrl').value.trim();
        const rating = parseFloat(document.getElementById('newProductRating').value) || 4.5;
        const reviews = parseInt(document.getElementById('newProductReviews').value) || 0;
        const inStock = document.getElementById('newProductInStock').value === 'true';
        const sizes = document.getElementById('newProductSizes').value.split(',').map(s => s.trim()).filter(s => s);
        const colors = document.getElementById('newProductColors').value.split(',').map(c => c.trim()).filter(c => c);
        const badge = document.getElementById('newProductBadge').value || null;
        const icon = document.getElementById('newProductIcon').value || 'fa-box';

        // Validation
        if (!name || !category || !price) {
            this.showNotification('Please fill all required fields (Name, Category, Price)!', 'error');
            return;
        }

        // Generate new ID
        const maxId = Math.max(...ProductManager.getAllProducts().map(p => p.id), 0);
        const newId = maxId + 1;

        // Create new product
        const newProduct = {
            id: newId,
            name: name,
            category: category,
            price: price,
            originalPrice: originalPrice,
            rating: rating,
            reviews: reviews,
            description: description || 'No description available.',
            badge: badge,
            icon: icon,
            image: imageUrl || null,
            inStock: inStock,
            sizes: sizes.length > 0 ? sizes : undefined,
            colors: colors.length > 0 ? colors : undefined
        };

        // Add to database
        productsDatabase.push(newProduct);
        this.saveProducts();
        this.loadProductsTable();
        
        // Clear form
        document.getElementById('newProductName').value = '';
        document.getElementById('newProductCategory').value = 'men-clothing';
        document.getElementById('newProductPrice').value = '';
        document.getElementById('newProductOriginalPrice').value = '';
        document.getElementById('newProductDescription').value = '';
        document.getElementById('newProductImageUrl').value = '';
        document.getElementById('newProductRating').value = '4.5';
        document.getElementById('newProductReviews').value = '0';
        document.getElementById('newProductInStock').value = 'true';
        document.getElementById('newProductSizes').value = '';
        document.getElementById('newProductColors').value = '';
        document.getElementById('newProductBadge').value = '';
        document.getElementById('newProductIcon').value = 'fa-box';

        this.showNotification(`Product "${name}" added successfully!`, 'success');
        
        // Reload products in main app
        if (app) {
            app.loadProducts(app.currentFilter, app.currentSort);
        }
    }

    // Delete product
    deleteProduct(productId) {
        if (confirm('Are you sure you want to delete this product?')) {
            const index = productsDatabase.findIndex(p => p.id === productId);
            if (index !== -1) {
                productsDatabase.splice(index, 1);
                this.saveProducts();
                this.loadProductsTable();
                this.showNotification('Product deleted', 'success');
                if (app) {
                    app.loadProducts(app.currentFilter, app.currentSort);
                }
            }
        }
    }

    // Save products to localStorage
    saveProducts() {
        DataManager.saveToLocalStorage('products', productsDatabase);
        // Also update the global productsDatabase
        const saved = DataManager.getFromLocalStorage('products');
        if (saved) {
            productsDatabase.length = 0;
            productsDatabase.push(...saved);
        }
    }

    // Add new discount
    addDiscount() {
        const name = document.getElementById('discountName').value;
        const percent = parseFloat(document.getElementById('discountPercent').value);
        const startTime = document.getElementById('discountStartTime').value;
        const endTime = document.getElementById('discountEndTime').value;
        const productIds = document.getElementById('discountProducts').value.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id));

        if (!name || !percent || !endTime) {
            this.showNotification('Please fill all required fields!', 'error');
            return;
        }

        const discounts = this.getDiscounts();
        const newDiscount = {
            id: Date.now(),
            name: name,
            discountPercent: percent,
            startTime: startTime ? new Date(startTime).getTime() : Date.now(),
            endTime: new Date(endTime).getTime(),
            productIds: productIds.length > 0 ? productIds : null, // null means all products
            createdAt: Date.now()
        };

        discounts.push(newDiscount);
        this.saveDiscounts(discounts);
        this.loadDiscountsTable();
        
        // Clear form
        document.getElementById('discountName').value = '';
        document.getElementById('discountPercent').value = '';
        document.getElementById('discountStartTime').value = '';
        document.getElementById('discountEndTime').value = '';
        document.getElementById('discountProducts').value = '';

        this.showNotification('Discount added successfully!', 'success');
        
        // Reload discount timers
        if (window.discountTimer) {
            window.discountTimer.init();
        }
    }

    // Delete discount
    deleteDiscount(discountId) {
        if (confirm('Are you sure you want to delete this discount?')) {
            const discounts = this.getDiscounts();
            const filtered = discounts.filter(d => d.id !== discountId);
            this.saveDiscounts(filtered);
            this.loadDiscountsTable();
            this.showNotification('Discount deleted', 'success');
            
            if (window.discountTimer) {
                window.discountTimer.init();
            }
        }
    }

    // Show notification
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        `;

        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
            display: flex;
            align-items: center;
            gap: 0.75rem;
            z-index: 10001;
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

// Preview function for new product image (global for inline use)
function previewNewProductImage(url) {
    const preview = document.getElementById('newProductImagePreview');
    if (!preview) return;
    
    if (url && url.trim()) {
        preview.innerHTML = `
            <img src="${url}" alt="Preview" style="width: 100%; max-height: 200px; border-radius: 8px; border: 2px solid var(--primary-color); object-fit: cover;" 
                 onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
            <div style="display: none; padding: 1rem; background: var(--bg-gray); border-radius: 8px; text-align: center; border: 2px solid var(--danger-color);">
                <i class="fas fa-exclamation-triangle" style="color: var(--danger-color); font-size: 1.5rem; margin-bottom: 0.5rem;"></i>
                <p style="color: var(--danger-color); font-size: 0.875rem;">Invalid URL</p>
            </div>
        `;
    } else {
        preview.innerHTML = `
            <i class="fas fa-image" style="font-size: 3rem; color: var(--text-light);"></i>
            <p style="font-size: 0.875rem; color: var(--text-secondary); margin-top: 0.5rem;">Image Preview</p>
        `;
    }
}

// Initialize admin panel
let admin;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        admin = new AdminPanel();
        window.admin = admin;
        // Update dropdown after a short delay to ensure DOM is ready
        setTimeout(() => {
            if (admin) admin.updateAdminDropdown();
        }, 100);
    });
} else {
    admin = new AdminPanel();
    window.admin = admin;
    // Update dropdown after a short delay
    setTimeout(() => {
        if (admin) admin.updateAdminDropdown();
    }, 100);
}
