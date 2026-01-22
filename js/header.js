document.addEventListener('DOMContentLoaded', function() {
    // Toggle User Dropdown
    const userBtn = document.getElementById('userBtn');
    const userDropdown = document.getElementById('userDropdown');
    
    if (userBtn && userDropdown) {
        userBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            userDropdown.style.display = userDropdown.style.display === 'block' ? 'none' : 'block';
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', function(e) {
            if (!userBtn.contains(e.target) && !userDropdown.contains(e.target)) {
                userDropdown.style.display = 'none';
            }
        });
    }
    
    // Mobile Menu Toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navMenu = document.querySelector('.nav-menu');
    
    if (mobileMenuBtn && navMenu) {
        mobileMenuBtn.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            this.classList.toggle('active');
        });
    }
    
    // Search Functionality
    const searchInput = document.getElementById('searchInput');
    const searchSuggestions = document.getElementById('searchSuggestions');
    
    if (searchInput && searchSuggestions) {
        searchInput.addEventListener('input', function() {
            const query = this.value.trim();
            
            if (query.length > 2) {
                // Simulate search suggestions
                const suggestions = [
                    `${query} shirts`,
                    `${query} for men`,
                    `${query} for women`,
                    `${query} watches`,
                    `${query} on sale`
                ];
                
                displaySearchSuggestions(suggestions);
            } else {
                searchSuggestions.style.display = 'none';
            }
        });
        
        // Close suggestions when clicking outside
        document.addEventListener('click', function(e) {
            if (!searchInput.contains(e.target) && !searchSuggestions.contains(e.target)) {
                searchSuggestions.style.display = 'none';
            }
        });
    }
    
    function displaySearchSuggestions(suggestions) {
        if (!searchSuggestions) return;
        
        searchSuggestions.innerHTML = '';
        
        if (suggestions.length === 0) {
            searchSuggestions.style.display = 'none';
            return;
        }
        
        const ul = document.createElement('ul');
        
        suggestions.forEach(suggestion => {
            const li = document.createElement('li');
            li.textContent = suggestion;
            li.addEventListener('click', function() {
                searchInput.value = this.textContent;
                searchSuggestions.style.display = 'none';
                // Trigger search
                performSearch(this.textContent);
            });
            ul.appendChild(li);
        });
        
        searchSuggestions.appendChild(ul);
        searchSuggestions.style.display = 'block';
    }
    
    function performSearch(query) {
        // Implement your search functionality here
        console.log('Searching for:', query);
        // Redirect to search results page or filter products
    }
    
    // Currency Switcher
    const currencySelect = document.getElementById('currencySelect');
    if (currencySelect) {
        currencySelect.addEventListener('change', function() {
            const currency = this.value;
            // Implement currency change logic
            console.log('Currency changed to:', currency);
            // You can update prices here or make an API call to update currency
        });
    }
    
    // Language Switcher
    const languageSelect = document.getElementById('languageSelect');
    if (languageSelect) {
        languageSelect.addEventListener('change', function() {
            const lang = this.value;
            // Implement language change logic
            console.log('Language changed to:', lang);
            // You can implement i18n here
        });
    }
    
    // Cart Count Update
    function updateCartCount() {
        const cartCount = document.getElementById('cartCount');
        if (cartCount) {
            // Get cart count from your cart system
            const count = getCartItemCount(); // Implement this function
            cartCount.textContent = count;
            cartCount.style.display = count > 0 ? 'flex' : 'none';
        }
    }
    
    function getCartItemCount() {
        // Implement this function to get the actual cart count
        // For now, return 0
        return 0;
    }
    
    // Wishlist Count Update
    function updateWishlistCount() {
        const wishlistCount = document.getElementById('wishlistCount');
        if (wishlistCount) {
            // Get wishlist count from your wishlist system
            const count = getWishlistItemCount(); // Implement this function
            wishlistCount.textContent = count;
            wishlistCount.style.display = count > 0 ? 'flex' : 'none';
        }
    }
    
    function getWishlistItemCount() {
        // Implement this function to get the actual wishlist count
        // For now, return 0
        return 0;
    }
    
    // Initialize
    updateCartCount();
    updateWishlistCount();
    
    // Add to Cart Animation
    function addToCartAnimation(button) {
        const cartIcon = document.querySelector('.cart-icon');
        if (!cartIcon) return;
        
        const buttonRect = button.getBoundingClientRect();
        const cartRect = cartIcon.getBoundingClientRect();
        
        const animation = document.createElement('div');
        animation.className = 'add-to-cart-animation';
        animation.innerHTML = '<i class="fas fa-shopping-cart"></i>';
        
        // Position the animation at the button
        animation.style.left = `${buttonRect.left + window.scrollX}px`;
        animation.style.top = `${buttonRect.top + window.scrollY}px`;
        
        document.body.appendChild(animation);
        
        // Trigger reflow
        void animation.offsetWidth;
        
        // Animate to cart
        animation.style.left = `${cartRect.right - 30}px`;
        animation.style.top = `${cartRect.top + window.scrollY}px`;
        animation.style.opacity = '0';
        animation.style.transform = 'scale(0.5)';
        
        // Remove animation element after it completes
        setTimeout(() => {
            document.body.removeChild(animation);
            // Update cart count
            updateCartCount();
            // Show cart dropdown or notification
            showAddToCartNotification();
        }, 1000);
    }
    
    function showAddToCartNotification() {
        // Implement a notification or show cart dropdown
        const notification = document.createElement('div');
        notification.className = 'add-to-cart-notification animate__animated animate__fadeInUp';
        notification.innerHTML = 'Item added to cart!';
        
        document.body.appendChild(notification);
        
        // Remove notification after delay
        setTimeout(() => {
            notification.classList.remove('animate__fadeInUp');
            notification.classList.add('animate__fadeOutDown');
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 500);
        }, 3000);
    }
    
    // Expose functions to global scope if needed
    window.headerFunctions = {
        addToCartAnimation,
        updateCartCount,
        updateWishlistCount
    };
});
