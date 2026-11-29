// ---------- Settings ----------
// International format: no +, no spaces, drop the leading 0 (e.g. 923001234567)
const WHATSAPP_NUMBER = '92XXXXXXXXXX';

// ---------- Hamburger menu ----------
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.navbar nav');

toggle.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  toggle.textContent = isOpen ? '✕' : '☰';
  toggle.setAttribute('aria-expanded', isOpen);
});

nav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle.textContent = '☰';
    toggle.setAttribute('aria-expanded', 'false');
  });
});
// ---------- Basket ----------
const cart = {};   // { 'choc-cake': { name, price, qty } }

const cartEl = document.getElementById('cart');
const cartBackdrop = document.getElementById('cart-backdrop');
const cartItems = document.getElementById('cart-items');
const cartEmpty = document.getElementById('cart-empty');
const cartCount = document.getElementById('cart-count');
const cartTotal = document.getElementById('cart-total');
const sendBtn = document.getElementById('send-order');

function formatPrice(amount) {
  return 'Rs ' + amount.toLocaleString('en-US');
}

function renderCart() {
  cartItems.innerHTML = '';
  let total = 0;
  let count = 0;

  Object.entries(cart).forEach(([id, item]) => {
    total += item.price * item.qty;
    count += item.qty;

    const li = document.createElement('li');
    li.className = 'cart-item';
    li.innerHTML = `
      <div>
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${formatPrice(item.price)} each</div>
      </div>
      <div class="qty">
        <button type="button" data-action="minus" data-id="${id}" aria-label="Remove one">−</button>
        <span>${item.qty}</span>
        <button type="button" data-action="plus" data-id="${id}" aria-label="Add one">+</button>
      </div>`;
    cartItems.appendChild(li);
  });

  cartCount.textContent = count;
  cartTotal.textContent = formatPrice(total);
  cartEmpty.hidden = count > 0;
  sendBtn.classList.toggle('disabled', count === 0);
}

renderCart();
function addToCart(id, name, price) {
  if (cart[id]) {
    cart[id].qty += 1;
  } else {
    cart[id] = { name, price, qty: 1 };
  }
  renderCart();
}

// "Add" buttons on every product
document.querySelectorAll('.product').forEach(product => {
  const button = product.querySelector('.add-btn');

  button.addEventListener('click', () => {
    addToCart(
      product.dataset.id,
      product.dataset.name,
      Number(product.dataset.price)
    );

    button.textContent = 'Added ✓';
    setTimeout(() => { button.textContent = 'Add'; }, 900);
  });
});

// + and − buttons inside the basket (event delegation)
cartItems.addEventListener('click', event => {
  const btn = event.target.closest('button[data-action]');
  if (!btn) return;

  const id = btn.dataset.id;

  if (btn.dataset.action === 'plus') {
    cart[id].qty += 1;
  } else {
    cart[id].qty -= 1;
    if (cart[id].qty <= 0) delete cart[id];
  }
  renderCart();
});
function openCart() {
  cartEl.classList.add('open');
  cartBackdrop.classList.add('open');
  cartEl.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  cartEl.classList.remove('open');
  cartBackdrop.classList.remove('open');
  cartEl.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

// "How to order" pill opens the basket with the help panel expanded
document.getElementById('help-open').addEventListener('click', () => {
  document.getElementById('cart-help').open = true;
  openCart();
});

document.getElementById('cart-open').addEventListener('click', openCart);
document.getElementById('cart-close').addEventListener('click', closeCart);
cartBackdrop.addEventListener('click', closeCart);

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeCart();
});
sendBtn.addEventListener('click', event => {
  event.preventDefault();

  const entries = Object.values(cart);
  if (entries.length === 0) return;

  if (WHATSAPP_NUMBER.includes('X')) {
    alert('Set your WhatsApp number at the top of script.js first.');
    return;
  }

  const name = document.getElementById('cust-name').value.trim();
  const area = document.getElementById('cust-area').value.trim();

  let total = 0;
  const lines = entries.map(item => {
    const lineTotal = item.price * item.qty;
    total += lineTotal;
    return `• ${item.qty} × ${item.name} - ${formatPrice(lineTotal)}`;
  });

  const message = [
    'Hi! I would like to place an order:',
    '',
    ...lines,
    '',
    `Total: ${formatPrice(total)}`
  ];

  if (name) message.push(`Name: ${name}`);
  if (area) message.push(`Delivery area: ${area}`);
  message.push('', 'Please confirm availability and delivery time. Thank you!');

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message.join('\n'))}`;
  window.open(url, '_blank');
});

// ---------- Info tabs (FAQ, Delivery, Reviews) ----------
const infoTabs = document.querySelectorAll('.info-tab');
const infoPanels = document.querySelectorAll('.info-panel');

infoTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    infoTabs.forEach(t => {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
    });
    infoPanels.forEach(p => p.classList.remove('active'));

    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    document.getElementById(tab.dataset.tab).classList.add('active');
  });
});