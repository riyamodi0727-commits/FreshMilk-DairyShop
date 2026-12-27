const products = [
  { id: 1, name: "Buffalo Milk", category: "milk", price: 70, unit: "Liter", icon: "🥛" },
  { id: 2, name: "Cow Milk", category: "milk", price: 60, unit: "Liter", icon: "🥛" },
  { id: 3, name: "Fresh Curd (Dahi)", category: "dairy", price: 50, unit: "500g", icon: "🥣" },
  { id: 4, name: "Desi Ghee", category: "ghee", price: 350, unit: "500g", icon: "🧈" },
  { id: 5, name: "Malai Paneer", category: "dairy", price: 90, unit: "200g", icon: "🧀" },
  { id: 6, name: "Masala Buttermilk (Chas)", category: "dairy", price: 20, unit: "Bottle", icon: "🥤" }
];

const productList = document.getElementById("ProductList");
const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");
const cartItems = document.getElementById("CartItems");
const cartTotal = document.getElementById("CartTotal");
const cartBadge = document.getElementById("cartBadge");
const clearCartBtn = document.getElementById("clearCartBtn");
const orderForm = document.getElementById("OrderForm");
const formMessage = document.getElementById("formMessage");
const toast = document.getElementById("toast");
const template = document.getElementById("productTemplate");

let cart = JSON.parse(localStorage.getItem("freshMilkCart")) || [];
let activeCategory = "all";
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2000);
}

function displayProducts(list) {
  productList.innerHTML = "";

  if (list.length === 0) {
    productList.innerHTML = "<p>No products found.</p>";
    return;
  }

  list.forEach((product) => {
    const clone = template.content.cloneNode(true);
    clone.querySelector(".title").textContent = `${product.icon} ${product.name}`;
    clone.querySelector(".price").textContent = `₹${product.price} / ${product.unit}`;
    clone.querySelector(".add-btn").onclick = () => addToCart(product.id);
    productList.appendChild(clone);
  });
}

function filterProducts() {
  const searchText = searchInput.value.toLowerCase().trim();

  const filtered = products.filter((product) => {
    const matchesCategory = activeCategory === "all" || product.category === activeCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchText);
    return matchesCategory && matchesSearch;
  });

  displayProducts(filtered);
}

searchInput.addEventListener("input", filterProducts);

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.category.toLowerCase();
    filterProducts();
  });
});

function addToCart(id) {
  const product = products.find((p) => p.id === id);
  if (!product) return;

  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  updateCart();
  showToast(`${product.name} added to cart!`);
}

function changeQty(id, delta) {
  const item = cart.find((p) => p.id === id);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((p) => p.id !== id);
  }
  updateCart();
}

function removeFromCart(id) {
  cart = cart.filter((item) => item.id !== id);
  updateCart();
}

function updateCart() {
  localStorage.setItem("freshMilkCart", JSON.stringify(cart));

  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  cartBadge.textContent = totalCount;

  if (cart.length === 0) {
    cartItems.innerHTML = "<li>Your cart is empty.</li>";
    cartTotal.textContent = "0";
    return;
  }

  cartItems.innerHTML = cart
    .map(
      (item) => `
      <li>
        <span class="cart-item-info">${item.icon} ${item.name} — ₹${item.price * item.qty}</span>
        <div class="qty-controls">
          <button class="qty-btn" onclick="changeQty(${item.id}, -1)">-</button>
          <span>${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
        </div>
        <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
      </li>
      `
    )
    .join("");

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  cartTotal.textContent = total;
}

clearCartBtn.addEventListener("click", () => {
  cart = [];
  updateCart();
  showToast("Cart cleared.");
});

orderForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("customerName").value.trim();
  const email = document.getElementById("customerEmail").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const address = document.getElementById("customerAddress").value.trim();

  if (cart.length === 0) {
    formMessage.style.color = "#dc2626";
    formMessage.textContent = "Please add at least 1 product to your cart.";
    return;
  }

  if (name === "") {
    formMessage.style.color = "#dc2626";
    formMessage.textContent = "Please enter your full name.";
    return;
  }

  if (!email.includes("@") || !email.includes(".")) {
    formMessage.style.color = "#dc2626";
    formMessage.textContent = "Please enter a valid email address.";
    return;
  }

  if (!/^\d{10}$/.test(phone)) {
    formMessage.style.color = "#dc2626";
    formMessage.textContent = "Please enter a valid 10-digit mobile number.";
    return;
  }

  if (address === "") {
    formMessage.style.color = "#dc2626";
    formMessage.textContent = "Please enter your delivery address.";
    return;
  }

  formMessage.style.color = "#16a34a";
  formMessage.textContent = `Thank you, ${name}! Your order inquiry has been received.`;

  orderForm.reset();
  cart = [];
  updateCart();
  showToast("Order sent successfully!");
});

displayProducts(products);
updateCart();