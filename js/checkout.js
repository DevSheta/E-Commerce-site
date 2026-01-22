// ===== CHECKOUT PAGE MANAGEMENT =====
class CheckoutManager {
    constructor() {
        this.cartItems = this.loadCartItems();
        this.appliedDiscount = null;
        this.selectedPaymentMethod = 'card';
        this.upiVerified = false;
        this.upiTransactionId = null;
        this.paymentPollingInterval = null;
        this.paymentCheckCount = 0;
        this.init();
    }

    init() {
        if (this.cartItems.length === 0) {
            this.showEmptyCart();
        } else {
            this.renderCheckout();
            this.setupEventListeners();
            this.initPaymentGateway();
        }
    }

    loadCartItems() {
        const savedCart = DataManager.getFromLocalStorage('cart');
        return savedCart || [];
    }

    calculateSubtotal() {
        return this.cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    calculateDiscount(code) {
        const deal = dealsData.find(d => d.code === code.toUpperCase());
        if (!deal) return null;

        const subtotal = this.calculateSubtotal();
        let discountAmount = 0;

        // Extract percentage from discount string (e.g., "30% OFF" -> 30)
        const percentMatch = deal.discount.match(/(\d+)%/);
        if (percentMatch) {
            const percent = parseInt(percentMatch[1]);
            
            // Apply discount based on deal description
            if (deal.description.toLowerCase().includes('clothing')) {
                // Only apply to clothing items
                const clothingTotal = this.cartItems
                    .filter(item => item.category.includes('clothing'))
                    .reduce((total, item) => total + (item.price * item.quantity), 0);
                discountAmount = (clothingTotal * percent) / 100;
            } else if (deal.description.toLowerCase().includes('watch')) {
                // Only apply to watches
                const watchTotal = this.cartItems
                    .filter(item => item.category === 'watches')
                    .reduce((total, item) => total + (item.price * item.quantity), 0);
                discountAmount = (watchTotal * percent) / 100;
            } else {
                // Apply to entire cart
                discountAmount = (subtotal * percent) / 100;
            }
        }

        return {
            code: deal.code,
            title: deal.title,
            discount: deal.discount,
            amount: discountAmount,
            description: deal.description
        };
    }

    calculateTotal() {
        const subtotal = this.calculateSubtotal();
        const discountAmount = this.appliedDiscount ? this.appliedDiscount.amount : 0;
        return subtotal - discountAmount;
    }

    applyPromoCode(code) {
        const promoMessage = document.getElementById('promoMessage');
        const appliedPromo = document.getElementById('appliedPromo');
        
        if (!code || code.trim() === '') {
            this.showPromoMessage('Please enter a promo code', 'error');
            return;
        }

        const discount = this.calculateDiscount(code);
        
        if (!discount || discount.amount === 0) {
            this.showPromoMessage('Invalid or inapplicable promo code', 'error');
            this.appliedDiscount = null;
        } else {
            this.appliedDiscount = discount;
            this.showPromoMessage(`${discount.discount} applied successfully!`, 'success');
            
            // Show applied promo badge
            if (appliedPromo) {
                appliedPromo.classList.add('active');
                document.getElementById('appliedPromoCode').textContent = discount.code;
                document.getElementById('appliedPromoDiscount').textContent = discount.discount;
            }
            
            // Clear input
            document.getElementById('promoInput').value = '';
        }
        
        this.updateTotals();
    }

    removePromoCode() {
        this.appliedDiscount = null;
        const appliedPromo = document.getElementById('appliedPromo');
        if (appliedPromo) {
            appliedPromo.classList.remove('active');
        }
        this.showPromoMessage('Promo code removed', 'error');
        this.updateTotals();
    }

    showPromoMessage(message, type) {
        const promoMessage = document.getElementById('promoMessage');
        if (promoMessage) {
            promoMessage.textContent = message;
            promoMessage.className = `promo-message ${type}`;
            promoMessage.innerHTML = `
                <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
                ${message}
            `;
            
            setTimeout(() => {
                promoMessage.style.display = 'none';
            }, 5000);
        }
    }

    updateTotals() {
        const subtotal = this.calculateSubtotal();
        const discountAmount = this.appliedDiscount ? this.appliedDiscount.amount : 0;
        const total = this.calculateTotal();

        document.getElementById('subtotalAmount').textContent = Utils.formatPrice(subtotal);
        
        const discountRow = document.getElementById('discountRow');
        if (this.appliedDiscount) {
            discountRow.style.display = 'flex';
            document.getElementById('discountAmount').textContent = `-${Utils.formatPrice(discountAmount)}`;
        } else {
            discountRow.style.display = 'none';
        }
        
        document.getElementById('totalAmount').textContent = Utils.formatPrice(total);
        
        // Update UPI QR code and amount
        this.updateUpiQrCode();
    }

    updateUpiQrCode() {
        const total = this.calculateTotal();
        const upiAmountElement = document.getElementById('upiAmount');
        const upiQrImage = document.getElementById('upiQrImage');
        
        console.log('Updating UPI QR Code with amount:', total);
        
        if (upiAmountElement) {
            upiAmountElement.textContent = total.toFixed(2);
        } else {
            console.warn('UPI amount element not found');
        }
        
        if (upiQrImage) {
            // Generate UPI payment URL with amount
            const upiId = '9313986192@fam';
            const payeeName = 'sheta dev';
            const amount = total.toFixed(2);
            const transactionNote = 'Fashion Store Purchase';
            
            // UPI URL format: upi://pay?pa=UPI_ID&pn=NAME&am=AMOUNT&cu=INR&tn=NOTE
            const upiUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(payeeName)}&am=${amount}&cu=INR&tn=${encodeURIComponent(transactionNote)}`;
            
            // Try multiple QR code APIs for reliability
            // Primary: QR Server API (more reliable)
            const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(upiUrl)}`;
            
            // Fallback: Google Charts API
            const qrCodeUrlFallback = `https://chart.googleapis.com/chart?cht=qr&chs=300x300&chl=${encodeURIComponent(upiUrl)}`;
            
            console.log('Generated QR URL:', qrCodeUrl);
            console.log('UPI URL:', upiUrl);
            
            upiQrImage.src = qrCodeUrl;
            upiQrImage.alt = `Pay ₹${amount} via UPI`;
            
            // Handle image load errors - try fallback
            upiQrImage.onerror = function() {
                console.warn('Primary QR API failed, trying fallback...');
                this.src = qrCodeUrlFallback;
                
                // If fallback also fails, show manual option
                this.onerror = function() {
                    console.error('All QR APIs failed. Showing manual payment option.');
                    const container = document.getElementById('upiQrContainer');
                    if (container) {
                        container.innerHTML = `
                            <div style="padding: 2rem; text-align: center; background: #f7fafc; border-radius: 8px;">
                                <i class="fas fa-qrcode" style="font-size: 4rem; color: #cbd5e0; margin-bottom: 1rem;"></i>
                                <p style="color: #4a5568; margin-bottom: 0.5rem;">QR Code generation failed</p>
                                <p style="color: #718096; font-size: 0.875rem;">Please use UPI ID below to make payment</p>
                            </div>
                        `;
                    }
                };
            };
            
            upiQrImage.onload = function() {
                console.log('QR code loaded successfully');
                this.style.display = 'block';
            };
        } else {
            console.warn('UPI QR image element not found');
        }
    }

    showEmptyCart() {
        const checkoutGrid = document.getElementById('checkoutGrid');
        checkoutGrid.innerHTML = `
            <div class="checkout-section empty-cart" style="grid-column: 1 / -1;">
                <i class="fas fa-shopping-cart"></i>
                <p>Your cart is empty</p>
                <a href="index (Main).html" class="btn btn-primary">Continue Shopping</a>
            </div>
        `;
    }

    renderCheckout() {
        const checkoutGrid = document.getElementById('checkoutGrid');
        
        checkoutGrid.innerHTML = `
            <!-- Payment Status Banner -->
            <div id="paymentStatusBanner" class="checkout-section" style="grid-column: 1 / -1; padding: 1rem; margin-bottom: 1.5rem; background: #fff3cd; border: 2px solid #ffc107; border-radius: 8px; display: flex; align-items: center; justify-content: space-between;">
                <div style="display: flex; align-items: center; gap: 1rem;">
                    <i class="fas fa-exclamation-triangle" style="font-size: 2rem; color: #ff9800;"></i>
                    <div>
                        <h3 style="margin: 0; color: #856404; font-size: 1.1rem;">Payment Required</h3>
                        <p style="margin: 0.25rem 0 0 0; color: #856404; font-size: 0.9rem;">Please complete payment before placing your order</p>
                    </div>
                </div>
                <div id="paymentStatusIndicator" style="background: #ffc107; color: #856404; padding: 0.5rem 1rem; border-radius: 50px; font-weight: 600; font-size: 0.9rem;">
                    <i class="fas fa-clock"></i> Pending
                </div>
            </div>
            
            <!-- Billing Information -->
            <div class="checkout-section">
                <h2><i class="fas fa-user"></i> Billing Information</h2>
                <form id="checkoutForm">
                    <div class="form-row">
                        <div class="form-group">
                            <label for="firstName">First Name *</label>
                            <input type="text" id="firstName" required>
                        </div>
                        <div class="form-group">
                            <label for="lastName">Last Name *</label>
                            <input type="text" id="lastName" required>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label for="email">Email *</label>
                        <input type="email" id="email" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="phone">Phone Number *</label>
                        <input type="tel" id="phone" required>
                    </div>
                    
                    <div class="form-group">
                        <label for="address">Street Address *</label>
                        <input type="text" id="address" required>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label for="city">City *</label>
                            <input type="text" id="city" required>
                        </div>
                        <div class="form-group">
                            <label for="zipCode">ZIP Code *</label>
                            <input type="text" id="zipCode" required>
                        </div>
                    </div>
                    
                    <div class="form-row">
                        <div class="form-group">
                            <label for="state">State *</label>
                            <input type="text" id="state" required>
                        </div>
                        <div class="form-group">
                            <label for="country">Country *</label>
                            <select id="country" required>
                                <option value="">Select Country</option>
                                <option value="US">United States</option>
                                <option value="CA">Canada</option>
                                <option value="UK">United Kingdom</option>
                                <option value="AU">Australia</option>
                                <option value="IN">India</option>
                            </select>
                        </div>
                    </div>

                    <h2 style="margin-top: 2rem;"><i class="fas fa-credit-card"></i> Payment Method</h2>
                    
                    <!-- Payment Method Selection -->
                    <div class="payment-methods">
                        <div class="payment-method-option active" data-method="card">
                            <i class="fas fa-credit-card"></i>
                            <div class="method-name">Card</div>
                            <div class="method-desc">Credit/Debit Card</div>
                        </div>
                        <div class="payment-method-option" data-method="upi">
                            <i class="fab fa-google-pay"></i>
                            <div class="method-name">UPI</div>
                            <div class="method-desc">Google Pay, PhonePe</div>
                        </div>
                        <div class="payment-method-option" data-method="cod">
                            <i class="fas fa-money-bill-wave"></i>
                            <div class="method-name">COD</div>
                            <div class="method-desc">Cash on Delivery</div>
                        </div>
                    </div>

                    <!-- Card Payment Section -->
                    <div id="cardPayment" class="payment-section active">
                        <div class="form-group">
                            <label for="cardName">Name on Card *</label>
                            <input type="text" id="cardName" class="card-field">
                        </div>
                        
                        <div class="form-group">
                            <label for="cardNumber">Card Number *</label>
                            <input type="text" id="cardNumber" class="card-field" placeholder="1234 5678 9012 3456">
                        </div>
                        
                        <div class="form-row">
                            <div class="form-group">
                                <label for="expiry">Expiry Date *</label>
                                <input type="text" id="expiry" class="card-field" placeholder="MM/YY">
                            </div>
                            <div class="form-group">
                                <label for="cvv">CVV *</label>
                                <input type="text" id="cvv" class="card-field" placeholder="123">
                            </div>
                        </div>
                    </div>

                    <!-- UPI Payment Section -->
                    <div id="upiPayment" class="payment-section">
                        <div class="upi-payment">
                            <p style="color: #4a5568; margin-bottom: 1rem; font-weight: 600;">Scan QR code to pay ₹<span id="upiAmount">${this.calculateTotal().toFixed(2)}</span></p>
                            <div class="upi-qr-code" id="upiQrContainer">
                                <img id="upiQrImage" src="" alt="UPI QR Code" style="width: 100%; height: 100%; object-fit: contain;">
                            </div>
                            <p style="color: #718096; font-size: 0.875rem; margin-bottom: 0.5rem; margin-top: 1rem;">OR Pay to UPI ID:</p>
                            <div class="upi-id-display" id="upiIdDisplay">9313986192@fam</div>
                            <button type="button" class="copy-upi-btn" onclick="checkoutManager.copyUpiId()">
                                <i class="fas fa-copy"></i> Copy UPI ID
                            </button>
                            <p style="color: #718096; font-size: 0.75rem; margin-top: 1rem; text-align: center;">
                                <i class="fas fa-info-circle"></i> Open any UPI app (Google Pay, PhonePe, Paytm) to scan and pay
                            </p>
                            
                            <!-- Auto Payment Verification Status -->
                            <div id="upiAutoVerificationStatus" style="margin-top: 1.5rem; padding: 1.25rem; border-radius: 8px; text-align: center; background: #fff3cd; border: 2px solid #ffc107;">
                                <div style="margin-bottom: 1rem;">
                                    <i class="fas fa-clock" style="font-size: 2.5rem; color: #ff9800;"></i>
                                </div>
                                <h4 style="color: #856404; margin-bottom: 0.5rem; font-size: 1rem;">Waiting for Payment...</h4>
                                <p style="color: #856404; font-size: 0.875rem; margin-bottom: 1rem;">
                                    Please complete the payment using QR code or UPI ID.<br>
                                    Payment will be automatically verified.
                                </p>
                                <div class="payment-check-dots">
                                    <i class="fas fa-spinner fa-spin" style="color: #ff9800; font-size: 1.25rem;"></i>
                                    <span style="margin-left: 0.5rem; color: #856404; font-weight: 600;">Checking for payment...</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- COD Payment Section -->
                    <div id="codPayment" class="payment-section">
                        <div class="cod-info">
                            <h4><i class="fas fa-info-circle"></i> Cash on Delivery Terms</h4>
                            <ul>
                                <li>
                                    <i class="fas fa-check-circle"></i>
                                    <span>Pay when you receive the product</span>
                                </li>
                                <li>
                                    <i class="fas fa-check-circle"></i>
                                    <span>Keep exact amount ready for payment</span>
                                </li>
                                <li>
                                    <i class="fas fa-check-circle"></i>
                                    <span>Additional ₹50 COD charges may apply</span>
                                </li>
                                <li>
                                    <i class="fas fa-check-circle"></i>
                                    <span>Inspect product before payment</span>
                                </li>
                            </ul>
                        </div>
                        <div class="form-group" style="margin-top: 1.5rem;">
                            <label>
                                <input type="checkbox" id="codAgree" class="cod-field" style="width: auto; margin-right: 0.5rem;">
                                I agree to pay cash on delivery *
                            </label>
                        </div>
                    </div>
                </form>
            </div>

            <!-- Order Summary -->
            <div class="checkout-section order-summary">
                <h2><i class="fas fa-shopping-bag"></i> Order Summary</h2>
                
                <div class="summary-items">
                    ${this.cartItems.map(item => `
                        <div class="summary-item">
                            <div class="summary-item-image">
                                ${item.image 
                                    ? `<img src="${item.image}" alt="${item.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                       <i class="fas ${item.icon}" style="display:none;"></i>`
                                    : `<i class="fas ${item.icon}"></i>`
                                }
                            </div>
                            <div class="summary-item-details">
                                <div class="summary-item-name">${item.name}</div>
                                <div class="summary-item-qty">Qty: ${item.quantity}</div>
                            </div>
                            <div class="summary-item-price">${Utils.formatPrice(item.price * item.quantity)}</div>
                        </div>
                    `).join('')}
                </div>

                <!-- Promo Code Section -->
                <div class="promo-section">
                    <h3><i class="fas fa-tag"></i> Promo Code</h3>
                    <div class="promo-input-group">
                        <input type="text" id="promoInput" class="promo-input" placeholder="Enter code">
                        <button class="promo-btn" id="applyPromoBtn">Apply</button>
                    </div>
                    <div id="promoMessage" class="promo-message"></div>
                    <div id="appliedPromo" class="applied-promo">
                        <div class="applied-promo-info">
                            <i class="fas fa-check-circle" style="color: #38a169;"></i>
                            <div>
                                <div class="applied-promo-code" id="appliedPromoCode"></div>
                                <div class="applied-promo-discount" id="appliedPromoDiscount"></div>
                            </div>
                        </div>
                        <button class="remove-promo" id="removePromoBtn">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>

                    <!-- Available Deals -->
                    <div class="available-deals">
                        <h4><i class="fas fa-gift"></i> Available Deals</h4>
                        ${dealsData.map(deal => `
                            <div class="deal-code" data-code="${deal.code}">
                                <strong>${deal.code}</strong> - ${deal.discount} on ${deal.description}
                            </div>
                        `).join('')}
                    </div>
                </div>

                <!-- Totals -->
                <div class="summary-totals">
                    <div class="total-row">
                        <span>Subtotal:</span>
                        <span id="subtotalAmount">${Utils.formatPrice(this.calculateSubtotal())}</span>
                    </div>
                    <div class="total-row discount" id="discountRow" style="display: none;">
                        <span>Discount:</span>
                        <span class="amount" id="discountAmount">₹0.00</span>
                    </div>
                    <div class="total-row final">
                        <span>Total:</span>
                        <span id="totalAmount">${Utils.formatPrice(this.calculateTotal())}</span>
                    </div>
                    <button class="place-order-btn" id="placeOrderBtn">
                        <i class="fas fa-lock"></i> Place Order
                    </button>
                </div>
            </div>
        `;
    }

    setupEventListeners() {
        // Apply promo code button
        const applyPromoBtn = document.getElementById('applyPromoBtn');
        if (applyPromoBtn) {
            applyPromoBtn.addEventListener('click', () => {
                const promoInput = document.getElementById('promoInput');
                this.applyPromoCode(promoInput.value);
            });
        }

        // Remove promo code button
        const removePromoBtn = document.getElementById('removePromoBtn');
        if (removePromoBtn) {
            removePromoBtn.addEventListener('click', () => {
                this.removePromoCode();
            });
        }

        // Promo input enter key
        const promoInput = document.getElementById('promoInput');
        if (promoInput) {
            promoInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.applyPromoCode(promoInput.value);
                }
            });
        }

        // Deal code click to apply
        const dealCodes = document.querySelectorAll('.deal-code');
        dealCodes.forEach(dealCode => {
            dealCode.addEventListener('click', () => {
                const code = dealCode.getAttribute('data-code');
                document.getElementById('promoInput').value = code;
                this.applyPromoCode(code);
            });
        });

        // Place order button
        const placeOrderBtn = document.getElementById('placeOrderBtn');
        if (placeOrderBtn) {
            placeOrderBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.handlePlaceOrder();
            });
        }

        // Payment method switcher
        this.setupPaymentMethodListeners();
        
        // Generate initial UPI QR code
        this.updateUpiQrCode();
    }

    setupPaymentMethodListeners() {
        const paymentOptions = document.querySelectorAll('.payment-method-option');
        paymentOptions.forEach(option => {
            option.addEventListener('click', () => {
                const method = option.getAttribute('data-method');
                this.switchPaymentMethod(method);
            });
        });
    }

    switchPaymentMethod(method) {
        this.selectedPaymentMethod = method;

        // Update active state on buttons
        document.querySelectorAll('.payment-method-option').forEach(opt => {
            opt.classList.remove('active');
        });
        document.querySelector(`[data-method="${method}"]`).classList.add('active');

        // Show/hide payment sections
        document.querySelectorAll('.payment-section').forEach(section => {
            section.classList.remove('active');
        });
        document.getElementById(`${method}Payment`).classList.add('active');
        
        // Generate/update UPI QR code when UPI is selected
        if (method === 'upi') {
            this.updateUpiQrCode();
            // Reset verification status when switching to UPI
            this.resetUpiVerification();
            // Start automatic payment polling
            this.startPaymentPolling();
        } else {
            // Stop polling when switching away from UPI
            this.stopPaymentPolling();
        }
    }

    resetUpiVerification() {
        this.upiVerified = false;
        this.upiTransactionId = null;
        this.paymentCheckCount = 0;
        
        const statusDiv = document.getElementById('upiAutoVerificationStatus');
        
        if (statusDiv) {
            // Reset to waiting state
            statusDiv.innerHTML = `
                <div style="margin-bottom: 1rem;">
                    <i class="fas fa-clock" style="font-size: 2.5rem; color: #ff9800;"></i>
                </div>
                <h4 style="color: #856404; margin-bottom: 0.5rem; font-size: 1rem;">Waiting for Payment...</h4>
                <p style="color: #856404; font-size: 0.875rem; margin-bottom: 1rem;">
                    Please complete the payment using QR code or UPI ID.<br>
                    Payment will be automatically verified.
                </p>
                <div class="payment-check-dots">
                    <i class="fas fa-spinner fa-spin" style="color: #ff9800; font-size: 1.25rem;"></i>
                    <span style="margin-left: 0.5rem; color: #856404; font-weight: 600;">Checking for payment...</span>
                </div>
            `;
            statusDiv.style.background = '#fff3cd';
            statusDiv.style.border = '2px solid #ffc107';
        }
    }

    copyUpiId() {
        const upiId = document.getElementById('upiIdDisplay').textContent;
        navigator.clipboard.writeText(upiId).then(() => {
            const btn = event.target.closest('.copy-upi-btn');
            const originalHTML = btn.innerHTML;
            btn.innerHTML = '<i class="fas fa-check"></i> Copied!';
            btn.style.background = '#10b981';
            
            setTimeout(() => {
                btn.innerHTML = originalHTML;
                btn.style.background = '#667eea';
            }, 2000);
        }).catch(err => {
            alert('Failed to copy UPI ID. Please copy manually: ' + upiId);
        });
    }

    startPaymentPolling() {
        // Clear any existing polling
        this.stopPaymentPolling();
        
        // Start polling every 3 seconds to check for payment
        this.paymentPollingInterval = setInterval(() => {
            this.checkPaymentStatus();
        }, 3000);
        
        console.log('Started payment polling...');
    }

    stopPaymentPolling() {
        if (this.paymentPollingInterval) {
            clearInterval(this.paymentPollingInterval);
            this.paymentPollingInterval = null;
            console.log('Stopped payment polling');
        }
    }

    checkPaymentStatus() {
        // This simulates checking with payment gateway
        // In real app, this would be an API call to your backend
        // which checks with UPI gateway if payment has been received
        
        if (this.upiVerified) {
            this.stopPaymentPolling();
            return;
        }
        
        this.paymentCheckCount++;
        console.log(`Checking for payment... (attempt ${this.paymentCheckCount})`);
        
        // Update status message
        const statusDiv = document.getElementById('upiAutoVerificationStatus');
        if (statusDiv && !this.upiVerified) {
            const dots = '.'.repeat((this.paymentCheckCount % 4) + 1);
            const statusText = statusDiv.querySelector('span');
            if (statusText) {
                statusText.textContent = `Checking for payment${dots}`;
            }
        }
        
        // Auto-verify payment after 4 checks (12 seconds) to simulate payment gateway detection
        // In production, this would be replaced with actual API call to payment gateway
        // Example: fetch('/api/check-payment', { orderId: this.orderId })
        if (this.paymentCheckCount >= 4) {
            this.autoVerifyDetectedPayment();
        }
    }

    autoVerifyDetectedPayment() {
        // Simulate automatic payment detection and verification
        const statusDiv = document.getElementById('upiAutoVerificationStatus');
        const paymentBanner = document.getElementById('paymentStatusBanner');
        const paymentIndicator = document.getElementById('paymentStatusIndicator');
        const placeOrderBtn = document.getElementById('placeOrderBtn');
        
        console.log('Payment detected! Auto-verifying...');
        
        // Update payment status to processing
        if (paymentBanner && paymentIndicator) {
            paymentBanner.style.background = '#e3f2fd';
            paymentBanner.style.border = '2px solid #2196f3';
            paymentIndicator.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verifying';
            paymentIndicator.style.background = '#2196f3';
            paymentIndicator.style.color = 'white';
            paymentBanner.querySelector('i').className = 'fas fa-spinner fa-spin';
            paymentBanner.querySelector('i').style.color = '#2196f3';
            paymentBanner.querySelector('h3').textContent = 'Payment Detected';
            paymentBanner.querySelector('h3').style.color = '#1565c0';
            paymentBanner.querySelector('p').textContent = 'Verifying payment with UPI gateway...';
            paymentBanner.querySelector('p').style.color = '#1565c0';
        }
        
        // Show processing state in UPI section
        if (statusDiv) {
            statusDiv.innerHTML = `
                <div style="margin-bottom: 1rem;">
                    <i class="fas fa-spinner fa-pulse" style="font-size: 2.5rem; color: #2196f3;"></i>
                </div>
                <h4 style="color: #1565c0; margin-bottom: 0.5rem; font-size: 1rem;">Payment Detected!</h4>
                <p style="color: #1976d2; font-size: 0.875rem; margin-bottom: 1rem;">
                    Verifying payment with UPI gateway...
                </p>
            `;
            statusDiv.style.background = '#e3f2fd';
            statusDiv.style.border = '2px solid #2196f3';
        }
        
        // Verify after short delay
        setTimeout(() => {
            const transactionId = this.generateRandomTransactionId();
            this.upiVerified = true;
            this.upiTransactionId = transactionId;
            
            // Stop polling since payment is verified
            this.stopPaymentPolling();
            
            // Update payment status to success
            if (paymentBanner && paymentIndicator) {
                paymentBanner.style.background = '#d1fae5';
                paymentBanner.style.border = '2px solid #10b981';
                paymentIndicator.innerHTML = '<i class="fas fa-check-circle"></i> Verified';
                paymentIndicator.style.background = '#10b981';
                paymentIndicator.style.color = 'white';
                paymentBanner.querySelector('i').className = 'fas fa-check-circle';
                paymentBanner.querySelector('i').style.color = '#10b981';
                paymentBanner.querySelector('h3').textContent = 'Payment Verified';
                paymentBanner.querySelector('h3').style.color = '#065f46';
                paymentBanner.querySelector('p').textContent = 'Your payment has been successfully verified';
                paymentBanner.querySelector('p').style.color = '#047857';
            }
            
            // Enable place order button
            if (placeOrderBtn) {
                placeOrderBtn.disabled = false;
                placeOrderBtn.innerHTML = '<i class="fas fa-shopping-bag"></i> Place Order';
            }
            
            // Show success state in UPI section
            if (statusDiv) {
                statusDiv.innerHTML = `
                    <div style="margin-bottom: 1rem;">
                        <i class="fas fa-check-circle" style="font-size: 3rem; color: #10b981;"></i>
                    </div>
                    <h4 style="color: #065f46; margin-bottom: 0.5rem; font-size: 1.1rem; font-weight: 700;">✅ Payment Verified Successfully!</h4>
                    <p style="color: #047857; font-size: 0.875rem; margin-bottom: 0.75rem;">
                        Your UPI payment has been confirmed
                    </p>
                    <div style="background: #fff; padding: 0.75rem; border-radius: 6px; margin: 1rem 0;">
                        <p style="color: #065f46; font-size: 0.75rem; margin-bottom: 0.25rem; font-weight: 600;">Transaction ID:</p>
                        <p style="color: #047857; font-size: 0.95rem; font-family: monospace; font-weight: 700;">${transactionId}</p>
                    </div>
                    <p style="color: #059669; font-size: 0.875rem;">
                        <i class="fas fa-shield-alt"></i> Amount: ₹${this.calculateTotal().toFixed(2)}
                    </p>
                `;
                statusDiv.style.background = '#d1fae5';
                statusDiv.style.border = '2px solid #10b981';
            }
            
            console.log('Payment verified successfully! Transaction ID:', transactionId);
        }, 2000);
    }

    simulateQrPayment() {
        // Simulate a successful QR code payment
        const statusDiv = document.getElementById('upiAutoVerificationStatus');
        const simulateBtn = document.getElementById('simulatePaymentBtn');
        
        if (this.upiVerified) {
            alert('Payment already verified!');
            return;
        }
        
        // Disable button
        simulateBtn.disabled = true;
        simulateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing Payment...';
        
        // Show processing state
        if (statusDiv) {
            statusDiv.innerHTML = `
                <div style="margin-bottom: 1rem;">
                    <i class="fas fa-spinner fa-pulse" style="font-size: 2.5rem; color: #2196f3;"></i>
                </div>
                <h4 style="color: #1565c0; margin-bottom: 0.5rem; font-size: 1rem;">Processing Payment...</h4>
                <p style="color: #1976d2; font-size: 0.875rem; margin-bottom: 1rem;">
                    Verifying payment with UPI gateway...
                </p>
            `;
            statusDiv.style.background = '#e3f2fd';
            statusDiv.style.border = '2px solid #2196f3';
        }
        
        // Simulate payment processing and verification
        setTimeout(() => {
            const transactionId = this.generateRandomTransactionId();
            const amount = this.calculateTotal();
            this.upiVerified = true;
            this.upiTransactionId = transactionId;
            
            // Stop polling since payment is verified
            this.stopPaymentPolling();
            
            // Show success popup
            this.showPaymentSuccessPopup(transactionId, amount);
            
            // Show success state
            if (statusDiv) {
                statusDiv.innerHTML = `
                    <div style="margin-bottom: 1rem;">
                        <i class="fas fa-check-circle" style="font-size: 3rem; color: #10b981; animation: scaleIn 0.5s ease;"></i>
                    </div>
                    <h4 style="color: #065f46; margin-bottom: 0.5rem; font-size: 1.1rem; font-weight: 700;">✅ Payment Verified Successfully!</h4>
                    <p style="color: #047857; font-size: 0.875rem; margin-bottom: 0.75rem;">
                        Your UPI payment has been confirmed
                    </p>
                    <div style="background: #fff; padding: 0.75rem; border-radius: 6px; margin: 1rem 0;">
                        <p style="color: #065f46; font-size: 0.75rem; margin-bottom: 0.25rem; font-weight: 600;">Transaction ID:</p>
                        <p style="color: #047857; font-size: 0.95rem; font-family: monospace; font-weight: 700;">${transactionId}</p>
                    </div>
                    <p style="color: #059669; font-size: 0.875rem;">
                        <i class="fas fa-shield-alt"></i> Amount: ₹${amount.toFixed(2)}
                    </p>
                `;
                statusDiv.style.background = '#d1fae5';
                statusDiv.style.border = '2px solid #10b981';
            }
            
            // Update payment banner
            const paymentBanner = document.getElementById('paymentStatusBanner');
            const paymentIndicator = document.getElementById('paymentIndicator');
            if (paymentBanner && paymentIndicator) {
                paymentBanner.style.background = '#d1fae5';
                paymentBanner.style.border = '2px solid #10b981';
                paymentIndicator.innerHTML = '<i class="fas fa-check-circle"></i> Verified';
                paymentIndicator.style.background = '#10b981';
                paymentIndicator.style.color = 'white';
                paymentBanner.querySelector('i').className = 'fas fa-check-circle';
                paymentBanner.querySelector('i').style.color = '#10b981';
                paymentBanner.querySelector('h3').textContent = 'Payment Verified';
                paymentBanner.querySelector('h3').style.color = '#065f46';
                paymentBanner.querySelector('p').textContent = 'Your payment has been successfully verified';
                paymentBanner.querySelector('p').style.color = '#047857';
            }
            
            // Enable place order button
            const placeOrderBtn = document.getElementById('placeOrderBtn');
            if (placeOrderBtn) {
                placeOrderBtn.disabled = false;
                placeOrderBtn.innerHTML = '<i class="fas fa-shopping-bag"></i> Place Order';
            }
            
            // Hide simulate button
            simulateBtn.style.display = 'none';
        }, 2500);
    }

    generateRandomTransactionId() {
        // Generate a random 12-digit transaction ID
        let id = '';
        for (let i = 0; i < 12; i++) {
            id += Math.floor(Math.random() * 10);
        }
        // Ensure it's not all zeros
        if (id === '000000000000') {
            id = '406712345678';
        }
        return id;
    }

    validatePaymentFields() {
        const method = this.selectedPaymentMethod;

        if (method === 'card') {
            const cardName = document.getElementById('cardName').value.trim();
            const cardNumber = document.getElementById('cardNumber').value.trim();
            const expiry = document.getElementById('expiry').value.trim();
            const cvv = document.getElementById('cvv').value.trim();

            if (!cardName || !cardNumber || !expiry || !cvv) {
                alert('Please fill all card details');
                return false;
            }

            if (cardNumber.replace(/\s/g, '').length < 13) {
                alert('Please enter a valid card number');
                return false;
            }
        } else if (method === 'upi') {
            // Check if UPI payment has been verified
            if (!this.upiVerified) {
                alert('⚠️ Payment Not Verified!\n\nPlease verify your UPI payment before placing the order.\n\nSteps:\n1. Enter your 12-digit UPI Transaction ID\n2. Click the "Verify" button\n3. Wait for verification confirmation\n\nOr use "Auto-Verify Payment" for demo purposes.');
                return false;
            }
        } else if (method === 'cod') {
            const codAgree = document.getElementById('codAgree').checked;
            if (!codAgree) {
                alert('Please agree to COD terms');
                return false;
            }
        }

        return true;
    }

    generateReceipt(orderData, orderId) {
        // Create a receipt HTML
        let receipt = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Order Receipt - #${orderId}</title>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { text-align: center; margin-bottom: 20px; }
                    .store-name { font-size: 24px; font-weight: bold; color: #333; }
                    .receipt { border: 1px solid #ddd; padding: 20px; border-radius: 5px; }
                    .order-info { margin-bottom: 20px; }
                    .order-items { width: 100%; border-collapse: collapse; margin: 15px 0; }
                    .order-items th { text-align: left; border-bottom: 2px solid #ddd; padding: 8px; }
                    .order-items td { padding: 8px; border-bottom: 1px solid #eee; }
                    .total { font-weight: bold; text-align: right; margin-top: 10px; }
                    .thank-you { text-align: center; margin-top: 20px; font-style: italic; color: #666; }
                </style>
            </head>
            <body>
                <div class="header">
                    <div class="store-name">Fashion Store</div>
                    <div>123 Fashion Street, Style City</div>
                    <div>Phone: (123) 456-7890</div>
                </div>
                
                <div class="receipt">
                    <h2>Order Receipt #${orderId}</h2>
                    <div class="order-info">
                        <div><strong>Order Date:</strong> ${new Date().toLocaleString()}</div>
                        <div><strong>Customer:</strong> ${orderData.billing.firstName} ${orderData.billing.lastName}</div>
                        <div><strong>Email:</strong> ${orderData.billing.email}</div>
                        <div><strong>Phone:</strong> ${orderData.billing.phone}</div>
                    </div>
                    
                    <h3>Order Items</h3>
                    <table class="order-items">
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th>Qty</th>
                                <th>Price</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>`;

        // Add order items
        orderData.items.forEach(item => {
            receipt += `
                            <tr>
                                <td>${item.name}</td>
                                <td>${item.quantity}</td>
                                <td>₹${item.price.toFixed(2)}</td>
                                <td>₹${(item.price * item.quantity).toFixed(2)}</td>
                            </tr>`;
        });

        // Add order summary
        receipt += `
                        </tbody>
                    </table>
                    
                    <div class="total">
                        <div>Subtotal: ₹${orderData.subtotal.toFixed(2)}</div>`;
        
        if (orderData.discount > 0) {
            receipt += `
                        <div>Discount: -₹${orderData.discount.toFixed(2)}</div>`;
        }
        
        receipt += `
                        <div>Total: ₹${orderData.total.toFixed(2)}</div>
                        <div>Payment Method: ${orderData.payment.method.toUpperCase()}</div>`;
                        
        if (orderData.payment.transactionId) {
            receipt += `
                        <div>Transaction ID: ${orderData.payment.transactionId}</div>`;
        }
        
        receipt += `
                    </div>
                    
                    <div class="thank-you">
                        <p>Thank you for shopping with us!</p>
                        <p>For any queries, please contact support@fashionstore.com</p>
                    </div>
                </div>
            </body>
            </html>`;

        // Create a Blob with the receipt content
        const blob = new Blob([receipt], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        
        // Create a temporary anchor element to trigger download
        const a = document.createElement('a');
        a.href = url;
        a.download = `receipt-${orderId}.html`;
        document.body.appendChild(a);
        a.click();
        
        // Clean up
        setTimeout(() => {
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        }, 0);
    }

    handlePlaceOrder() {
        const form = document.getElementById('checkoutForm');
        const placeOrderBtn = document.getElementById('placeOrderBtn');
        
        // Disable button immediately to prevent double-clicks
        placeOrderBtn.disabled = true;
        
        if (!form.checkValidity()) {
            form.reportValidity();
            placeOrderBtn.disabled = false;
            return;
        }

        // Validate payment fields
        if (!this.validatePaymentFields()) {
            placeOrderBtn.disabled = false;
            return;
        }
        
        // Additional payment verification for UPI
        if (this.selectedPaymentMethod === 'upi' && !this.upiVerified) {
            alert('⚠️ Payment Verification Required!\n\nPlease complete the UPI payment verification before placing your order.');
            placeOrderBtn.disabled = false;
            return;
        }

        // Get payment info based on method
        let paymentInfo = {
            method: this.selectedPaymentMethod
        };

        if (this.selectedPaymentMethod === 'card') {
            paymentInfo.cardLast4 = document.getElementById('cardNumber').value.slice(-4);
        } else if (this.selectedPaymentMethod === 'upi') {
            paymentInfo.transactionId = this.upiTransactionId;
            paymentInfo.upiId = '9313986192@fam';
            paymentInfo.verified = true;
            paymentInfo.verificationTime = new Date().toISOString();
        } else if (this.selectedPaymentMethod === 'cod') {
            paymentInfo.status = 'pending';
        }

        const orderData = {
            billing: {
                firstName: document.getElementById('firstName').value,
                lastName: document.getElementById('lastName').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value,
                address: document.getElementById('address').value,
                city: document.getElementById('city').value,
                zipCode: document.getElementById('zipCode').value,
                state: document.getElementById('state').value,
                country: document.getElementById('country').value
            },
            payment: paymentInfo,
            items: this.cartItems,
            discount: this.appliedDiscount,
            subtotal: this.calculateSubtotal(),
            total: this.calculateTotal(),
            orderDate: new Date().toISOString()
        };

        // Show loading
        const originalText = placeOrderBtn.innerHTML;
        placeOrderBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';

        // Generate order ID
        const orderId = 'ORD-' + Date.now();
        
        // Save order to localStorage for order history
        this.saveOrder(orderData, orderId);
        
        // Simulate order processing
        setTimeout(() => {
            // Clear cart only if payment was verified
            if ((this.selectedPaymentMethod === 'upi' && this.upiVerified) || 
                this.selectedPaymentMethod === 'card' || 
                this.selectedPaymentMethod === 'cod') {
                DataManager.removeFromLocalStorage('cart');
            }
            
            // Show success message based on payment method
            let successMessage = `✅ Order Placed Successfully!\n\nOrder #${orderId}\n\nThank you for your purchase!`;
            
            if (this.selectedPaymentMethod === 'cod') {
                successMessage += '\n\nPayment Method: Cash on Delivery\nPlease keep the exact amount ready for delivery.';
            } else if (this.selectedPaymentMethod === 'upi') {
                if (!this.upiVerified) {
                    // This should theoretically never happen due to earlier checks, but just in case
                    alert('⚠️ Payment verification error!\n\nPlease try again or contact support.');
                    placeOrderBtn.disabled = false;
                    placeOrderBtn.innerHTML = originalText;
                    return;
                }
                successMessage += '\n\nPayment Method: UPI\n✅ Payment Verified!\nTransaction ID: ' + this.upiTransactionId + '\n\nYour order is confirmed and will be processed shortly.';
            } else {
                successMessage += '\n\nPayment Method: Card\nPayment processed successfully!';
            }
            
            alert(successMessage);
            
            // Generate and download receipt
            this.generateReceipt(orderData, orderId);
            
            // Redirect to home page after a short delay
            setTimeout(() => {
                window.location.href = 'index (Main).html';
            }, 1000);
        }, 2000);
    }

    // Save order to localStorage for order history
    saveOrder(orderData, orderId) {
        const orders = DataManager.getFromLocalStorage('orders') || [];
        const order = {
            id: orderId,
            ...orderData,
            status: this.selectedPaymentMethod === 'cod' ? 'pending' : 'confirmed',
            createdAt: new Date().toISOString()
        };
        orders.unshift(order); // Add to beginning
        DataManager.saveToLocalStorage('orders', orders);
    }
}

// Initialize checkout
let checkoutManager;

function initializeCheckout() {
    checkoutManager = new CheckoutManager();
}

// Wait for DOM to load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeCheckout);
} else {
    initializeCheckout();
}
