// ===== USER AUTHENTICATION & LOGIN SYSTEM =====
class AuthSystem {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        this.loadUser();
        this.setupEventListeners();
        this.checkLoginStatus();
    }

    // Setup event listeners
    setupEventListeners() {
        // Login button
        const loginBtn = document.getElementById('loginBtn');
        if (loginBtn) {
            loginBtn.addEventListener('click', () => this.showLoginModal());
        }

        // Login form submit
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        // Register form submit
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegister();
            });
        }

        // Switch between login and register
        const switchToRegister = document.getElementById('switchToRegister');
        const switchToLogin = document.getElementById('switchToLogin');
        
        if (switchToRegister) {
            switchToRegister.addEventListener('click', () => this.showRegisterForm());
        }
        
        if (switchToLogin) {
            switchToLogin.addEventListener('click', () => this.showLoginForm());
        }
    }

    // Load user from localStorage
    loadUser() {
        const savedUser = DataManager.getFromLocalStorage('currentUser');
        this.currentUser = savedUser;
        return savedUser;
    }

    // Save user to localStorage
    saveUser(user) {
        this.currentUser = user;
        DataManager.saveToLocalStorage('currentUser', user);
    }

    // Check login status
    checkLoginStatus() {
        if (this.currentUser) {
            this.updateUIForLoggedIn();
            this.showWelcomePopup(this.currentUser.name);
        } else {
            this.updateUIForLoggedOut();
        }
    }

    // Show login modal
    showLoginModal() {
        const modal = document.getElementById('loginModal');
        if (modal) {
            modal.classList.add('active');
            this.showLoginForm();
        }
    }

    // Close login modal
    closeLoginModal() {
        const modal = document.getElementById('loginModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    // Show login form
    showLoginForm() {
        const loginForm = document.getElementById('loginFormContainer');
        const registerForm = document.getElementById('registerFormContainer');
        
        if (loginForm) loginForm.style.display = 'block';
        if (registerForm) registerForm.style.display = 'none';
    }

    // Show register form
    showRegisterForm() {
        const loginForm = document.getElementById('loginFormContainer');
        const registerForm = document.getElementById('registerFormContainer');
        
        if (loginForm) loginForm.style.display = 'none';
        if (registerForm) registerForm.style.display = 'block';
    }

    // Handle login
    handleLogin() {
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        if (!email || !password) {
            this.showNotification('Please fill all fields!', 'error');
            return;
        }

        // Get users from localStorage
        const users = DataManager.getFromLocalStorage('users') || [];
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            // Remove password before saving
            const { password, ...userWithoutPassword } = user;
            this.saveUser(userWithoutPassword);
            this.closeLoginModal();
            this.updateUIForLoggedIn();
            this.showWelcomePopup(user.name);
            this.showNotification('Login successful!', 'success');
        } else {
            this.showNotification('Invalid email or password!', 'error');
        }
    }

    // Handle register
    handleRegister() {
        const name = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('registerConfirmPassword').value;

        if (!name || !email || !password || !confirmPassword) {
            this.showNotification('Please fill all fields!', 'error');
            return;
        }

        if (password !== confirmPassword) {
            this.showNotification('Passwords do not match!', 'error');
            return;
        }

        if (password.length < 6) {
            this.showNotification('Password must be at least 6 characters!', 'error');
            return;
        }

        // Get users from localStorage
        const users = DataManager.getFromLocalStorage('users') || [];
        
        // Check if user already exists
        if (users.find(u => u.email === email)) {
            this.showNotification('Email already registered!', 'error');
            return;
        }

        // Create new user
        const newUser = {
            id: Date.now(),
            name: name,
            email: email,
            password: password, // In production, hash this!
            createdAt: Date.now()
        };

        users.push(newUser);
        DataManager.saveToLocalStorage('users', users);

        // Auto login
        const { password: _, ...userWithoutPassword } = newUser;
        this.saveUser(userWithoutPassword);
        this.closeLoginModal();
        this.updateUIForLoggedIn();
        this.showWelcomePopup(newUser.name);
        this.showNotification('Registration successful!', 'success');
    }

    // Handle logout
    handleLogout() {
        if (confirm('Are you sure you want to logout?')) {
            this.currentUser = null;
            DataManager.removeFromLocalStorage('currentUser');
            this.updateUIForLoggedOut();
            this.showNotification('Logged out successfully!', 'success');
        }
    }

    // Update UI for logged in user
    updateUIForLoggedIn() {
        if (!this.currentUser) return;

        // Update user dropdown
        const userName = document.querySelector('.user-info h4');
        const userEmail = document.querySelector('.user-info p');
        
        if (userName) userName.textContent = `Welcome, ${this.currentUser.name}`;
        if (userEmail) userEmail.textContent = this.currentUser.email;

        // Update profile modal
        const profileName = document.querySelector('#profileModal input[type="text"]');
        const profileEmail = document.querySelector('#profileModal input[type="email"]');
        
        if (profileName) profileName.value = this.currentUser.name;
        if (profileEmail) profileEmail.value = this.currentUser.email;

        // Show logout button
        const logoutBtn = document.querySelector('.dropdown-item.logout');
        if (logoutBtn) {
            logoutBtn.style.display = 'block';
        }
    }

    // Update UI for logged out user
    updateUIForLoggedOut() {
        const userName = document.querySelector('.user-info h4');
        const userEmail = document.querySelector('.user-info p');
        
        if (userName) userName.textContent = 'Welcome, Guest';
        if (userEmail) userEmail.textContent = 'guest@example.com';

        // Hide logout button
        const logoutBtn = document.querySelector('.dropdown-item.logout');
        if (logoutBtn) {
            logoutBtn.style.display = 'block';
        }
    }

    // Show welcome popup
    showWelcomePopup(userName) {
        // Check if already shown today
        const lastWelcome = DataManager.getFromLocalStorage('lastWelcome');
        const today = new Date().toDateString();
        
        if (lastWelcome === today) {
            return; // Don't show again today
        }

        const popup = document.createElement('div');
        popup.className = 'welcome-popup';
        popup.innerHTML = `
            <div class="welcome-popup-content">
                <div class="welcome-popup-icon">
                    <i class="fas fa-heart"></i>
                </div>
                <h2>Welcome to FashionStore!</h2>
                <p>Hello, <strong>${userName}</strong>! We're excited to have you here.</p>
                <p>Explore our amazing collection and enjoy exclusive deals!</p>
                <button class="btn btn-primary" onclick="this.closest('.welcome-popup').remove()">
                    Start Shopping
                </button>
            </div>
        `;

        popup.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.7);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10002;
            animation: fadeIn 0.3s ease;
        `;

        document.body.appendChild(popup);

        // Mark as shown today
        DataManager.saveToLocalStorage('lastWelcome', today);

        // Auto close after 5 seconds
        setTimeout(() => {
            if (popup.parentNode) {
                popup.style.animation = 'fadeOut 0.3s ease';
                setTimeout(() => popup.remove(), 300);
            }
        }, 5000);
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

// Initialize auth system
let auth;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        auth = new AuthSystem();
        window.auth = auth;
    });
} else {
    auth = new AuthSystem();
    window.auth = auth;
}

// Update logout handler in profile.js
if (typeof handleLogout !== 'undefined') {
    const originalHandleLogout = handleLogout;
    handleLogout = function() {
        if (auth) {
            auth.handleLogout();
        } else {
            originalHandleLogout();
        }
    };
}
