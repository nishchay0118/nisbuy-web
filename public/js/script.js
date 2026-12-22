let products = [];
let cart = [];
let authMode = "login";
let currentUser = null;
let authToken = localStorage.getItem("nisbuyToken");

const productImages = {
    Laptop: "💻",
    Mobile: "📱",
    Headphones: "🎧"
};

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || `Request failed: ${response.status}`);
    }

    return data;
}

async function loadProducts() {
    try {
        products = await apiRequest("/api/products");
        renderProducts();
    } catch (error) {
        console.error(error);
        document.getElementById("productGrid").innerHTML =
            `<p>Unable to load products. Please refresh the page.</p>`;
    }
}

function renderProducts(list = products) {
    const grid = document.getElementById("productGrid");

    grid.innerHTML = list.map(product => `
        <div class="product-card">
            <div class="product-image">
                ${productImages[product.name] || "🛍️"}
            </div>
            <h3>${product.name}</h3>
            <p>${product.description || "Quality product from Nisbuy"}</p>
            <div class="price">₹${Number(product.price).toLocaleString("en-IN")}</div>
            <p>Stock: ${product.stock}</p>
            <button class="add-btn"
                onclick="addToCart(${product.id})"
                ${product.stock <= 0 ? "disabled" : ""}>
                ${product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
            </button>
        </div>
    `).join("");
}

function addToCart(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    const existing = cart.find(item => item.id === id);
    const currentQuantity = existing ? existing.quantity : 0;

    if (currentQuantity >= product.stock) {
        alert("Not enough stock available!");
        return;
    }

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
    document.getElementById("cartTotal").textContent =
        total.toLocaleString("en-IN");

    cartItems.innerHTML = cart.length
        ? cart.map(item => `
            <div class="cart-item">
                <div>
                    <strong>${item.name}</strong>
                    <p>₹${Number(item.price).toLocaleString("en-IN")} × ${item.quantity}</p>
                </div>
                <div>
                    <button onclick="changeQuantity(${item.id}, -1)">−</button>
                    ${item.quantity}
                    <button onclick="changeQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
        `).join("")
        : "<p>Your cart is empty.</p>";
}

function changeQuantity(id, change) {
    const item = cart.find(p => p.id === id);
    if (!item) return;

    const product = products.find(p => p.id === id);
    const newQuantity = item.quantity + change;

    if (newQuantity > (product?.stock || 0)) {
        alert("Not enough stock available!");
        return;
    }

    item.quantity = newQuantity;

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

    const nameInput = document.getElementById("nameInput");
    nameInput.classList.add("hidden");
    nameInput.required = false;

    document.getElementById("authSubmit").textContent = "Login";

    document.querySelectorAll(".login-tabs button")[0].classList.add("active");
    document.querySelectorAll(".login-tabs button")[1].classList.remove("active");
}

function showRegister() {
    authMode = "register";

    const nameInput = document.getElementById("nameInput");
    nameInput.classList.remove("hidden");
    nameInput.required = true;

    document.getElementById("authSubmit").textContent = "Register";

    document.querySelectorAll(".login-tabs button")[1].classList.add("active");
    document.querySelectorAll(".login-tabs button")[0].classList.remove("active");
}

document.getElementById("authForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    const name = document.getElementById("nameInput").value.trim();
    const email = document.getElementById("emailInput").value.trim();
    const password = document.getElementById("passwordInput").value;

    try {
        if (authMode === "register") {
            await apiRequest("/api/register", {
                method: "POST",
                body: JSON.stringify({ name, email, password })
            });

            alert("Registration successful! Please log in.");
            this.reset();
            showLogin();
            return;
        }

        const result = await apiRequest("/api/login", {
            method: "POST",
            body: JSON.stringify({ email, password })
        });

        authToken = result.token;
        localStorage.setItem("nisbuyToken", authToken);

        currentUser = await apiRequest("/api/profile", {
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        });

        closeAll();
        updateLoginButton();
        this.reset();

        alert(`Welcome, ${currentUser.name}!`);
    } catch (error) {
        alert(error.message);
    }
});

function updateLoginButton() {
    const loginButton = document.querySelector('button[onclick="openLogin()"]');

    if (loginButton && currentUser) {
        loginButton.textContent = currentUser.name;
    }
}

async function restoreLogin() {
    if (!authToken) return;

    try {
        currentUser = await apiRequest("/api/profile", {
            headers: {
                Authorization: `Bearer ${authToken}`
            }
        });

        updateLoginButton();
    } catch (error) {
        localStorage.removeItem("nisbuyToken");
        authToken = null;
        currentUser = null;
    }
}

async function checkout() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    if (!authToken || !currentUser) {
        alert("Please log in before placing your order.");
        openLogin();
        return;
    }

    try {
        const result = await apiRequest("/api/orders", {
            method: "POST",
            body: JSON.stringify({
                customerName: currentUser.name,
                items: cart.map(item => ({
                    productId: item.id,
                    quantity: item.quantity
                }))
            })
        });

        alert(
            `Order placed successfully!\nOrder ID: ${result.order.id}\nTotal: ₹${Number(result.order.totalAmount).toLocaleString("en-IN")}`
        );

        cart = [];
        renderCart();
        await loadProducts();
        closeAll();
    } catch (error) {
        alert(`Order failed: ${error.message}`);
        await loadProducts();
    }
}

async function initializeApp() {
    renderCart();
    await loadProducts();
    await restoreLogin();
}

initializeApp();
