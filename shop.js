/* shop.js: the "developer" part of the shop. It holds the products, the cart and what each page shows.
   You do NOT need to change this file, except at the places marked "TRACKING".
   At each TRACKING spot you will later write a dataLayer.push(...) yourself. */

// 1) The product catalogue. In a real shop this would come from a database.
const PRODUCTS = [
  { id: "PH-001", name: "Nova X1",            brand: "Nova",        category: "Smartphones", price: 699.00, icon: "📱" },
  { id: "PH-002", name: "Nova X1 Mini",       brand: "Nova",        category: "Smartphones", price: 499.00, icon: "📱" },
  { id: "PH-003", name: "Orion S",            brand: "Orion",       category: "Smartphones", price: 349.00, icon: "📱" },
  { id: "TA-001", name: "Tarif Unlimited 5G", brand: "Demo Mobile", category: "Tarife",      price: 25.00,  icon: "📶" }
];
const CURRENCY = "EUR";

// 2) Small helpers
function findProduct(id) { return PRODUCTS.find(p => p.id === id); }
function euro(n) { return n.toFixed(2).replace(".", ",") + " €"; }

// 3) The cart is saved in the browser (localStorage), so it survives switching pages.
function getCart() {
  try { return JSON.parse(localStorage.getItem("demo_cart")) || []; } catch (e) { return []; }
}
function saveCart(cart) {
  localStorage.setItem("demo_cart", JSON.stringify(cart));
  updateCartCount();
}
function cartItems() {            // cart with full product data: [{product, quantity}]
  return getCart().map(line => ({ product: findProduct(line.id), quantity: line.quantity })).filter(l => l.product);
}
function cartTotal() { return cartItems().reduce((sum, l) => sum + l.product.price * l.quantity, 0); }
function updateCartCount() {
  const el = document.getElementById("cart-count");
  if (el) el.textContent = getCart().reduce((n, l) => n + l.quantity, 0);
}

function addToCart(id) {
  const product = findProduct(id);
  const cart = getCart();
  const line = cart.find(l => l.id === id);
  if (line) line.quantity += 1; else cart.push({ id: id, quantity: 1 });
  saveCart(cart);

  // ===== TRACKING (day 2): "add_to_cart" =====
  // Available here: product (id, name, brand, category, price), quantity = 1, CURRENCY

  dataLayer.push({ ecommerce: null});
  dataLayer.push({
    event: "add_to_cart",
    ecommerce: {
      currency: CURRENCY,
      value: product.price,
      items: [{
        item_id: product.id,
        item_name: product.name,
        item_brand: product.brand,
        item_category: product.category,
        price: product.price,
        quantity: 1
      }]
    }
  });
  alert(product.name + " wurde in den Warenkorb gelegt.");
}

function removeFromCart(id) {
  const product = findProduct(id);
  const cart = getCart();
  const line = cart.find(l => l.id === id);
  saveCart(cart.filter(l => l.id !== id));

  // ===== TRACKING (day 2, optional): "remove_from_cart" =====
  // Available here: product, line.quantity, CURRENCY

  renderCart();
}

// 4) What each page shows. Every HTML page has <body data-page="...">, which decides which function runs.
function renderList() {
  const grid = document.getElementById("product-grid");
  grid.innerHTML = PRODUCTS.map(p => `
    <div class="card">
      <div class="img">${p.icon}</div>
      <h2>${p.name}</h2>
      <div class="muted">${p.brand} · ${p.category}</div>
      <div class="price">${euro(p.price)}${p.category === "Tarife" ? " / Monat" : ""}</div>
      <a class="btn" href="product.html?id=${p.id}" data-product-id="${p.id}">Details ansehen</a>
    </div>`).join("");

  // ===== TRACKING (day 2): "view_item_list" =====
  // Available here: PRODUCTS (all products shown in the list), CURRENCY

  dataLayer.push({ ecommerce: null });
  dataLayer.push({
    event: "view_item_list",
    ecommerce: {
      item_list_id: "all_products",
      item_list_name: "Alle Produkte",
      items: PRODUCTS.map((p, i) => ({
        item_id: p.id,
        item_name: p.name,
        item_brand: p.brand,
        item_category: p.category,
        price: p.price,
        index: i
      }))
    }
  });


}

function renderProduct() {
  const id = new URLSearchParams(location.search).get("id");   // reads ?id=PH-001 from the address bar
  const product = findProduct(id) || PRODUCTS[0];
  document.title = product.name + " | Demo Mobile";
  document.getElementById("product").innerHTML = `
    <div class="img">${product.icon}</div>
    <div>
      <h1>${product.name}</h1>
      <div class="muted">${product.brand} · ${product.category}</div>
      <div class="price">${euro(product.price)}${product.category === "Tarife" ? " / Monat" : ""}</div>
      <p>Ein Demo-Produkt für Tracking-Übungen.</p>
      <button class="btn" id="add-to-cart" data-product-id="${product.id}">In den Warenkorb</button>
    </div>`;
  document.getElementById("add-to-cart").addEventListener("click", () => addToCart(product.id));

  // ===== TRACKING (day 2): "view_item" =====
  // Available here: product, CURRENCY

  dataLayer.push({ ecommerce: null });
  dataLayer.push({
    event: "view_item",
    ecommerce: {
      currency: CURRENCY,
      value: product.price,
      items: [{
        item_id: product.id,
        item_name: product.name,
        item_brand: product.brand,
        item_category: product.category,
        price: product.price,
        quantity: 1
      }]
    }
  });
}

function renderCart() {
  const items = cartItems();
  const box = document.getElementById("cart");
  if (items.length === 0) {
    box.innerHTML = `<p>Dein Warenkorb ist leer.</p><a class="btn" href="index.html">Zum Shop</a>`;
    return;
  }
  box.innerHTML = `
    <table>
      <tr><th>Produkt</th><th>Menge</th><th>Preis</th><th></th></tr>
      ${items.map(l => `
        <tr>
          <td>${l.product.name}</td>
          <td>${l.quantity}</td>
          <td>${euro(l.product.price * l.quantity)}</td>
          <td><button class="btn secondary" data-remove="${l.product.id}">Entfernen</button></td>
        </tr>`).join("")}
    </table>
    <div class="total">Summe: ${euro(cartTotal())}</div>
    <a class="btn" id="go-to-checkout" href="checkout.html">Zur Kasse</a>`;
  box.querySelectorAll("[data-remove]").forEach(b => b.addEventListener("click", () => removeFromCart(b.dataset.remove)));

  // ===== TRACKING (day 2, optional): "view_cart" =====
  // Available here: items (each with product and quantity), cartTotal(), CURRENCY
}

function renderCheckout() {
  const items = cartItems();
  if (items.length === 0) { location.href = "cart.html"; return; }
  document.getElementById("checkout-total").textContent = euro(cartTotal());

  // ===== TRACKING (day 2): "begin_checkout" =====
  // Available here: items, cartTotal(), CURRENCY

  dataLayer.push({ ecommerce: null });
  dataLayer.push({
    event: "begin_checkout",
    ecommerce: {
      currency: CURRENCY,
      value: cartTotal(),
      items: items.map(l => ({
        item_id: l.product.id,
        item_name: l.product.name,
        item_brand: l.product.brand,
        item_category: l.product.category,
        price: l.product.price,
        quantity: l.quantity
      }))
    }
  });


  document.getElementById("checkout-form").addEventListener("submit", (event) => {
    event.preventDefault();               // the form is not sent anywhere, it is only a demo
    const payment = document.querySelector("input[name=payment]:checked").value;
    const order = {
      transaction_id: "T-" + Date.now(),   // unique order number
      value: cartTotal(),
      currency: CURRENCY,
      payment_type: payment,
      items: items.map(l => ({ id: l.product.id, name: l.product.name, brand: l.product.brand,
                               category: l.product.category, price: l.product.price, quantity: l.quantity }))
    };
    localStorage.setItem("demo_last_order", JSON.stringify(order));
    localStorage.removeItem("demo_cart");
    location.href = "thankyou.html";
  });
}

function renderThankYou() {
  let order = null;
  try { order = JSON.parse(localStorage.getItem("demo_last_order")); } catch (e) {}
  const box = document.getElementById("thankyou");
  if (!order) { box.innerHTML = `<p>Keine Bestellung gefunden.</p>`; return; }
  box.innerHTML = `
    <p>Bestellnummer: <strong>${order.transaction_id}</strong></p>
    <p>Summe: <strong>${euro(order.value)}</strong> (${order.payment_type})</p>
    <a class="btn" href="index.html">Weiter einkaufen</a>`;

  // ===== TRACKING (day 2): "purchase" =====
  // Available here: order (transaction_id, value, currency, payment_type, items)
  // Think about it: what happens if someone reloads this page? (Hint: double purchases.)

  dataLayer.push({ ecommerce: null });
  dataLayer.push({
    event: "purchase",
    ecommerce: {
      transaction_id: order.transaction_id,
      value: order.value,
      currency: order.currency,
      items: order.items.map(i => ({
        item_id: i.id,
        item_name: i.name,
        item_brand: i.brand,
        item_category: i.category,
        price: i.price,
        quantity: i.quantity
      }))
    }
  });

  localStorage.removeItem("demo_last_order");   // so a reload does not show the same order again
}

// 5) Start: run the right function for the current page.
document.addEventListener("DOMContentLoaded", () => {
  updateCartCount();
  const page = document.body.dataset.page;
  if (page === "list") renderList();
  if (page === "product") renderProduct();
  if (page === "cart") renderCart();
  if (page === "checkout") renderCheckout();
  if (page === "thankyou") renderThankYou();
});
