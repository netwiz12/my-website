const commodityForm = document.getElementById("commodityForm");
const commodityList = document.getElementById("commodityList");
const commodityTemplate = document.getElementById("commodityTemplate");
const chatForm = document.getElementById("chatForm");
const chatMessages = document.getElementById("chatMessages");

const STORAGE_KEYS = {
  commodities: "farmLinkCommodities",
  chat: "farmLinkChat"
};

const inMemoryStore = {
  commodities: null,
  chat: null
};

const safeUUID = () => {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }

  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const defaultCommodities = [
  {
    id: safeUUID(),
    name: "Tomatoes",
    quantity: "120 crates",
    price: "6.50",
    location: "Eldoret",
    description: "Fresh red tomatoes harvested yesterday."
  }
];

const getStoredData = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return inMemoryStore[key] ? JSON.stringify(inMemoryStore[key]) : null;
  }
};

const setStoredData = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    inMemoryStore[key] = JSON.parse(value);
  }
};

const loadState = (key, fallback) => {
  const raw = getStoredData(key);
  if (!raw) {
    return fallback;
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

let commodities = loadState(STORAGE_KEYS.commodities, defaultCommodities);
let chatLog = loadState(STORAGE_KEYS.chat, []);

const saveState = () => {
  setStoredData(STORAGE_KEYS.commodities, JSON.stringify(commodities));
  setStoredData(STORAGE_KEYS.chat, JSON.stringify(chatLog));
};

const createMessageNode = (entry) => {
  const wrapper = document.createElement("div");
  wrapper.className = "chat-message";

  const sender = document.createElement("strong");
  sender.textContent = entry.sender;

  const text = document.createElement("span");
  text.textContent = entry.message;

  const time = document.createElement("small");
  time.textContent = new Date(entry.timestamp).toLocaleString();

  wrapper.appendChild(sender);
  wrapper.appendChild(document.createElement("br"));
  wrapper.appendChild(text);
  wrapper.appendChild(document.createElement("br"));
  wrapper.appendChild(time);

  return wrapper;
};

const renderCommodities = () => {
  commodityList.innerHTML = "";

  if (!commodities.length) {
    commodityList.innerHTML = "<p>No commodities uploaded yet.</p>";
    return;
  }

  commodities.forEach((commodity) => {
    const node = commodityTemplate.content.cloneNode(true);
    node.querySelector(".commodity-name").textContent = commodity.name;
    node.querySelector(".commodity-meta").textContent = `${commodity.quantity} • $${Number(commodity.price).toFixed(2)} per unit • ${commodity.location}`;
    node.querySelector(".commodity-description").textContent = commodity.description || "No extra details provided.";

    const buyBtn = node.querySelector(".buy-btn");
    buyBtn.dataset.id = commodity.id;
    buyBtn.addEventListener("click", () => {
      appendChatMessage({
        sender: "System",
        message: `Buyer is interested in ${commodity.name}. Farmer and buyer can now discuss terms in chat.`
      });
      alert(`Buy request started for ${commodity.name}. Continue in chatroom.`);
    });

    commodityList.appendChild(node);
  });
};

const appendChatMessage = ({ sender, message }) => {
  const entry = {
    sender,
    message,
    timestamp: new Date().toISOString()
  };

  chatLog.push(entry);
  chatMessages.appendChild(createMessageNode(entry));
  chatMessages.scrollTop = chatMessages.scrollHeight;
  saveState();
};

const renderChat = () => {
  chatMessages.innerHTML = "";
  chatLog.forEach((entry) => {
    chatMessages.appendChild(createMessageNode(entry));
  });
};

commodityForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const commodity = {
    id: safeUUID(),
    name: document.getElementById("name").value.trim(),
    quantity: document.getElementById("quantity").value.trim(),
    price: document.getElementById("price").value.trim(),
    location: document.getElementById("location").value.trim(),
    description: document.getElementById("description").value.trim()
  };

  commodities.unshift(commodity);
  saveState();
  renderCommodities();
  commodityForm.reset();

  appendChatMessage({
    sender: "System",
    message: `${commodity.name} was uploaded by a farmer at ${commodity.location}.`
  });
});

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const senderInput = document.getElementById("sender");
  const messageInput = document.getElementById("message");
  const sender = senderInput.value.trim();
  const message = messageInput.value.trim();

  if (!sender || !message) {
    return;
  }

  appendChatMessage({ sender, message });

  messageInput.value = "";
  messageInput.focus();
});

renderCommodities();
renderChat();
if (!chatLog.length) {
  appendChatMessage({
    sender: "System",
    message: "Welcome to Farm Link chatroom. Start discussing commodities and logistics here."
  });
}
