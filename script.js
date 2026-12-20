const cart = {};

const menuItems = document.querySelectorAll('.menu-item');
const cartItemsEl = document.getElementById('cart-items');
const totalPriceEl = document.getElementById('total-price');
const placeOrderBtn = document.getElementById('place-order');
const customerNameInput = document.getElementById('customer-name');
const customerPincodeInput = document.getElementById('customer-pincode');

menuItems.forEach(card => {
  const id = card.dataset.id;
  const name = card.dataset.name;
  const price = parseFloat(card.dataset.price);
  const actionArea = card.querySelector('.action-area');

  actionArea.addEventListener('click', (e) => {
    if (e.target.classList.contains('add-to-cart') || e.target.classList.contains('inc-btn')) {
      updateItemQty(id, name, price, 1);
    } else if (e.target.classList.contains('dec-btn')) {
      updateItemQty(id, name, price, -1);
    }
  });
});

function updateItemQty(id, name, price, change) {
  if (!cart[id]) cart[id] = { name, price, qty: 0 };
  cart[id].qty += change;
  if (cart[id].qty <= 0) delete cart[id];

  renderCardButton(id);
  renderCart();
}

function renderCardButton(id) {
  const card = document.querySelector(`.menu-item[data-id="${id}"]`);
  const actionArea = card.querySelector('.action-area');

  if (cart[id]) {
    actionArea.innerHTML = `
      <div class="qty-control">
        <button type="button" class="qty-btn dec-btn">−</button>
        <span class="qty-value">${cart[id].qty}</span>
        <button type="button" class="qty-btn inc-btn">+</button>
      </div>
    `;
  } else {
    actionArea.innerHTML = `<button type="button" class="add-to-cart">Add to Cart</button>`;
  }
}

function renderCart() {
  const ids = Object.keys(cart);
  cartItemsEl.innerHTML = '';
  let totalAmount = 0;

  placeOrderBtn.disabled = ids.length === 0;

  ids.forEach(id => {
    const item = cart[id];
    const itemTotal = item.price * item.qty;
    totalAmount += itemTotal;

    const li = document.createElement('li');
    li.dataset.id = id;
    li.innerHTML = `
      <span>${item.name} × ${item.qty}</span>
      <span class="cart-mini-qty">
        <button type="button" class="cart-dec">−</button>
        <button type="button" class="cart-inc">+</button>
        <strong>₹${itemTotal}</strong>
      </span>
    `;
    cartItemsEl.appendChild(li);
  });

  totalPriceEl.textContent = totalAmount.toFixed(2);
}

cartItemsEl.addEventListener('click', (e) => {
  const li = e.target.closest('li');
  if (!li) return;
  const item = cart[li.dataset.id];
  if (!item) return;

  if (e.target.classList.contains('cart-inc')) updateItemQty(li.dataset.id, item.name, item.price, 1);
  if (e.target.classList.contains('cart-dec')) updateItemQty(li.dataset.id, item.name, item.price, -1);
});

placeOrderBtn.addEventListener('click', async () => {
  const ids = Object.keys(cart);
  if (ids.length === 0) return;

  const name = customerNameInput.value.trim();
  const pincode = customerPincodeInput.value.trim();

  if (!name || !/^\d{6}$/.test(pincode)) {
    alert('Naam aur 6-digit pincode sahi se bharo.');
    return;
  }

  const order = ids.map(id => `${cart[id].name} x ${cart[id].qty}`).join(', ');
  const price = Number(totalPriceEl.textContent);

  placeOrderBtn.disabled = true;

  try {
    const res = await fetch('http://localhost:3000/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, order, price, pincode })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(`${data.error || 'Order save nahi hua'}: ${data.details || data.code || ''}`);
    }

    alert(`Order save ho gaya! ID: ${data.orderId}`);

    ids.forEach(id => {
      delete cart[id];
      renderCardButton(id);
    });
    customerNameInput.value = '';
    customerPincodeInput.value = '';
    renderCart();
  } catch (err) {
    alert(`Error: ${err.message}`);
    placeOrderBtn.disabled = false;
  }
});