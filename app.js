const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 8080;

const INVENTORY_URL = process.env.INVENTORY_URL || "http://nisbuy-inventory:3000";
const ORDER_URL = process.env.ORDER_URL || "http://nisbuy-order:4000";
const AUTH_URL = process.env.AUTH_URL || "http://nisbuy-auth:5000";

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

async function forwardResponse(res, response) {
    const body = await response.text();
    res.status(response.status);
    res.type(response.headers.get("content-type") || "application/json");
    res.send(body);
}

async function handleProxy(res, request) {
    try {
        const response = await fetch(request.url, {
            method: request.method || "GET",
            headers: request.headers || {},
            body: request.body === undefined
                ? undefined
                : JSON.stringify(request.body)
        });

        await forwardResponse(res, response);
    } catch (error) {
        console.error("Backend connection error:", error.message);
        res.status(502).json({
            message: "Unable to communicate with backend service"
        });
    }
}

// Inventory: get products
app.get("/api/products", (req, res) => {
    handleProxy(res, {
        url: `${INVENTORY_URL}/products`
    });
});

// Auth: register
app.post("/api/register", (req, res) => {
    handleProxy(res, {
        url: `${AUTH_URL}/register`,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: req.body
    });
});

// Auth: login
app.post("/api/login", (req, res) => {
    handleProxy(res, {
        url: `${AUTH_URL}/login`,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: req.body
    });
});

// Auth: protected profile
app.get("/api/profile", (req, res) => {
    handleProxy(res, {
        url: `${AUTH_URL}/profile`,
        headers: {
            Authorization: req.get("Authorization") || ""
        }
    });
});

// Order: create order
app.post("/api/orders", (req, res) => {
    handleProxy(res, {
        url: `${ORDER_URL}/orders`,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: req.body
    });
});

// Order: get orders
app.get("/api/orders", (req, res) => {
    handleProxy(res, {
        url: `${ORDER_URL}/orders`
    });
});

app.get("/health", (req, res) => {
    res.json({
        service: "nisbuy-web",
        status: "running"
    });
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Nisbuy Web running on port ${PORT}`);
    console.log(`Inventory: ${INVENTORY_URL}`);
    console.log(`Order: ${ORDER_URL}`);
    console.log(`Auth: ${AUTH_URL}`);
});
