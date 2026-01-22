// ===== USER PROFILE MANAGEMENT =====

// Initialize profile functionality
function initializeProfile() {
    const userBtn = document.getElementById('userBtn');
    const userDropdown = document.getElementById('userDropdown');
    
    if (userBtn && userDropdown) {
        // Toggle dropdown on button click
        userBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleUserDropdown();
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!userDropdown.contains(e.target) && !userBtn.contains(e.target)) {
                closeUserDropdown();
            }
        });
    }
    
    // Logout handler
    const logoutBtn = document.querySelector('.dropdown-item.logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            handleLogout();
        });
    }
}

// Toggle user dropdown
function toggleUserDropdown() {
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) {
        dropdown.classList.toggle('active');
    }
}

// Close user dropdown
function closeUserDropdown() {
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) {
        dropdown.classList.remove('active');
    }
}

// Show profile modal
function showProfileModal() {
    const modal = document.getElementById('profileModal');
    if (modal) {
        modal.classList.add('active');
        closeUserDropdown();
        loadProfileData();
    }
}

// Load profile data into form
function loadProfileData() {
    // Try to get current user from auth system first
    let userData = null;
    
    if (window.auth && window.auth.currentUser) {
        userData = window.auth.currentUser;
    } else {
        // Fallback to localStorage
        const savedUser = DataManager.getFromLocalStorage('currentUser');
        if (savedUser) {
            userData = savedUser;
        } else {
            // Use sample data
            userData = loadUserData();
        }
    }
    
    // Populate form fields
    const nameInput = document.getElementById('profileName');
    const emailInput = document.getElementById('profileEmail');
    const phoneInput = document.getElementById('profilePhone');
    const addressInput = document.getElementById('profileAddress');
    
    if (nameInput) nameInput.value = userData.name || 'Guest User';
    if (emailInput) emailInput.value = userData.email || 'guest@example.com';
    if (phoneInput) phoneInput.value = userData.phone || '+1 234 567 8900';
    if (addressInput) addressInput.value = userData.address || '123 Fashion Street, Style City, ST 12345';
}

// Save profile changes
function saveProfileChanges() {
    const nameInput = document.getElementById('profileName');
    const emailInput = document.getElementById('profileEmail');
    const phoneInput = document.getElementById('profilePhone');
    const addressInput = document.getElementById('profileAddress');
    
    if (!nameInput || !emailInput) {
        showNotification('Error: Form fields not found!', 'error');
        return;
    }
    
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const phone = phoneInput ? phoneInput.value.trim() : '';
    const address = addressInput ? addressInput.value.trim() : '';
    
    // Validation
    if (!name) {
        showNotification('Please enter your name!', 'error');
        return;
    }
    
    if (!email || !email.includes('@')) {
        showNotification('Please enter a valid email address!', 'error');
        return;
    }
    
    // Get current user data
    let userData = null;
    
    if (window.auth && window.auth.currentUser) {
        userData = { ...window.auth.currentUser };
    } else {
        const savedUser = DataManager.getFromLocalStorage('currentUser');
        userData = savedUser || loadUserData();
    }
    
    // Update user data
    userData.name = name;
    userData.email = email;
    if (phone) userData.phone = phone;
    if (address) userData.address = address;
    
    // Save to localStorage
    DataManager.saveToLocalStorage('currentUser', userData);
    
    // Update auth system if available
    if (window.auth) {
        window.auth.currentUser = userData;
        window.auth.saveUser(userData);
        window.auth.updateUIForLoggedIn();
    }
    
    // Update users array if user is registered
    const users = DataManager.getFromLocalStorage('users') || [];
    const userIndex = users.findIndex(u => u.email === email);
    if (userIndex !== -1) {
        users[userIndex].name = name;
        if (phone) users[userIndex].phone = phone;
        if (address) users[userIndex].address = address;
        DataManager.saveToLocalStorage('users', users);
    }
    
    // Update UI
    updateProfileUI(userData);
    
    // Show success message
    showNotification('Profile updated successfully!', 'success');
    
    // Close modal after a short delay
    setTimeout(() => {
        closeProfileModal();
    }, 1000);
}

// Update profile UI in header
function updateProfileUI(userData) {
    const userName = document.querySelector('.user-info h4');
    const userEmail = document.querySelector('.user-info p');
    
    if (userName) userName.textContent = `Welcome, ${userData.name}`;
    if (userEmail) userEmail.textContent = userData.email;
}

// Close profile modal
function closeProfileModal() {
    const modal = document.getElementById('profileModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// Show orders modal
function showOrdersModal() {
    const modal = document.getElementById('ordersModal');
    if (modal) {
        modal.classList.add('active');
        closeUserDropdown();
        updateOrdersModal();
    }
}

// Close orders modal
function closeOrdersModal() {
    const modal = document.getElementById('ordersModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// Handle logout
function handleLogout() {
    // Check if admin is logged in and logout admin too
    if (window.admin && window.admin.isAdmin) {
        if (confirm('Are you sure you want to logout? This will also logout you from admin panel.')) {
            window.admin.handleAdminLogout();
        } else {
            return; // User cancelled
        }
    }

    // Handle user logout
    if (window.auth) {
        window.auth.handleLogout();
    } else {
        if (confirm('Are you sure you want to logout?')) {
            // Show notification
            showNotification('Logging out...', 'info');
            
            // Simulate logout delay
            setTimeout(() => {
                // Clear user data (if any)
                localStorage.removeItem('user');
                localStorage.removeItem('currentUser');
                
                // Show success message
                showNotification('Logged out successfully!', 'success');
                
                // Close dropdown
                closeUserDropdown();
                
                // Reset user display
                const userName = document.querySelector('.user-info h4');
                const userEmail = document.querySelector('.user-info p');
                if (userName) userName.textContent = 'Welcome, Guest';
                if (userEmail) userEmail.textContent = 'guest@example.com';
            }, 500);
        }
    }
}

// Show notification (reusing cart notification style)
function showNotification(message, type = 'info') {
    // Check if it's an error type
    const isError = type === 'error';
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : isError ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
        <span>${message}</span>
    `;

    // Add notification styles
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : isError ? '#ef4444' : '#3b82f6'};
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

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeProfile);
} else {
    initializeProfile();
}

// Close modals with Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeProfileModal();
        closeOrdersModal();
        closeUserDropdown();
    }
});

// Close modals when clicking backdrop
document.addEventListener('DOMContentLoaded', () => {
    const profileModal = document.getElementById('profileModal');
    const ordersModal = document.getElementById('ordersModal');
    
    if (profileModal) {
        profileModal.addEventListener('click', (e) => {
            if (e.target === profileModal) {
                closeProfileModal();
            }
        });
    }
    
    if (ordersModal) {
        ordersModal.addEventListener('click', (e) => {
            if (e.target === ordersModal) {
                closeOrdersModal();
            }
        });
    }
});

// ===== DEMO: User Data Management =====

// Sample user data (for demonstration)
const sampleUser = {
    name: 'Guest User',
    email: 'guest@example.com',
    phone: '+1 234 567 8900',
    address: '123 Fashion Street, Style City, ST 12345',
    orders: [
        {
            id: 'ORD-2024-001',
            date: 'Nov 5, 2024',
            items: 3,
            total: 249.97,
            status: 'delivered'
        },
        {
            id: 'ORD-2024-002',
            date: 'Nov 8, 2024',
            items: 2,
            total: 179.98,
            status: 'processing'
        }
    ]
};

// Load user data from localStorage or use sample
function loadUserData() {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : sampleUser;
}

// Load orders from localStorage
function loadOrders() {
    const orders = DataManager.getFromLocalStorage('orders') || [];
    return orders;
}

// Update orders modal with real orders
function updateOrdersModal() {
    const ordersList = document.querySelector('.orders-list');
    if (!ordersList) return;
    
    const orders = loadOrders();
    
    if (orders.length === 0) {
        ordersList.innerHTML = `
            <div style="text-align: center; padding: 3rem;">
                <i class="fas fa-shopping-bag" style="font-size: 4rem; color: #9ca3af; margin-bottom: 1rem;"></i>
                <h3 style="color: #6b7280;">No orders yet</h3>
                <p style="color: #9ca3af;">Start shopping to see your orders here!</p>
            </div>
        `;
        return;
    }
    
    ordersList.innerHTML = orders.map(order => {
        const statusClass = order.status === 'confirmed' || order.status === 'delivered' ? 'delivered' : 
                           order.status === 'pending' ? 'processing' : 'processing';
        const statusText = order.status === 'confirmed' ? 'Confirmed' : 
                          order.status === 'delivered' ? 'Delivered' : 
                          order.status === 'pending' ? 'Pending' : 'Processing';
        
        return `
            <div class="order-card">
                <div class="order-header">
                    <span class="order-id">#${order.id}</span>
                    <span class="order-status ${statusClass}">${statusText}</span>
                </div>
                <div class="order-details">
                    <p><strong>Date:</strong> ${new Date(order.createdAt || order.orderDate).toLocaleDateString()}</p>
                    <p><strong>Items:</strong> ${order.items ? order.items.length : 0} products</p>
                    <p><strong>Total:</strong> ${Utils.formatPrice(order.total || 0)}</p>
                    <p><strong>Payment:</strong> ${order.payment ? order.payment.method.toUpperCase() : 'N/A'}</p>
                </div>
                <button class="btn btn-secondary" style="width: 100%; margin-top: 1rem;">View Details</button>
            </div>
        `;
    }).join('');
}

// Save user data to localStorage
function saveUserData(userData) {
    localStorage.setItem('user', JSON.stringify(userData));
}

// Console log for debugging
console.log('Profile system initialized!');
console.log('User dropdown available');
console.log('Profile and Orders modals ready');
