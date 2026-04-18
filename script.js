const SHOP = {
  email: "oow12328@gmail.com",
  products: [
    {
      id: "pink",
      name: "粉玫柔語單朵禮盒",
      shortDescription: "柔粉色花朵搭配透明盒與緞帶，適合送給想溫柔表達心意的人。",
      story: "像一句慢慢說出口的鼓勵，適合生日、道謝與想靠近對方的時刻。",
      mood: "溫柔、鼓勵、輕告白",
      package: "透明盒裝 / 粉色外盒",
      image: "images/pink-rose.jpg",
      alt: "粉色單朵玫瑰禮盒",
      price: 100
    },
    {
      id: "red",
      name: "紅玫心意單朵禮盒",
      shortDescription: "深紅玫瑰搭配黑色包裝，氛圍更明確，很適合送給重要的人。",
      story: "像一句不再繞彎的喜歡，適合告白、紀念日與想讓對方立刻感受到心意的瞬間。",
      mood: "心動、告白、紀念",
      package: "透明盒裝 / 黑色外盒",
      image: "images/red-rose.jpg",
      alt: "紅色單朵玫瑰禮盒",
      price: 100
    }
  ]
};

const CART_KEY = "preserved-rose-cart";

function loadCart() {
  try {
    const cart = JSON.parse(window.localStorage.getItem(CART_KEY));
    return cart && typeof cart === "object" ? cart : {};
  } catch (error) {
    return {};
  }
}

function saveCart(cart) {
  window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function getProduct(productId) {
  return SHOP.products.find((product) => product.id === productId);
}

function getCartItems(cart = loadCart()) {
  return SHOP.products
    .map((product) => ({
      ...product,
      quantity: Number(cart[product.id] || 0)
    }))
    .filter((product) => product.quantity > 0);
}

function getCartCount(cart = loadCart()) {
  return getCartItems(cart).reduce((sum, item) => sum + item.quantity, 0);
}

function getCartTotal(cart = loadCart()) {
  return getCartItems(cart).reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function buildSingleProductMailto(product) {
  const subject = `想詢問 ${product.name}`;
  const body = [
    "您好，我想詢問這個商品：",
    `- ${product.name}（NT$${product.price}）`,
    "",
    "我的名字：",
    "聯絡方式：",
    "備註："
  ].join("\n");

  return `mailto:${SHOP.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function buildCartMailto(cart = loadCart()) {
  const items = getCartItems(cart);
  const subject = items.length > 0 ? "想購買 Preserved Rose Shop 商品" : "想詢問 Preserved Rose Shop 商品";
  const listText = items.length > 0
    ? items.map((item) => `- ${item.name} x${item.quantity}（NT$${item.price * item.quantity}）`).join("\n")
    : "- 我想先詢問商品資訊";
  const total = items.length > 0 ? `\n總金額：NT$${getCartTotal(cart)}` : "";

  const body = [
    "您好，我想詢問以下商品：",
    listText,
    total,
    "",
    "我的名字：",
    "聯絡方式：",
    "備註："
  ].join("\n");

  return `mailto:${SHOP.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function setCartQuantity(productId, quantity) {
  const cart = loadCart();
  const safeQuantity = Math.max(0, quantity);

  if (safeQuantity === 0) {
    delete cart[productId];
  } else {
    cart[productId] = safeQuantity;
  }

  saveCart(cart);
  refreshCartUI();
}

function changeCartQuantity(productId, delta) {
  const cart = loadCart();
  const currentQuantity = Number(cart[productId] || 0);
  setCartQuantity(productId, currentQuantity + delta);
}

function renderFeaturedProducts() {
  const container = document.querySelector("[data-featured-products]");
  if (!container) {
    return;
  }

  container.innerHTML = SHOP.products.map((product) => `
    <article class="feature-card">
      <img src="${product.image}" alt="${product.alt}">
      <div class="feature-card-copy">
        <div class="product-meta">
          <span class="meta-pill">現貨</span>
          <span class="meta-pill">NT$${product.price}</span>
        </div>
        <h3>${product.name}</h3>
        <p>${product.shortDescription}</p>
        <div class="feature-actions">
          <a class="button button-primary" href="products.html">前往選購</a>
          <a class="button button-secondary" href="story.html">看商品資訊</a>
        </div>
      </div>
    </article>
  `).join("");
}

function renderProductList() {
  const container = document.querySelector("[data-product-list]");
  if (!container) {
    return;
  }

  const cart = loadCart();

  container.innerHTML = SHOP.products.map((product) => {
    const quantity = Number(cart[product.id] || 0);

    return `
      <article class="product-card">
        <img src="${product.image}" alt="${product.alt}">
        <div class="product-card-copy">
          <div class="product-meta">
            <span class="meta-pill">${product.package}</span>
            <span class="meta-pill">${product.mood}</span>
          </div>
          <h2>${product.name}</h2>
          <p>${product.shortDescription}</p>
          <p>${product.story}</p>
          <div class="price-line">
            <span class="price-tag">NT$${product.price}</span>
            <div class="quantity-control" aria-label="${product.name} 數量調整">
              <button type="button" data-remove-product="${product.id}" aria-label="減少 ${product.name} 數量">-</button>
              <span data-product-quantity="${product.id}">${quantity}</span>
              <button type="button" data-add-product="${product.id}" aria-label="增加 ${product.name} 數量">+</button>
            </div>
          </div>
          <div class="product-actions">
            <button class="button button-primary" type="button" data-add-product="${product.id}">加入詢問清單</button>
            <a class="button button-secondary" href="${buildSingleProductMailto(product)}">直接寄信詢問</a>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function renderStoryProducts() {
  const container = document.querySelector("[data-story-products]");
  if (!container) {
    return;
  }

  container.innerHTML = SHOP.products.map((product) => `
    <article class="story-card">
      <img src="${product.image}" alt="${product.alt}">
      <div class="story-card-copy">
        <div class="story-meta">
          <span class="meta-pill">花語：${product.mood}</span>
          <span class="meta-pill">價格：NT$${product.price}</span>
        </div>
        <h3>${product.name}</h3>
        <p>${product.story}</p>
        <p>包裝：${product.package}</p>
        <a class="text-link" href="products.html">前往商品頁加入詢問清單</a>
      </div>
    </article>
  `).join("");
}

function renderCartSummary() {
  const summaryContainer = document.querySelector("[data-cart-summary]");
  const totalTarget = document.querySelector("[data-cart-total]");
  const mailLink = document.querySelector("[data-cart-mail-link]");

  if (!summaryContainer || !totalTarget || !mailLink) {
    return;
  }

  const items = getCartItems();

  summaryContainer.innerHTML = items.length > 0
    ? items.map((item) => `
      <div class="summary-item">
        <div>
          <strong>${item.name}</strong>
          <p>NT$${item.price} x ${item.quantity}</p>
        </div>
        <span>NT$${item.price * item.quantity}</span>
      </div>
    `).join("")
    : `
      <div class="summary-item">
        <div>
          <strong>尚未加入商品</strong>
          <p>先選一朵喜歡的玫瑰，再產生寄信內容。</p>
        </div>
      </div>
    `;

  totalTarget.textContent = `NT$${getCartTotal()}`;
  mailLink.href = buildCartMailto();
}

function renderContactSummary() {
  const container = document.querySelector("[data-contact-summary]");
  if (!container) {
    return;
  }

  const items = getCartItems();

  container.innerHTML = items.length > 0
    ? items.map((item) => `
      <div class="mini-summary-item">
        <span>${item.name} x ${item.quantity}</span>
        <strong>NT$${item.price * item.quantity}</strong>
      </div>
    `).join("")
    : `
      <div class="mini-summary-item">
        <span>目前沒有詢問清單</span>
        <strong>可直接在下方選商品</strong>
      </div>
    `;
}

function refreshCartUI() {
  const cart = loadCart();
  const count = getCartCount(cart);

  document.querySelectorAll("[data-cart-count]").forEach((node) => {
    node.textContent = String(count);
  });

  SHOP.products.forEach((product) => {
    const quantityNode = document.querySelector(`[data-product-quantity="${product.id}"]`);
    if (quantityNode) {
      quantityNode.textContent = String(Number(cart[product.id] || 0));
    }
  });

  renderCartSummary();
  renderContactSummary();
}

function initEventDelegation() {
  document.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add-product]");
    const removeButton = event.target.closest("[data-remove-product]");
    const copyEmailButton = event.target.closest("[data-copy-email]");
    const clearCartButton = event.target.closest("[data-clear-cart]");

    if (addButton) {
      changeCartQuantity(addButton.dataset.addProduct, 1);
    }

    if (removeButton) {
      changeCartQuantity(removeButton.dataset.removeProduct, -1);
    }

    if (copyEmailButton && navigator.clipboard) {
      navigator.clipboard.writeText(SHOP.email);
      copyEmailButton.textContent = "已複製信箱";
      window.setTimeout(() => {
        copyEmailButton.textContent = "複製信箱";
      }, 1600);
    }

    if (clearCartButton) {
      saveCart({});
      refreshCartUI();
    }
  });
}

function initContactForm() {
  const form = document.querySelector("[data-contact-form]");
  if (!form) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const selectedProductId = formData.get("product");
    const selectedProduct = selectedProductId ? getProduct(selectedProductId) : null;
    const cartItems = getCartItems();
    const productText = selectedProduct
      ? `- ${selectedProduct.name}（NT$${selectedProduct.price}）`
      : cartItems.length > 0
        ? cartItems.map((item) => `- ${item.name} x${item.quantity}（NT$${item.price * item.quantity}）`).join("\n")
        : "- 想先了解目前販售的商品";

    const body = [
      "您好，我想詢問購買資訊。",
      "",
      `姓名：${formData.get("name")}`,
      `回覆 Email：${formData.get("replyEmail")}`,
      "想詢問的商品：",
      productText,
      "",
      `留言：${formData.get("message") || "無"}`
    ].join("\n");

    const mailtoLink = `mailto:${SHOP.email}?subject=${encodeURIComponent("想詢問 Preserved Rose Shop 商品")}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoLink;
  });
}

function initNavigation() {
  const page = document.body.dataset.page;

  document.querySelectorAll(".site-nav a").forEach((link) => {
    const href = link.getAttribute("href");
    if ((page === "index" && href === "index.html") || href === `${page}.html`) {
      link.classList.add("is-active");
    }
  });

  const toggle = document.querySelector(".mobile-nav-toggle");
  const nav = document.querySelector(".site-nav");

  if (!toggle || !nav) {
    return;
  }

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderFeaturedProducts();
  renderProductList();
  renderStoryProducts();
  initNavigation();
  initEventDelegation();
  initContactForm();
  refreshCartUI();
});
