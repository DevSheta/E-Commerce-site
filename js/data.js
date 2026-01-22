// ===== PRODUCT DATABASE =====
const productsDatabase = [
    // Men's Clothing
    {
        id: 1,
        name: "Classic Denim Jacket",
        category: "men-clothing",
        price: 6499,
        originalPrice: 8299,
        rating: 4.5,
        reviews: 128,
        description: "Timeless denim jacket with a modern fit. Perfect for casual outings and layering.",
        badge: "sale",
        icon: "fa-vest",
        image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800&h=800&fit=crop",
        inStock: true,
        sizes: ["S", "M", "L", "XL", "XXL"],
        colors: ["Blue", "Black", "Gray"]
    },
    {
        id: 2,
        name: "Premium Cotton T-Shirt",
        category: "men-clothing",
        price: 2499,
        rating: 4.8,
        reviews: 245,
        description: "Soft, breathable cotton t-shirt. Available in multiple colors.",
        badge: "new",
        icon: "fa-shirt",
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&h=800&fit=crop",
        inStock: true,
        sizes: ["S", "M", "L", "XL"],
        colors: ["White", "Black", "Navy", "Gray"]
    },
    {
        id: 3,
        name: "Slim Fit Chinos",
        category: "men-clothing",
        price: 4999,
        originalPrice: 6499,
        rating: 4.6,
        reviews: 186,
        description: "Versatile slim-fit chinos for any occasion. Comfortable and stylish.",
        icon: "fa-person",
        image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800&h=800&fit=crop",
        inStock: true,
        sizes: ["28", "30", "32", "34", "36"],
        colors: ["Khaki", "Navy", "Black", "Olive"]
    },
    {
        id: 4,
        name: "Leather Bomber Jacket",
        category: "men-clothing",
        price: 16999,
        originalPrice: 20999,
        rating: 4.9,
        reviews: 92,
        description: "Premium leather bomber jacket with classic styling.",
        badge: "sale",
        icon: "fa-vest-patches",
        image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&h=800&fit=crop",
        inStock: true,
        sizes: ["M", "L", "XL"],
        colors: ["Black", "Brown"]
    },
    {
        id: 5,
        name: "Casual Hoodie",
        category: "men-clothing",
        price: 3999,
        rating: 4.7,
        reviews: 312,
        description: "Comfortable cotton blend hoodie with kangaroo pocket.",
        icon: "fa-shirt",
        image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&h=800&fit=crop",
        inStock: true,
        sizes: ["S", "M", "L", "XL", "XXL"],
        colors: ["Gray", "Black", "Navy", "Red"]
    },
    
    // Women's Clothing
    {
        id: 6,
        name: "Floral Summer Dress",
        category: "women-clothing",
        price: 5799,
        originalPrice: 7499,
        rating: 4.8,
        reviews: 203,
        description: "Beautiful floral print dress perfect for summer occasions.",
        badge: "sale",
        icon: "fa-person-dress",
        image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800&h=800&fit=crop",
        inStock: true,
        sizes: ["XS", "S", "M", "L", "XL"],
        colors: ["Floral Pink", "Floral Blue", "Floral Yellow"]
    },
    {
        id: 7,
        name: "Elegant Blazer",
        category: "women-clothing",
        price: 7499,
        rating: 4.6,
        reviews: 156,
        description: "Professional blazer with tailored fit. Perfect for office wear.",
        badge: "new",
        icon: "fa-shirt",
        image: "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=800&h=800&fit=crop",
        inStock: true,
        sizes: ["XS", "S", "M", "L"],
        colors: ["Black", "Navy", "White", "Beige"]
    },
    {
        id: 8,
        name: "High-Waist Jeans",
        category: "women-clothing",
        price: 5499,
        rating: 4.7,
        reviews: 289,
        description: "Trendy high-waist jeans with comfortable stretch fabric.",
        icon: "fa-person",
        image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800&h=800&fit=crop",
        inStock: true,
        sizes: ["24", "26", "28", "30", "32"],
        colors: ["Light Blue", "Dark Blue", "Black"]
    },
    {
        id: 9,
        name: "Silk Blouse",
        category: "women-clothing",
        price: 4599,
        originalPrice: 6299,
        rating: 4.9,
        reviews: 178,
        description: "Luxurious silk blouse with elegant draping.",
        badge: "sale",
        icon: "fa-shirt",
        image: "https://images.unsplash.com/photo-1564257577154-75fc76d97727?w=800&h=800&fit=crop",
        inStock: true,
        sizes: ["XS", "S", "M", "L"],
        colors: ["White", "Ivory", "Blush", "Black"]
    },
    {
        id: 10,
        name: "Maxi Skirt",
        category: "women-clothing",
        price: 3799,
        rating: 4.5,
        reviews: 134,
        description: "Flowing maxi skirt with comfortable elastic waistband.",
        icon: "fa-person-dress",
        image: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=800&h=800&fit=crop",
        inStock: true,
        sizes: ["XS", "S", "M", "L", "XL"],
        colors: ["Black", "Navy", "Burgundy", "Olive"]
    },
    {
        id: 11,
        name: "Knit Cardigan",
        category: "women-clothing",
        price: 4999,
        rating: 4.8,
        reviews: 221,
        description: "Cozy knit cardigan perfect for layering.",
        badge: "new",
        icon: "fa-shirt",
        image: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=800&h=800&fit=crop",
        inStock: true,
        sizes: ["S", "M", "L", "XL"],
        colors: ["Cream", "Gray", "Camel", "Black"]
    },
    
    // Watches
    {
        id: 12,
        name: "Classic Chronograph Watch",
        category: "watches",
        price: 20999,
        originalPrice: 24999,
        rating: 4.9,
        reviews: 167,
        description: "Stainless steel chronograph with precise quartz movement.",
        badge: "sale",
        icon: "fa-clock",
        image: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=800&h=800&fit=crop",
        inStock: true,
        colors: ["Silver", "Gold", "Black"]
    },
    {
        id: 13,
        name: "Smart Fitness Watch",
        category: "watches",
        price: 14999,
        rating: 4.7,
        reviews: 423,
        description: "Advanced fitness tracking with heart rate monitor and GPS.",
        badge: "new",
        icon: "fa-clock",
        image: "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=800&h=800&fit=crop",
        inStock: true,
        colors: ["Black", "White", "Blue", "Pink"]
    },
    {
        id: 14,
        name: "Luxury Automatic Watch",
        category: "watches",
        price: 49999,
        originalPrice: 66999,
        rating: 5.0,
        reviews: 89,
        description: "Premium automatic watch with sapphire crystal and leather strap.",
        badge: "sale",
        icon: "fa-clock",
        image: "https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?w=800&h=800&fit=crop",
        inStock: true,
        colors: ["Black", "Brown"]
    },
    {
        id: 15,
        name: "Minimalist Digital Watch",
        category: "watches",
        price: 6699,
        rating: 4.6,
        reviews: 312,
        description: "Sleek digital watch with modern minimalist design.",
        icon: "fa-clock",
        image: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&h=800&fit=crop",
        inStock: true,
        colors: ["Black", "White", "Navy"]
    },
    {
        id: 16,
        name: "Sport Dive Watch",
        category: "watches",
        price: 16599,
        rating: 4.8,
        reviews: 198,
        description: "Water-resistant dive watch with rotating bezel.",
        icon: "fa-clock",
        image: "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?w=800&h=800&fit=crop",
        inStock: true,
        colors: ["Black", "Blue", "Orange"]
    },
    {
        id: 17,
        name: "Rose Gold Watch",
        category: "watches",
        price: 12499,
        originalPrice: 15799,
        rating: 4.9,
        reviews: 276,
        description: "Elegant rose gold watch with mesh band.",
        badge: "sale",
        icon: "fa-clock",
        image: "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=800&h=800&fit=crop",
        inStock: true,
        colors: ["Rose Gold", "Silver", "Gold"]
    },
    
    // Accessories
    {
        id: 18,
        name: "Leather Wallet",
        category: "accessories",
        price: 3299,
        rating: 4.7,
        reviews: 445,
        description: "Genuine leather bifold wallet with multiple card slots.",
        icon: "fa-wallet",
        image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&h=800&fit=crop",
        inStock: true,
        colors: ["Black", "Brown", "Tan"]
    },
    {
        id: 19,
        name: "Designer Sunglasses",
        category: "accessories",
        price: 10799,
        originalPrice: 14199,
        rating: 4.8,
        reviews: 234,
        description: "Premium polarized sunglasses with UV protection.",
        badge: "sale",
        icon: "fa-glasses",
        image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&h=800&fit=crop",
        inStock: true,
        colors: ["Black", "Tortoise", "Gold"]
    },
    {
        id: 20,
        name: "Canvas Backpack",
        category: "accessories",
        price: 5799,
        rating: 4.6,
        reviews: 328,
        description: "Durable canvas backpack with laptop compartment.",
        badge: "new",
        icon: "fa-bag-shopping",
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&h=800&fit=crop",
        inStock: true,
        colors: ["Black", "Navy", "Olive", "Gray"]
    },
    {
        id: 21,
        name: "Leather Belt",
        category: "accessories",
        price: 2899,
        rating: 4.5,
        reviews: 512,
        description: "Classic leather belt with polished buckle.",
        icon: "fa-crown",
        image: "https://images.unsplash.com/photo-1624222247344-550fb60583f2?w=800&h=800&fit=crop",
        inStock: true,
        colors: ["Black", "Brown", "Cognac"]
    },
    {
        id: 22,
        name: "Silk Scarf",
        category: "accessories",
        price: 3799,
        originalPrice: 4999,
        rating: 4.9,
        reviews: 189,
        description: "Luxurious silk scarf with elegant print.",
        badge: "sale",
        icon: "fa-ribbon",
        image: "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=800&h=800&fit=crop",
        inStock: true,
        colors: ["Floral", "Abstract", "Solid"]
    },
    {
        id: 23,
        name: "Crossbody Bag",
        category: "accessories",
        price: 7499,
        rating: 4.8,
        reviews: 267,
        description: "Stylish crossbody bag with adjustable strap.",
        icon: "fa-bag-shopping",
        image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&h=800&fit=crop",
        inStock: true,
        colors: ["Black", "Tan", "Red", "Navy"]
    },
    {
        id: 24,
        name: "Baseball Cap",
        category: "accessories",
        price: 1999,
        rating: 4.4,
        reviews: 623,
        description: "Classic cotton baseball cap with adjustable strap.",
        icon: "fa-hat-cowboy",
        image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=800&h=800&fit=crop",
        inStock: true,
        colors: ["Black", "Navy", "White", "Red"]
    },
    {
        id: 25,
        name: "Wireless Earbuds",
        category: "accessories",
        price: 1,
        originalPrice: 2999,
        rating: 4.9,
        reviews: 892,
        description: "Premium wireless earbuds with noise cancellation and long battery life. Limited time special offer!",
        badge: "sale",
        icon: "fa-headphones",
        image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&h=800&fit=crop",
        inStock: true,
        colors: ["Black", "White", "Blue", "Pink"]
    }
];

// ===== DEALS DATA =====
const dealsData = [
    {
        id: 1,
        title: "Weekend Sale",
        discount: "30% OFF",
        description: "All clothing items",
        code: "WEEKEND30"
    },
    {
        id: 2,
        title: "Watch Special",
        discount: "25% OFF",
        description: "Selected watches",
        code: "WATCH25"
    },
    {
        id: 3,
        title: "New Customer",
        discount: "15% OFF",
        description: "First purchase",
        code: "NEW15"
    }
];

// ===== LOCAL STORAGE MANAGEMENT =====
class DataManager {
    static saveToLocalStorage(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Error saving to localStorage:', error);
            return false;
        }
    }

    static getFromLocalStorage(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return null;
        }
    }

    static removeFromLocalStorage(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Error removing from localStorage:', error);
            return false;
        }
    }

    static clearLocalStorage() {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('Error clearing localStorage:', error);
            return false;
        }
    }
}

// ===== PRODUCT MANAGEMENT =====
class ProductManager {
    static getAllProducts() {
        return productsDatabase;
    }

    static getProductById(id) {
        return productsDatabase.find(product => product.id === id);
    }

    static getProductsByCategory(category) {
        if (category === 'all') {
            return productsDatabase;
        }
        return productsDatabase.filter(product => product.category === category);
    }

    static searchProducts(query) {
        const searchTerm = query.toLowerCase();
        return productsDatabase.filter(product => 
            product.name.toLowerCase().includes(searchTerm) ||
            product.description.toLowerCase().includes(searchTerm) ||
            product.category.toLowerCase().includes(searchTerm)
        );
    }

    static sortProducts(products, sortBy) {
        const sorted = [...products];
        
        switch(sortBy) {
            case 'price-low':
                return sorted.sort((a, b) => a.price - b.price);
            case 'price-high':
                return sorted.sort((a, b) => b.price - a.price);
            case 'name':
                return sorted.sort((a, b) => a.name.localeCompare(b.name));
            case 'rating':
                return sorted.sort((a, b) => b.rating - a.rating);
            default:
                return sorted;
        }
    }

    static filterByPriceRange(products, min, max) {
        return products.filter(product => 
            product.price >= min && product.price <= max
        );
    }

    static getInStockProducts() {
        return productsDatabase.filter(product => product.inStock);
    }

    static getFeaturedProducts(count = 6) {
        return productsDatabase
            .filter(product => product.badge === 'new' || product.badge === 'sale')
            .slice(0, count);
    }
}

// ===== CATEGORY MANAGEMENT =====
const categories = [
    {
        id: 'all',
        name: 'All Products',
        icon: 'fa-store'
    },
    {
        id: 'men-clothing',
        name: "Men's Clothing",
        icon: 'fa-tshirt',
        description: 'Trendy outfits for modern men'
    },
    {
        id: 'women-clothing',
        name: "Women's Clothing",
        icon: 'fa-female',
        description: 'Elegant fashion for women'
    },
    {
        id: 'watches',
        name: 'Watches',
        icon: 'fa-clock',
        description: 'Premium timepieces'
    },
    {
        id: 'accessories',
        name: 'Accessories',
        icon: 'fa-gem',
        description: 'Complete your look'
    }
];

// ===== UTILITY FUNCTIONS =====
const Utils = {
    formatPrice(price) {
        // Get currency symbol from settings or default to ₹
        const currencySymbol = window.currentCurrencySymbol || 
                              (window.settingsManager && window.settingsManager.settings.currencySymbol) || 
                              '₹';
        return `${currencySymbol}${price.toFixed(2)}`;
    },

    generateStars(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;
        let starsHTML = '';

        for (let i = 0; i < fullStars; i++) {
            starsHTML += '<i class="fas fa-star"></i>';
        }

        if (hasHalfStar) {
            starsHTML += '<i class="fas fa-star-half-alt"></i>';
        }

        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
        for (let i = 0; i < emptyStars; i++) {
            starsHTML += '<i class="far fa-star"></i>';
        }

        return starsHTML;
    },

    calculateDiscount(price, originalPrice) {
        if (!originalPrice) return 0;
        return Math.round(((originalPrice - price) / originalPrice) * 100);
    },

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        productsDatabase,
        dealsData,
        categories,
        DataManager,
        ProductManager,
        Utils
    };
}
