document.addEventListener('DOMContentLoaded', () => {

    // ----------------------------------------------------
    // 1. MÓDULO DE CARGA DE IMÁGENES DINÁMICAS (CORREGIDO)
    // ----------------------------------------------------
    function loadDynamicImages() {
        // --- Hero Section Image Loading ---
        const heroSection = document.getElementById('hero');
        const heroImageUrl = heroSection.dataset.imageUrl;

        if (heroImageUrl) {
            // CORRECCIÓN: Definimos el degradado y lo apilamos (primero) con la URL de la imagen.
            const gradient = 'linear-gradient(to bottom, rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.4))';
            
            // Esto asegura que el degradado oscurecedor esté SIEMPRE encima de la imagen
            heroSection.style.backgroundImage = `${gradient}, url('${heroImageUrl}')`;
        }

        // --- Product Images Loading ---
        document.querySelectorAll('.product-img').forEach(img => {
            const imageUrl = img.dataset.imageUrl;
            if (imageUrl) {
                img.src = imageUrl;
            }
        });
    }

    loadDynamicImages();


    // ----------------------------------------------------
    // 2. MÓDULO DE CARRO DE COMPRAS (CartModule)
    // ----------------------------------------------------
    const CartModule = (function() {
        let cart = [];
        const TAX_RATE = 0.10;
        const cartModal = document.getElementById('cart-modal');
        const cartList = document.getElementById('cart-items-list');
        const cartCountDisplay = document.getElementById('cart-count');
        const cartSubtotalDisplay = document.getElementById('cart-subtotal');
        const cartTaxDisplay = document.getElementById('cart-tax');
        const cartTotalDisplay = document.getElementById('cart-total');
        const btnCartOpen = document.querySelector('.btn-cart');
        const btnModalClose = document.querySelector('.btn-close-modal');
        const btnCheckout = document.querySelector('.btn-checkout');

        // Productos disponibles (para la Vista Rápida)
        const PRODUCT_DATA = {
            fresa: {
                name: "Fresa Glacial",
                desc: "Elaborado con fresas orgánicas de la mejor cosecha y un toque de lima. Textura súper fina.",
                ingredients: "Fresas, Hielo, Azúcar de caña, Lima.",
                price: 4.99,
                image: document.querySelector('.product-card[data-sabor="fresa"] .product-img').dataset.imageUrl
            },
            mango: {
                name: "Mango Chileno",
                desc: "Un sabor potente de mango maduro, realzado con un sirope de chile suave. ¡Fresco y picante!",
                ingredients: "Mango, Hielo, Sirope de agave, Chile en polvo, Limón.",
                price: 5.50,
                image: document.querySelector('.product-card[data-sabor="mango"] .product-img').dataset.imageUrl
            },
            cafe: {
                name: "Café Nitro",
                desc: "Café de altura infusionado en frío, batido con nitrógeno para un cuerpo cremoso y una textura helada.",
                ingredients: "Café Premium, Hielo, Leche condensada (opcional), Sirope de caramelo.",
                price: 5.25,
                image: document.querySelector('.product-card[data-sabor="cafe"] .product-img').dataset.imageUrl
            }
        };

        function updateCartDisplay() {
            cartList.innerHTML = '';
            let subtotal = 0;

            if (cart.length === 0) {
                cartList.innerHTML = '<p class="empty-cart-msg">Tu carrito está vacío. ¡Añade tu primer granizado!</p>';
            } else {
                cart.forEach(item => {
                    const itemTotal = item.price * item.quantity;
                    subtotal += itemTotal;

                    const li = document.createElement('div');
                    li.classList.add('cart-item');
                    li.innerHTML = `
                        <span class="item-name">${item.name}</span>
                        <div class="item-quantity-control">
                            <button data-id="${item.id}" data-action="decrease" class="btn btn-sm">-</button>
                            <span class="item-quantity">${item.quantity}</span>
                            <button data-id="${item.id}" data-action="increase" class="btn btn-sm">+</button>
                            <span class="item-subtotal">$${itemTotal.toFixed(2)}</span>
                            <button data-id="${item.id}" data-action="remove" class="btn btn-sm-remove">X</button>
                        </div>
                    `;
                    cartList.appendChild(li);
                });
            }

            const tax = subtotal * TAX_RATE;
            const total = subtotal + tax;

            cartCountDisplay.textContent = cart.reduce((acc, item) => acc + item.quantity, 0);
            cartSubtotalDisplay.textContent = `$${subtotal.toFixed(2)}`;
            cartTaxDisplay.textContent = `$${tax.toFixed(2)}`;
            cartTotalDisplay.textContent = `$${total.toFixed(2)}`;

            // Re-agregar listeners
            cartList.querySelectorAll('.btn-sm, .btn-sm-remove').forEach(btn => {
                btn.addEventListener('click', handleQuantityControl);
            });
        }

        function handleQuantityControl(e) {
            const btn = e.currentTarget;
            const itemId = parseInt(btn.dataset.id);
            const action = btn.dataset.action;
            const itemIndex = cart.findIndex(i => i.id === itemId);

            if (itemIndex > -1) {
                if (action === 'increase') {
                    cart[itemIndex].quantity += 1;
                } else if (action === 'decrease' && cart[itemIndex].quantity > 1) {
                    cart[itemIndex].quantity -= 1;
                } else if (action === 'remove' || (action === 'decrease' && cart[itemIndex].quantity === 1)) {
                    cart.splice(itemIndex, 1);
                }
                updateCartDisplay();
            }
        }

        function addItem(sabor, quantity = 1) {
            const productInfo = PRODUCT_DATA[sabor];
            if (!productInfo) return;

            const existingItem = cart.find(item => item.sabor === sabor);
            if (existingItem) {
                existingItem.quantity += quantity;
            } else {
                cart.push({
                    id: Date.now(),
                    name: productInfo.name,
                    price: productInfo.price,
                    sabor: sabor,
                    quantity: quantity
                });
            }

            updateCartDisplay();
            openModal(cartModal);
        }

        function openModal(modalElement) {
            modalElement.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }

        function closeModal(modalElement) {
            modalElement.style.display = 'none';
            document.body.style.overflow = '';
        }

        // Event Listeners para abrir/cerrar modal de Carrito
        btnCartOpen.addEventListener('click', () => openModal(cartModal));
        btnModalClose.addEventListener('click', () => closeModal(cartModal));

        // Listener de Checkout
        btnCheckout.addEventListener('click', () => {
            if (cart.length > 0) {
                alert(`¡Pedido Procesado!\nTotal: ${cartTotalDisplay.textContent}. Esto es una simulación.`);
                cart = [];
                updateCartDisplay();
                closeModal(cartModal);
            } else {
                alert('Carrito vacío. ¡Añade productos!');
            }
        });

        return {
            addItem: addItem,
            PRODUCT_DATA: PRODUCT_DATA,
            openModal: (modal) => openModal(modal),
            closeModal: (modal) => closeModal(modal),
        };
    })();


    // ----------------------------------------------------
    // 3. MÓDULO DE VISTA RÁPIDA (QuickViewModule)
    // ----------------------------------------------------
    const QuickViewModule = (function() {
        const modal = document.getElementById('quick-view-modal');
        const btnClose = document.querySelector('.btn-close-modal-qv');
        const qvTitle = document.getElementById('qv-title');
        const qvDesc = document.getElementById('qv-description');
        const qvIngredients = document.getElementById('qv-ingredients-list');
        const qvPrice = document.getElementById('qv-price');
        const qvImg = document.getElementById('qv-img');
        const qvAddBtn = document.getElementById('qv-add-to-cart');
        let currentSabor = null; 

        // Rellena y muestra el modal con datos
        function show(sabor) {
            const data = CartModule.PRODUCT_DATA[sabor];
            if (!data) return;

            currentSabor = sabor;
            qvTitle.textContent = data.name;
            qvDesc.textContent = data.desc;
            qvIngredients.textContent = data.ingredients;
            qvPrice.textContent = `$${data.price.toFixed(2)}`;
            qvImg.src = data.image; 
            
            CartModule.openModal(modal);
        }

        // Cierra el modal
        function hide() {
            CartModule.closeModal(modal);
            currentSabor = null;
        }

        // Event listeners para abrir el Quick View
        document.querySelectorAll('.btn-quick-view').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const sabor = e.currentTarget.dataset.productId;
                show(sabor);
            });
        });

        // Event listeners para cerrar el Quick View
        btnClose.addEventListener('click', hide);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                hide();
            }
        });

        // Listener para añadir al carrito desde el Quick View
        qvAddBtn.addEventListener('click', () => {
            if (currentSabor) {
                CartModule.addItem(currentSabor);
                hide();
            }
        });

        return { show };
    })();


    // ----------------------------------------------------
    // 4. Lógica de Menú Móvil y Otros Eventos
    // ----------------------------------------------------
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.getElementById('main-menu');

    menuToggle.addEventListener('click', () => {
        const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true' || false;
        menuToggle.setAttribute('aria-expanded', !isExpanded);
        navLinks.classList.toggle('active');
    });

    navLinks.querySelectorAll('.nav-link-item, .btn-cart').forEach(link => {
        link.addEventListener('click', () => {
            if (navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
                menuToggle.setAttribute('aria-expanded', 'false');
            }
        });
    });

    // ----------------------------------------------------
    // 5. Validación y Envío de Formulario
    // ----------------------------------------------------
    const contactForm = document.getElementById('contact-form');
    const formStatus = document.getElementById('form-status');

    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(String(email).toLowerCase());
    }

    function showFeedback(inputElement, isValid, message = '') {
        const feedbackElement = document.getElementById(inputElement.id + '-feedback');
        inputElement.style.borderColor = isValid ? 'green' : 'red';
        feedbackElement.textContent = message;
    }

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const nameInput = document.getElementById('name');
        const emailInput = document.getElementById('email');

        let isValid = true;

        if (nameInput.value.trim().length < 3) {
            showFeedback(nameInput, false, 'Nombre debe tener al menos 3 caracteres.');
            isValid = false;
        } else {
            showFeedback(nameInput, true);
        }

        if (!validateEmail(emailInput.value)) {
            showFeedback(emailInput, false, 'Ingresa un email válido.');
            isValid = false;
        } else {
            showFeedback(emailInput, true);
        }

        if (isValid) {
            formStatus.textContent = '✅ Mensaje enviado con éxito. ¡Pronto te contactaremos!';
            formStatus.style.backgroundColor = '#e6f7ff';
            formStatus.style.color = '#0077B6';
            formStatus.style.display = 'block';

            setTimeout(() => {
                contactForm.reset();
                formStatus.style.display = 'none';
                nameInput.style.borderColor = '#ccc';
                emailInput.style.borderColor = '#ccc';
            }, 3000);
        } else {
            formStatus.textContent = '❌ Por favor, corrige los campos marcados en rojo.';
            formStatus.style.backgroundColor = '#ffcccc';
            formStatus.style.color = '#FF4757';
            formStatus.style.display = 'block';
        }
    });

    // Cargar la vista de carrito inicial
    CartModule.updateCartDisplay; 
});