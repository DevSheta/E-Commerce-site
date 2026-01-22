// ===== SETTINGS MANAGEMENT =====
class SettingsManager {
    constructor() {
        this.settings = this.loadSettings();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.applySettings();
    }

    // Load settings from localStorage
    loadSettings() {
        const saved = DataManager.getFromLocalStorage('userSettings');
        return saved || {
            theme: 'light',
            notifications: true,
            emailNotifications: true,
            smsNotifications: false,
            currency: 'INR',
            language: 'en',
            currencySymbol: '₹',
            showPriceInCart: true,
            autoAddToCart: false,
            showProductImages: true,
            itemsPerPage: 12,
            sortBy: 'default',
            privacyMode: false,
            saveSearchHistory: true,
            showRecommendations: true
        };
    }

    // Save settings to localStorage
    saveSettings() {
        DataManager.saveToLocalStorage('userSettings', this.settings);
        this.applySettings();
        this.showNotification('Settings saved successfully!', 'success');
    }

    // Apply settings to the website
    applySettings() {
        // Apply theme
        let theme = this.settings.theme;
        if (theme === 'auto') {
            // Check system preference
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            theme = prefersDark ? 'dark' : 'light';
        }
        document.documentElement.setAttribute('data-theme', theme);
        document.body.setAttribute('data-theme', theme);
        
        // Apply currency - update Utils if available
        if (window.Utils && this.settings.currencySymbol) {
            // Store currency symbol for price formatting
            window.currentCurrencySymbol = this.settings.currencySymbol;
        }
        
        // Apply language
        this.applyLanguage();
        
        // Apply display preferences
        this.applyDisplayPreferences();
    }

    // Apply language translations
    applyLanguage() {
        const translations = this.getTranslations();
        const lang = this.settings.language;
        
        if (!translations[lang]) return;
        
        const texts = translations[lang];
        
        // Update all elements with data-translate attribute
        document.querySelectorAll('[data-translate]').forEach(element => {
            const key = element.getAttribute('data-translate');
            if (texts[key]) {
                if (element.tagName === 'INPUT' && element.type === 'button' || element.tagName === 'BUTTON') {
                    element.textContent = texts[key];
                } else if (element.tagName === 'INPUT' && element.placeholder) {
                    element.placeholder = texts[key];
                } else {
                    element.textContent = texts[key];
                }
            }
        });

        // Update select options
        document.querySelectorAll('select option[data-translate]').forEach(option => {
            const key = option.getAttribute('data-translate');
            if (texts[key]) {
                option.textContent = texts[key];
            }
        });

        // Update all buttons with data-translate
        document.querySelectorAll('button[data-translate]').forEach(button => {
            const key = button.getAttribute('data-translate');
            if (texts[key]) {
                const icon = button.querySelector('i');
                if (icon) {
                    button.innerHTML = icon.outerHTML + ' ' + texts[key];
                } else {
                    button.textContent = texts[key];
                }
            }
        });

        // Update dynamically generated content
        this.translateDynamicContent(texts);
    }

    // Translate dynamic content
    translateDynamicContent(texts) {
        // Update user dropdown welcome text
        const welcomeText = document.querySelector('.user-info h4');
        if (welcomeText && texts['welcome']) {
            const userName = welcomeText.textContent.replace('Welcome, ', '').replace('स्वागत है, ', '').replace('Bienvenido, ', '').replace('Bienvenue, ', '');
            welcomeText.textContent = `${texts['welcome']}, ${userName}`;
        }

        // Update cart title
        const cartTitle = document.querySelector('.cart-header h3');
        if (cartTitle && texts['shoppingCart']) {
            cartTitle.textContent = texts['shoppingCart'];
        }

        // Update section titles
        const sectionTitles = document.querySelectorAll('.section-title');
        sectionTitles.forEach(title => {
            const key = title.getAttribute('data-translate');
            if (key && texts[key]) {
                title.textContent = texts[key];
            }
        });
    }

    // Get translations
    getTranslations() {
        return {
            en: {
                'home': 'Home',
                'products': 'Products',
                'categories': 'Categories',
                'deals': 'Deals',
                'contact': 'Contact',
                'welcome': 'Welcome',
                'cart': 'Cart',
                'profile': 'Profile',
                'logout': 'Logout',
                'shopNow': 'Shop Now',
                'viewDeals': 'View Deals',
                'discoverStyle': 'Discover Your Perfect Style',
                'premiumCollection': 'Premium fashion collection for men and women. Exclusive watches and trending outfits.',
                'shopByCategory': 'Shop by Category',
                'mensClothing': "Men's Clothing",
                'womensClothing': "Women's Clothing",
                'watches': 'Watches',
                'accessories': 'Accessories',
                'ourProducts': 'Our Products',
                'allProducts': 'All Products',
                'specialDeals': 'Special Deals',
                'shoppingCart': 'Shopping Cart',
                'total': 'Total',
                'checkout': 'Checkout',
                'addToCart': 'Add to Cart',
                'add': 'Add',
                'myProfile': 'My Profile',
                'myOrders': 'My Orders',
                'wishlist': 'Wishlist',
                'settings': 'Settings',
                'adminLogin': 'Admin Login',
                'adminPanel': 'Admin Panel',
                'adminLogout': 'Admin Logout',
                'sortByDefault': 'Sort by Default',
                'priceLowToHigh': 'Price: Low to High',
                'priceHighToLow': 'Price: High to Low',
                'nameAtoZ': 'Name: A to Z',
                'ratingHighToLow': 'Rating: High to Low',
                'saveChanges': 'Save Changes',
                'saveSettings': 'Save Settings',
                'resetToDefault': 'Reset to Default',
                'noProductsFound': 'No products found',
                'tryAdjusting': 'Try adjusting your search or filter',
                'yourCartIsEmpty': 'Your cart is empty',
                'inStock': 'In Stock',
                'outOfStock': 'Out of Stock',
                'availableSizes': 'Available Sizes',
                'availableColors': 'Available Colors',
                'stock': 'Stock',
                'reviews': 'reviews',
                'addToWishlist': 'Add to Wishlist',
                'removeFromWishlist': 'Remove from Wishlist',
                'yourWishlistIsEmpty': 'Your wishlist is empty',
                'addItemsYouLove': 'Add items you love to your wishlist!'
            },
            hi: {
                'home': 'होम',
                'products': 'उत्पाद',
                'categories': 'श्रेणियाँ',
                'deals': 'डील्स',
                'contact': 'संपर्क',
                'welcome': 'स्वागत है',
                'cart': 'कार्ट',
                'profile': 'प्रोफ़ाइल',
                'logout': 'लॉगआउट',
                'shopNow': 'अभी खरीदें',
                'viewDeals': 'डील्स देखें',
                'discoverStyle': 'अपनी परफेक्ट स्टाइल खोजें',
                'premiumCollection': 'पुरुषों और महिलाओं के लिए प्रीमियम फैशन संग्रह। विशेष घड़ियाँ और ट्रेंडिंग आउटफिट्स।',
                'shopByCategory': 'श्रेणी के अनुसार खरीदारी',
                'mensClothing': 'पुरुषों के कपड़े',
                'womensClothing': 'महिलाओं के कपड़े',
                'watches': 'घड़ियाँ',
                'accessories': 'एक्सेसरीज',
                'ourProducts': 'हमारे उत्पाद',
                'allProducts': 'सभी उत्पाद',
                'specialDeals': 'विशेष डील्स',
                'shoppingCart': 'शॉपिंग कार्ट',
                'total': 'कुल',
                'checkout': 'चेकआउट',
                'addToCart': 'कार्ट में जोड़ें',
                'add': 'जोड़ें',
                'myProfile': 'मेरी प्रोफ़ाइल',
                'myOrders': 'मेरे ऑर्डर',
                'wishlist': 'विशलिस्ट',
                'settings': 'सेटिंग्स',
                'adminLogin': 'एडमिन लॉगिन',
                'adminPanel': 'एडमिन पैनल',
                'adminLogout': 'एडमिन लॉगआउट',
                'sortByDefault': 'डिफ़ॉल्ट के अनुसार क्रमबद्ध करें',
                'priceLowToHigh': 'कीमत: कम से ज्यादा',
                'priceHighToLow': 'कीमत: ज्यादा से कम',
                'nameAtoZ': 'नाम: A से Z',
                'ratingHighToLow': 'रेटिंग: उच्च से निम्न',
                'saveChanges': 'परिवर्तन सहेजें',
                'saveSettings': 'सेटिंग्स सहेजें',
                'resetToDefault': 'डिफ़ॉल्ट पर रीसेट करें',
                'noProductsFound': 'कोई उत्पाद नहीं मिला',
                'tryAdjusting': 'अपनी खोज या फ़िल्टर को समायोजित करने का प्रयास करें',
                'yourCartIsEmpty': 'आपकी कार्ट खाली है',
                'inStock': 'स्टॉक में',
                'outOfStock': 'स्टॉक खत्म',
                'availableSizes': 'उपलब्ध साइज',
                'availableColors': 'उपलब्ध रंग',
                'stock': 'स्टॉक',
                'reviews': 'समीक्षाएं',
                'addToWishlist': 'विशलिस्ट में जोड़ें',
                'removeFromWishlist': 'विशलिस्ट से हटाएं',
                'yourWishlistIsEmpty': 'आपकी विशलिस्ट खाली है',
                'addItemsYouLove': 'वे आइटम जोड़ें जिन्हें आप पसंद करते हैं!'
            },
            es: {
                'home': 'Inicio',
                'products': 'Productos',
                'categories': 'Categorías',
                'deals': 'Ofertas',
                'contact': 'Contacto',
                'welcome': 'Bienvenido',
                'cart': 'Carrito',
                'profile': 'Perfil',
                'logout': 'Cerrar sesión',
                'shopNow': 'Comprar Ahora',
                'viewDeals': 'Ver Ofertas',
                'discoverStyle': 'Descubre Tu Estilo Perfecto',
                'premiumCollection': 'Colección de moda premium para hombres y mujeres. Relojes exclusivos y outfits de tendencia.',
                'shopByCategory': 'Comprar por Categoría',
                'mensClothing': 'Ropa de Hombre',
                'womensClothing': 'Ropa de Mujer',
                'watches': 'Relojes',
                'accessories': 'Accesorios',
                'ourProducts': 'Nuestros Productos',
                'allProducts': 'Todos los Productos',
                'specialDeals': 'Ofertas Especiales',
                'shoppingCart': 'Carrito de Compras',
                'total': 'Total',
                'checkout': 'Pagar',
                'addToCart': 'Agregar al Carrito',
                'add': 'Agregar',
                'myProfile': 'Mi Perfil',
                'myOrders': 'Mis Pedidos',
                'wishlist': 'Lista de Deseos',
                'settings': 'Configuración',
                'adminLogin': 'Inicio de Sesión Admin',
                'adminPanel': 'Panel de Admin',
                'adminLogout': 'Cerrar Sesión Admin',
                'sortByDefault': 'Ordenar por Defecto',
                'priceLowToHigh': 'Precio: Bajo a Alto',
                'priceHighToLow': 'Precio: Alto a Bajo',
                'nameAtoZ': 'Nombre: A a Z',
                'ratingHighToLow': 'Calificación: Alta a Baja',
                'saveChanges': 'Guardar Cambios',
                'saveSettings': 'Guardar Configuración',
                'resetToDefault': 'Restablecer por Defecto',
                'noProductsFound': 'No se encontraron productos',
                'tryAdjusting': 'Intenta ajustar tu búsqueda o filtro',
                'yourCartIsEmpty': 'Tu carrito está vacío',
                'inStock': 'En Stock',
                'outOfStock': 'Agotado',
                'availableSizes': 'Tallas Disponibles',
                'availableColors': 'Colores Disponibles',
                'stock': 'Stock',
                'reviews': 'reseñas',
                'addToWishlist': 'Agregar a Lista de Deseos',
                'removeFromWishlist': 'Quitar de Lista de Deseos',
                'yourWishlistIsEmpty': 'Tu lista de deseos está vacía',
                'addItemsYouLove': '¡Agrega artículos que te encanten!'
            },
            fr: {
                'home': 'Accueil',
                'products': 'Produits',
                'categories': 'Catégories',
                'deals': 'Offres',
                'contact': 'Contact',
                'welcome': 'Bienvenue',
                'cart': 'Panier',
                'profile': 'Profil',
                'logout': 'Déconnexion',
                'shopNow': 'Acheter Maintenant',
                'viewDeals': 'Voir les Offres',
                'discoverStyle': 'Découvrez Votre Style Parfait',
                'premiumCollection': 'Collection de mode premium pour hommes et femmes. Montres exclusives et tenues tendance.',
                'shopByCategory': 'Acheter par Catégorie',
                'mensClothing': 'Vêtements Homme',
                'womensClothing': 'Vêtements Femme',
                'watches': 'Montres',
                'accessories': 'Accessoires',
                'ourProducts': 'Nos Produits',
                'allProducts': 'Tous les Produits',
                'specialDeals': 'Offres Spéciales',
                'shoppingCart': 'Panier d\'Achat',
                'total': 'Total',
                'checkout': 'Commander',
                'addToCart': 'Ajouter au Panier',
                'add': 'Ajouter',
                'myProfile': 'Mon Profil',
                'myOrders': 'Mes Commandes',
                'wishlist': 'Liste de Souhaits',
                'settings': 'Paramètres',
                'adminLogin': 'Connexion Admin',
                'adminPanel': 'Panneau Admin',
                'adminLogout': 'Déconnexion Admin',
                'sortByDefault': 'Trier par Défaut',
                'priceLowToHigh': 'Prix: Bas à Élevé',
                'priceHighToLow': 'Prix: Élevé à Bas',
                'nameAtoZ': 'Nom: A à Z',
                'ratingHighToLow': 'Note: Élevée à Faible',
                'saveChanges': 'Enregistrer les Modifications',
                'saveSettings': 'Enregistrer les Paramètres',
                'resetToDefault': 'Réinitialiser par Défaut',
                'noProductsFound': 'Aucun produit trouvé',
                'tryAdjusting': 'Essayez d\'ajuster votre recherche ou filtre',
                'yourCartIsEmpty': 'Votre panier est vide',
                'inStock': 'En Stock',
                'outOfStock': 'Rupture de Stock',
                'availableSizes': 'Tailles Disponibles',
                'availableColors': 'Couleurs Disponibles',
                'stock': 'Stock',
                'reviews': 'avis',
                'addToWishlist': 'Ajouter à la Liste de Souhaits',
                'removeFromWishlist': 'Retirer de la Liste de Souhaits',
                'yourWishlistIsEmpty': 'Votre liste de souhaits est vide',
                'addItemsYouLove': 'Ajoutez des articles que vous aimez!'
            }
        };
    }

    // Apply display preferences
    applyDisplayPreferences() {
        // Show/hide product images
        if (!this.settings.showProductImages) {
            document.body.classList.add('hide-product-images');
        } else {
            document.body.classList.remove('hide-product-images');
        }
        
        // Show/hide price in cart
        if (!this.settings.showPriceInCart) {
            document.body.classList.add('hide-cart-price');
        } else {
            document.body.classList.remove('hide-cart-price');
        }
    }

    // Setup event listeners
    setupEventListeners() {
        // Settings button - already handled in HTML onclick
        // Add real-time change listeners
        document.addEventListener('change', (e) => {
            if (e.target.id && e.target.id.startsWith('setting')) {
                this.updateToggleUI(e.target);
                
                // Apply changes immediately for certain settings
                if (e.target.id === 'settingTheme') {
                    this.settings.theme = e.target.value;
                    this.applySettings();
                } else if (e.target.id === 'settingCurrency') {
                    this.settings.currency = e.target.value;
                    const currencySymbols = {
                        'INR': '₹',
                        'USD': '$',
                        'EUR': '€',
                        'GBP': '£'
                    };
                    this.settings.currencySymbol = currencySymbols[e.target.value] || '₹';
                    window.currentCurrencySymbol = this.settings.currencySymbol;
                    // Reload products to update prices
                    if (window.app) {
                        window.app.loadProducts(window.app.currentFilter, window.app.currentSort);
                    }
                    if (window.cart) {
                        window.cart.updateCartUI();
                    }
                } else if (e.target.id === 'settingLanguage') {
                    this.settings.language = e.target.value;
                    this.applyLanguage();
                } else if (e.target.id === 'settingShowProductImages') {
                    this.settings.showProductImages = e.target.checked;
                    this.applyDisplayPreferences();
                } else if (e.target.id === 'settingShowPriceInCart') {
                    this.settings.showPriceInCart = e.target.checked;
                    this.applyDisplayPreferences();
                    if (window.cart) {
                        window.cart.updateCartUI();
                    }
                }
                
                // Auto-save on change
                DataManager.saveToLocalStorage('userSettings', this.settings);
            }
        });

        // Close modal on backdrop click
        const modal = document.getElementById('settingsModal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeSettingsModal();
                }
            });
        }

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const modal = document.getElementById('settingsModal');
                if (modal && modal.classList.contains('active')) {
                    this.closeSettingsModal();
                }
            }
        });

        // Listen for system theme changes
        if (window.matchMedia) {
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
                if (this.settings.theme === 'auto') {
                    this.applySettings();
                }
            });
        }
    }

    // Show settings modal
    showSettingsModal() {
        const modal = document.getElementById('settingsModal');
        if (modal) {
            modal.classList.add('active');
            this.loadSettingsUI();
        }
    }

    // Close settings modal
    closeSettingsModal() {
        const modal = document.getElementById('settingsModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    // Load settings UI with current values
    loadSettingsUI() {
        // Theme
        const themeSelect = document.getElementById('settingTheme');
        if (themeSelect) themeSelect.value = this.settings.theme;

        // Notifications
        const notificationsToggle = document.getElementById('settingNotifications');
        if (notificationsToggle) {
            notificationsToggle.checked = this.settings.notifications;
            this.updateToggleUI(notificationsToggle);
        }

        const emailNotifications = document.getElementById('settingEmailNotifications');
        if (emailNotifications) {
            emailNotifications.checked = this.settings.emailNotifications;
            this.updateToggleUI(emailNotifications);
        }

        const smsNotifications = document.getElementById('settingSmsNotifications');
        if (smsNotifications) {
            smsNotifications.checked = this.settings.smsNotifications;
            this.updateToggleUI(smsNotifications);
        }

        // Currency
        const currencySelect = document.getElementById('settingCurrency');
        if (currencySelect) currencySelect.value = this.settings.currency;

        // Language
        const languageSelect = document.getElementById('settingLanguage');
        if (languageSelect) languageSelect.value = this.settings.language;

        // Display preferences
        const showPriceInCart = document.getElementById('settingShowPriceInCart');
        if (showPriceInCart) {
            showPriceInCart.checked = this.settings.showPriceInCart;
            this.updateToggleUI(showPriceInCart);
        }

        const autoAddToCart = document.getElementById('settingAutoAddToCart');
        if (autoAddToCart) {
            autoAddToCart.checked = this.settings.autoAddToCart;
            this.updateToggleUI(autoAddToCart);
        }

        const showProductImages = document.getElementById('settingShowProductImages');
        if (showProductImages) {
            showProductImages.checked = this.settings.showProductImages;
            this.updateToggleUI(showProductImages);
        }

        // Privacy
        const privacyMode = document.getElementById('settingPrivacyMode');
        if (privacyMode) {
            privacyMode.checked = this.settings.privacyMode;
            this.updateToggleUI(privacyMode);
        }

        const saveSearchHistory = document.getElementById('settingSaveSearchHistory');
        if (saveSearchHistory) {
            saveSearchHistory.checked = this.settings.saveSearchHistory;
            this.updateToggleUI(saveSearchHistory);
        }

        const showRecommendations = document.getElementById('settingShowRecommendations');
        if (showRecommendations) {
            showRecommendations.checked = this.settings.showRecommendations;
            this.updateToggleUI(showRecommendations);
        }

        // Items per page
        const itemsPerPage = document.getElementById('settingItemsPerPage');
        if (itemsPerPage) itemsPerPage.value = this.settings.itemsPerPage;
    }

    // Update toggle UI
    updateToggleUI(toggle) {
        const toggleContainer = toggle.closest('.toggle-container');
        if (toggleContainer) {
            if (toggle.checked) {
                toggleContainer.classList.add('active');
            } else {
                toggleContainer.classList.remove('active');
            }
        }
    }

    // Update setting
    updateSetting(key, value) {
        this.settings[key] = value;
        this.saveSettings();
    }

    // Save all settings
    saveAllSettings() {
        // Theme
        const themeSelect = document.getElementById('settingTheme');
        if (themeSelect) this.settings.theme = themeSelect.value;

        // Notifications
        const notificationsToggle = document.getElementById('settingNotifications');
        if (notificationsToggle) this.settings.notifications = notificationsToggle.checked;

        const emailNotifications = document.getElementById('settingEmailNotifications');
        if (emailNotifications) this.settings.emailNotifications = emailNotifications.checked;

        const smsNotifications = document.getElementById('settingSmsNotifications');
        if (smsNotifications) this.settings.smsNotifications = smsNotifications.checked;

        // Currency
        const currencySelect = document.getElementById('settingCurrency');
        if (currencySelect) {
            this.settings.currency = currencySelect.value;
            // Update currency symbol
            const currencySymbols = {
                'INR': '₹',
                'USD': '$',
                'EUR': '€',
                'GBP': '£'
            };
            this.settings.currencySymbol = currencySymbols[currencySelect.value] || '₹';
        }

        // Language
        const languageSelect = document.getElementById('settingLanguage');
        if (languageSelect) this.settings.language = languageSelect.value;

        // Display
        const showPriceInCart = document.getElementById('settingShowPriceInCart');
        if (showPriceInCart) this.settings.showPriceInCart = showPriceInCart.checked;

        const autoAddToCart = document.getElementById('settingAutoAddToCart');
        if (autoAddToCart) this.settings.autoAddToCart = autoAddToCart.checked;

        const showProductImages = document.getElementById('settingShowProductImages');
        if (showProductImages) this.settings.showProductImages = showProductImages.checked;

        // Privacy
        const privacyMode = document.getElementById('settingPrivacyMode');
        if (privacyMode) this.settings.privacyMode = privacyMode.checked;

        const saveSearchHistory = document.getElementById('settingSaveSearchHistory');
        if (saveSearchHistory) this.settings.saveSearchHistory = saveSearchHistory.checked;

        const showRecommendations = document.getElementById('settingShowRecommendations');
        if (showRecommendations) this.settings.showRecommendations = showRecommendations.checked;

        // Items per page
        const itemsPerPage = document.getElementById('settingItemsPerPage');
        if (itemsPerPage) this.settings.itemsPerPage = parseInt(itemsPerPage.value);

        this.saveSettings();
    }

    // Reset to default settings
    resetSettings() {
        if (confirm('Are you sure you want to reset all settings to default?')) {
            DataManager.removeFromLocalStorage('userSettings');
            this.settings = this.loadSettings();
            this.loadSettingsUI();
            this.applySettings();
            this.showNotification('Settings reset to default!', 'success');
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

// Initialize settings manager
let settingsManager;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        settingsManager = new SettingsManager();
        window.settingsManager = settingsManager;
    });
} else {
    settingsManager = new SettingsManager();
    window.settingsManager = settingsManager;
}

// Global function for settings modal
function showSettingsModal() {
    if (window.settingsManager) {
        window.settingsManager.showSettingsModal();
    }
}

function closeSettingsModal() {
    if (window.settingsManager) {
        window.settingsManager.closeSettingsModal();
    }
}
