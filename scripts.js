const menuItems = [
  { 
    id: 1, 
    name: 'Espresso', 
    price: 1.50, 
    category: 'hot', 
    desc: 'Rich and bold shot of pure coffee.',
    image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=400&h=400&fit=crop' 
  },
  { 
    id: 2, 
    name: 'Cappuccino', 
    price: 2.50, 
    category: 'hot', 
    desc: 'Espresso topped with steamed milk foam.',
    image: 'https://www.gourmetkava.cz/modules/ph_simpleblog/featured/75.jpg' 
  },
  { 
    id: 3, 
    name: 'Iced Latte', 
    price: 2.00, 
    category: 'cold', 
    desc: 'Espresso over cold milk and ice.',
    image: 'https://130529051.cdn6.editmysite.com/uploads/1/3/0/5/130529051/5BK3PAF4YPP5SRE5JPKFRHWC.jpeg' 
  },
  { 
    id: 4, 
    name: 'Butter Croissant', 
    price: 2.00, 
    category: 'bakery', 
    desc: 'Flaky, fresh-baked daily.',
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&h=400&fit=crop' 
  },
  { 
    id: 5, 
    name: 'Matcha Latte', 
    price: 2.12, 
    category: 'cold', 
    desc: 'Matcha green tea latte.',
    image: 'https://stellanspice.com/wp-content/uploads/2025/07/garnished-banana-matcha-latte.jpg' 
  },
  { 
    id: 6, 
    name: 'Soft Bakery', 
    price: 12.00, 
    category: 'bakery', 
    desc: 'Style Vanilla Cake Recipe.',
    image: 'https://thescranline.com/wp-content/uploads/2025/02/VANILLA-CAKE-25-S-01.jpg' 
  },
  { 
    id: 7, 
    name: 'Iced Chocolate', 
    price: 1.50, 
    category: 'cold', 
    desc: 'Double Chocolate Blended Iced Mocha.',
    image: 'https://www.cacaobrew.co.uk/cdn/shop/articles/Iced_Chocolate2_bc38211b-194b-4ae7-9c8f-75e5cbb96100.jpg?v=1754420953' 
  },
  { 
    id: 8, 
    name: 'Chocolate Covered Strawberry Shake', 
    price: 2.50, 
    category: 'cold', 
    desc: 'chocolate milkshake with strawberries.',
    image: 'https://bigtrain.com/cdn/shop/articles/20250520153601-zmme8cah_2df1a257-6fed-47f7-93ef-aeb095455376.png?v=1747756915' 
  }
];

// ---------- STATE ----------
let bag = [];
let currentFilter = 'all';
let searchTerm = '';

// ---------- DOM refs ----------
const cartSpan = document.getElementById('cart-count');
const menuGrid = document.getElementById('menuGrid');
const filterBtns = document.querySelectorAll('.filter-btn');
const searchInput = document.getElementById('searchInput');
const toastEl = document.getElementById('toast');

const bagOverlay = document.getElementById('bagOverlay');
const openBagBtn = document.getElementById('openBagBtn');
const closeBagBtn = document.getElementById('closeBagBtn');
const bagItemsEl = document.getElementById('bagItems');
const bagTotalEl = document.getElementById('bagTotal');
const checkoutBtn = document.getElementById('checkoutBtn');

const checkoutModal = document.getElementById('checkoutModal');
const closeCheckoutBtn = document.getElementById('closeCheckoutBtn');
const checkoutForm = document.getElementById('checkoutForm');
const custName = document.getElementById('custName');
const custPhone = document.getElementById('custPhone');
const custAddress = document.getElementById('custAddress');
const custNotes = document.getElementById('custNotes');
const orderSummary = document.getElementById('orderSummary');

// ---------- TELEGRAM CONFIGURATION ----------
const BOT_TOKEN = '8683591759:AAGO91wK69ITw_DoNi-QdcyAcM0y3gL2SoA';
const CHAT_ID = '5747919569';

// ---------- RENDER MENU ----------
function renderMenu() {
  let filtered = currentFilter === 'all'
    ? menuItems
    : menuItems.filter(item => item.category === currentFilter);

  if (searchTerm.trim() !== '') {
    const term = searchTerm.trim().toLowerCase();
    filtered = filtered.filter(item => item.name.toLowerCase().includes(term));
  }

  if (filtered.length === 0) {
    menuGrid.innerHTML = `<div class="no-results"><i class="fas fa-mug-saucer" style="margin-right: 10px;"></i>No items found</div>`;
    return;
  }

  menuGrid.innerHTML = filtered.map(item => `
    <div class="card ${item.category}">
        <img src="${item.image}" alt="${item.name}" style="width:100%; height:180px; object-fit:cover; border-radius:16px; margin-bottom:0.8rem;" />
        <h3>${item.name}</h3>
        <p class="price">$${item.price.toFixed(2)}</p>
        <p>${item.desc}</p>
        <button onclick="addToBag(${item.id})">
        <i class="fas fa-plus-circle"></i> Add to Order
        </button>
    </div>
    `).join('');
}

// ---------- FILTER + SEARCH ----------
function setFilter(filter) {
  currentFilter = filter;
  filterBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.filter === filter));
  renderMenu();
}

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => setFilter(btn.dataset.filter));
});

searchInput.addEventListener('input', (e) => {
  searchTerm = e.target.value;
  renderMenu();
});

// ---------- BAG LOGIC ----------
function addToBag(itemId) {
  const item = menuItems.find(i => i.id === itemId);
  if (!item) return;

  const existing = bag.find(b => b.id === itemId);
  if (existing) {
    existing.quantity += 1;
  } else {
    bag.push({ ...item, quantity: 1 });
  }

  updateBagUI();
  showToast(`☕ ${item.name} added to bag`);
}

function removeFromBag(itemId) {
  bag = bag.filter(b => b.id !== itemId);
  updateBagUI();
}

function changeQuantity(itemId, delta) {
  const item = bag.find(b => b.id === itemId);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) {
    removeFromBag(itemId);
  } else {
    updateBagUI();
  }
}

function getTotalItems() {
  return bag.reduce((sum, item) => sum + item.quantity, 0);
}

function getTotalPrice() {
  return bag.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

function updateBagUI() {
  const totalItems = getTotalItems();
  cartSpan.textContent = totalItems;

  if (bag.length === 0) {
    bagItemsEl.innerHTML = `<div class="bag-empty">Your bag is empty.<br />Add some delicious items!</div>`;
    checkoutBtn.disabled = true;
  } else {
    bagItemsEl.innerHTML = bag.map(item => `
      <div class="bag-item">
        <div class="bag-item-info">
          <span class="bag-item-name">${item.name}</span>
          <span class="bag-item-price">$${item.price.toFixed(2)}</span>
        </div>
        <div class="bag-item-actions">
          <button onclick="changeQuantity(${item.id}, -1)">−</button>
          <span class="bag-item-qty">${item.quantity}</span>
          <button onclick="changeQuantity(${item.id}, 1)">+</button>
          <button onclick="removeFromBag(${item.id})" style="border-color:#c49a6c; color:#c49a6c; width:28px; height:28px; font-size:0.8rem;">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
    `).join('');
    checkoutBtn.disabled = false;
  }

  bagTotalEl.textContent = `$${getTotalPrice().toFixed(2)}`;
}

// ---------- BAG TOGGLE ----------
function openBag() {
  bagOverlay.classList.add('active');
}

function closeBag() {
  bagOverlay.classList.remove('active');
}

openBagBtn.addEventListener('click', openBag);
closeBagBtn.addEventListener('click', closeBag);
bagOverlay.addEventListener('click', (e) => {
  if (e.target === bagOverlay) closeBag();
});

// ---------- CHECKOUT MODAL ----------
function openCheckout() {
  if (bag.length === 0) {
    showToast('⚠️ Your bag is empty!');
    return;
  }
  
  closeBag();

  const summary = bag.map(item => 
    `${item.quantity}x ${item.name} ($${(item.price * item.quantity).toFixed(2)})`
  ).join(' • ');
  orderSummary.textContent = `📦 ${summary}  |  Total: $${getTotalPrice().toFixed(2)}`;

  // Clear form fields
  custName.value = '';
  custPhone.value = '';
  custAddress.value = '';
  custNotes.value = '';

  checkoutModal.classList.add('active');
}

function closeCheckout() {
  checkoutModal.classList.remove('active');
}

checkoutBtn.addEventListener('click', openCheckout);
closeCheckoutBtn.addEventListener('click', closeCheckout);
checkoutModal.addEventListener('click', (e) => {
  if (e.target === checkoutModal) closeCheckout();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (checkoutModal.classList.contains('active')) closeCheckout();
    if (bagOverlay.classList.contains('active')) closeBag();
  }
});

// ---------- ESCAPE MARKDOWN SPECIAL CHARACTERS ----------
function escapeMarkdown(text) {
  const specialChars = ['_', '*', '[', ']', '(', ')', '~', '`', '>', '#', '+', '-', '=', '|', '{', '}', '.', '!'];
  let escaped = text;
  specialChars.forEach(char => {
    escaped = escaped.replace(new RegExp('\\' + char, 'g'), '\\' + char);
  });
  return escaped;
}

// ---------- CHECKOUT FORM ----------
checkoutForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  // Get form values
  const name = custName.value.trim();
  const phone = custPhone.value.trim();
  const address = custAddress.value.trim();
  const notes = custNotes.value.trim();

  // Validate required fields
  if (!name) {
    showToast('⚠️ Please enter your name');
    custName.focus();
    return;
  }
  
  if (!phone) {
    showToast('⚠️ Please enter your phone number');
    custPhone.focus();
    return;
  }
  
  if (!address) {
    showToast('⚠️ Please enter your delivery address');
    custAddress.focus();
    return;
  }

  // Escape special characters for Telegram
  const escapedName = escapeMarkdown(name);
  const escapedPhone = escapeMarkdown(phone);
  const escapedAddress = escapeMarkdown(address);
  const escapedNotes = escapeMarkdown(notes || '—');

  const itemsList = bag.map(item => 
    `${item.quantity}x ${escapeMarkdown(item.name)} ($${(item.price * item.quantity).toFixed(2)})`
  ).join('\n');

  const total = getTotalPrice().toFixed(2);
  const totalQty = getTotalItems();

  // Build message - THIS IS THE ONLY MESSAGE THAT WILL BE SENT
  const message = `🛒 NEW ORDER

👤 Customer: ${escapedName}
📱 Phone: ${escapedPhone}
📍 Address: ${escapedAddress}
📦 Items:
${itemsList}
🔢 Total items: ${totalQty}
💰 Total: $${total}
📝 Notes: ${escapedNotes}
🕒 ${new Date().toLocaleString()}`;

  // Save order data
  const orderData = {
    name,
    phone,
    address,
    items: [...bag],
    total,
    totalQty,
    notes,
    timestamp: new Date().toISOString()
  };

  // Clear bag and close modal
  bag = [];
  updateBagUI();
  closeCheckout();

  showToast(`✅ Order placed! Thank you, ${name}`);

  // Try to send to Telegram
  let telegramSent = false;
  
  try {
    const result = await sendTelegramMessage(message);
    
    if (result && result.ok) {
      showToast(`✅ Order sent successfully!`);
      telegramSent = true;
      localStorage.removeItem('failedOrder');
    } else {
      throw new Error('Telegram response was not ok');
    }
  } catch (error) {
    console.error('❌ Telegram send failed:', error);
    showToast(`⚠️ Order saved locally. Will retry later.`);
    
    try {
      localStorage.setItem('failedOrder', JSON.stringify(orderData));
    } catch (storageError) {
      console.error('❌ Failed to save order locally:', storageError);
    }
  }

  // If Telegram failed, try fallback
  if (!telegramSent) {
    try {
      const fallbackResult = await sendTelegramMessageFallback(message);
      if (fallbackResult) {
        showToast(`✅ Order sent via fallback!`);
        localStorage.removeItem('failedOrder');
      }
    } catch (fallbackError) {
      console.error('❌ Fallback failed:', fallbackError);
    }
  }
});

// ---------- TELEGRAM SEND FUNCTION ----------
async function sendTelegramMessage(text) {
  const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
  const payload = {
    chat_id: CHAT_ID,
    text: text,
    parse_mode: ''
  };

  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const data = await resp.json();

  if (!resp.ok) {
    let errorMessage = `Telegram API error: ${data.description || resp.status}`;
    
    if (data.description && data.description.includes('chat not found')) {
      errorMessage = 'Chat ID not found. Please start a chat with @hourcafebot first!';
    } else if (data.description && data.description.includes('Forbidden')) {
      errorMessage = 'Bot cannot send messages. Please start a chat with @hourcafebot first!';
    } else if (data.description && data.description.includes('bot token')) {
      errorMessage = 'Invalid bot token. Please check your BOT_TOKEN.';
    }
    
    throw new Error(errorMessage);
  }

  return data;
}

// ---------- FALLBACK METHOD ----------
async function sendTelegramMessageFallback(text) {
  try {
    const encodedText = encodeURIComponent(text);
    const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage?chat_id=${CHAT_ID}&text=${encodedText}`;
    
    const resp = await fetch(url);
    const data = await resp.json();
    
    if (resp.ok && data.ok) {
      return true;
    } else {
      throw new Error(data.description || 'Fallback failed');
    }
  } catch (error) {
    console.error('❌ Fallback failed:', error);
    return false;
  }
}

// ---------- RETRY FAILED ORDER ----------
function retryFailedOrder() {
  try {
    const failedOrder = localStorage.getItem('failedOrder');
    if (failedOrder) {
      const order = JSON.parse(failedOrder);
      console.log('🔄 Retrying failed order...');
      
      const escapedName = escapeMarkdown(order.name);
      const escapedPhone = escapeMarkdown(order.phone);
      const escapedAddress = escapeMarkdown(order.address);
      const escapedNotes = escapeMarkdown(order.notes || '—');
      
      const message = `🛒 RETRY ORDER

👤 Customer: ${escapedName}
📱 Phone: ${escapedPhone}
📍 Address: ${escapedAddress}
📦 Items:
${order.items.map(item => 
  `${item.quantity}x ${escapeMarkdown(item.name)} ($${(item.price * item.quantity).toFixed(2)})`
).join('\n')}
🔢 Total items: ${order.totalQty}
💰 Total: $${order.total}
📝 Notes: ${escapedNotes}
🕒 ${new Date(order.timestamp).toLocaleString()}`;

      sendTelegramMessage(message)
        .then(() => {
          localStorage.removeItem('failedOrder');
          showToast('✅ Failed order sent successfully!');
        })
        .catch(async (error) => {
          console.log('POST retry failed, trying fallback...');
          const fallbackResult = await sendTelegramMessageFallback(message);
          if (fallbackResult) {
            localStorage.removeItem('failedOrder');
            showToast('✅ Failed order sent via fallback!');
          }
        });
    }
  } catch (error) {
    console.error('❌ Error in retryFailedOrder:', error);
  }
}

// ---------- TOAST ----------
let toastTimeout = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toastEl.classList.remove('show'), 4000);
}

// ---------- INIT ----------
renderMenu();
updateBagUI();

// Make functions globally accessible
window.addToBag = addToBag;
window.removeFromBag = removeFromBag;
window.changeQuantity = changeQuantity;

console.log('☕ 24Hours Coffee ready!');

// Check for failed orders on load
window.addEventListener('load', () => {
  setTimeout(retryFailedOrder, 2000);
});