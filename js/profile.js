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
    }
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
    if (confirm('Are you sure you want to logout?')) {
        // Show notification
        showNotification('Logging out...', 'info');
        
        // Simulate logout delay
        setTimeout(() => {
            // Clear user data (if any)
            localStorage.removeItem('user');
            
            // Show success message
            showNotification('Logged out successfully!', 'success');
            
            // Close dropdown
            closeUserDropdown();
            
            // Reset user display (optional - for demo)
            setTimeout(() => {
                alert('You have been logged out. In a real app, you would be redirected to login page.');
            }, 1000);
        }, 500);
    }
}

// Show notification (reusing cart notification style)
function showNotification(message, type = 'info') {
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

// Save user data to localStorage
function saveUserData(userData) {
    localStorage.setItem('user', JSON.stringify(userData));
}

// Console log for debugging
console.log('Profile system initialized!');
console.log('User dropdown available');
console.log('Profile and Orders modals ready');
