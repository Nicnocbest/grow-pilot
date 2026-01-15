let orders = [];
let filter = "all";
let lastState = {};

const tabs = document.querySelectorAll(".nav");
tabs.forEach(b => b.onclick = () => {
  tabs.forEach(x => x.classList.remove("active"));
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  b.classList.add("active");
  document.getElementById(b.dataset.tab).classList.add("active");
});

document.getElementById("orderBtn").onclick = async () => {
  const username = document.getElementById("username").value;
  const packageType = document.getElementById("package").value;
  if (!username || !packageType) return;

  await fetch("/order", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ username, packageType })
  });

  document.getElementById("statusText").innerText = "✅ Bestellung erstellt";
};

async function loadOrders() {
  const res = await fetch("/orders");
  orders = await res.json();
  updateStats();
  renderOrders();
}

function updateStats() {
  document.getElementById("statActive").innerText =
    orders.filter(o => o.status !== "done").length;
  document.getElementById("statDone").innerText =
    orders.filter(o => o.status === "done").length;
  document.getElementById("statTotal").innerText = orders.length;
}

function setFilter(f) {
  filter = f;
  renderOrders();
}

function renderOrders() {
  const list = document.getElementById("orderList");
  const empty = document.getElementById("empty");
  list.innerHTML = "";

  let shown = orders;
  if (filter === "active") shown = orders.filter(o => o.status !== "done");
  if (filter === "done") shown = orders.filter(o => o.status === "done");

  empty.classList.toggle("hidden", shown.length > 0);

  shown.forEach(o => {
    const id = String(o.order_id);
    const div = document.createElement("div");
    div.className = "order";

    if (lastState[id] && lastState[id] !== o.status) {
      div.classList.add("highlight");
      setTimeout(() => div.classList.remove("highlight"), 1200);
    }
    lastState[id] = o.status;

    div.innerHTML = `
      <div><b>@${o.username}</b><br><small>${id}</small></div>
      <span class="badge ${o.status}">${o.status}</span>
    `;
    div.onclick = () => openModal(o);
    list.appendChild(div);
  });
}

function openModal(o) {
  document.getElementById("modal").classList.remove("hidden");
  document.getElementById("modalTitle").innerText = `@${o.username}`;

  document.getElementById("tl-created").classList.add("active");
  document.getElementById("tl-processing").classList.toggle("active", o.status !== "pending");
  document.getElementById("tl-done").classList.toggle("active", o.status === "done");

  document.getElementById("activity").innerHTML = `
    • Bestellung erstellt<br>
    • ${o.status !== "pending" ? "Automation läuft" : "Wartet"}<br>
    • ${o.status === "done" ? "Abgeschlossen" : "In Bearbeitung"}
  `;

  const link = document.getElementById("tiktokLink");
  if (o.status === "done") {
    link.href = `https://www.tiktok.com/@${o.username}`;
    link.classList.remove("hidden");
  } else link.classList.add("hidden");
}

function closeModal() {
  document.getElementById("modal").classList.add("hidden");
}

window.onload = () => {
  loadOrders();
  setInterval(loadOrders, 3000);
};
