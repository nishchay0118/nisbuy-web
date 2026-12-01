const products = [
    {
        id: 1,
        name: "Laptop",
        price: 55000,
        stock: 10,
        image: "💻",
        description: "High performance laptop"
    },
    {
        id: 2,
        name: "Mobile",
        price: 25000,
        stock: 20,
        image: "📱",
        description: "Latest smartphone"
    },
    {
        id: 3,
        name: "Headphones",
        price: 2000,
        stock: 50,
        image: "🎧",
        description: "Premium audio headphones"
    }
];

let cart = [];
let authMode = "login";

function renderProducts(list = products) {
    const grid = document.getElementById("productGrid");

    grid.innerHTML = list.map(product => `
        <div class="product-card">
            <div class="product-image">${product.image}</div>
            <h3>${product.name}</h3>
            <p>${product.description}</p>
            <div class="price">₹${product.price.toLocaleString("en-IN")}</div>
            <button class="add-btn" onclick="addToCart(${product.id})">
                Add to Cart
            </button>
        </div>
    `).join("");
}

function addToCart(id) {
    const product = products.find(p => p.id === id);
    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    renderCart();
}

function renderCart() {
    const cartItems = document.getElementById("cartItems");
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    document.getElementById("cartCount").textContent = count;
    document.getElementById("cartTotal").textContent = total.toLocaleString("en-IN");

    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div>
                <strong>${item.name}</strong>
                <p>₹${item.price.toLocaleString("en-IN")} × ${item.quantity}</p>
            </div>
            <div>
                <button onclick="changeQuantity(${item.id}, -1)">−</button>
                ${item.quantity}
                <button onclick="changeQuantity(${item.id}, 1)">+</button>
            </div>
        </div>
    `).join("");
}

function changeQuantity(id, change) {
    const item = cart.find(p => p.id === id);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        cart = cart.filter(p => p.id !== id);
    }

    renderCart();
}

function toggleCart() {
    document.getElementById("cartPanel").classList.toggle("open");
    document.getElementById("overlay").classList.toggle("show");
}

function closeAll() {
    document.getElementById("cartPanel").classList.remove("open");
    document.getElementById("loginModal").classList.remove("show");
    document.getElementById("overlay").classList.remove("show");
}

function scrollToProducts() {
    document.getElementById("products").scrollIntoView({
        behavior: "smooth"
    });
}

function searchProducts() {
    const query = document.getElementById("searchInput").value.toLowerCase();

    const filtered = products.filter(product =>
        product.name.toLowerCase().includes(query)
    );

    renderProducts(filtered);
}

function openLogin() {
    document.getElementById("loginModal").classList.add("show");
    document.getElementById("overlay").classList.add("show");
    showLogin();
}

function showLogin() {
    authMode = "login";

    document.getElementById("nameInput").classList.add("hidden");
    document.getElementById("authSubmit").textContent = "Login";

    document.querySelectorAll(".login-tabs button")[0].classList.add("active");
    document.querySelectorAll(".login-tabs button")[1].classList.remove("active");
}

function showRegister() {
    authMode = "register";

    document.getElementById("nameInput").classList.remove("hidden");
    document.getElementById("nameInput").required = true;
    document.getElementById("authSubmit").textContent = "Register";

    document.querySelectorAll(".login-tabs button")[1].classList.add("active");
    document.querySelectorAll(".login-tabs button")[0].classList.remove("active");
}

document.getElementById("authForm").addEventListener("submit", function(e) {
    e.preventDefault();

    alert(`${authMode === "login" ? "Login" : "Registration"} UI is ready. Backend integration will be added next.`);
});

function checkout() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    alert("Cart is ready! Order service integration will be added next.");
}

renderProducts();
renderCart();
