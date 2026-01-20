(() => {
  // ===== Productos (20+) =====
  const PRODUCTS = [
    { id: "750110", name: "Leche entera 1L",        price: 28.50, emoji: "🥛", barcode: "750110" },
    { id: "750111", name: "Pan blanco",            price: 22.00, emoji: "🍞", barcode: "750111" },
    { id: "750112", name: "Huevos (12 pzas)",      price: 55.00, emoji: "🥚", barcode: "750112" },
    { id: "750113", name: "Manzana (1 pza)",       price: 9.50,  emoji: "🍎", barcode: "750113" },
    { id: "750114", name: "Plátano (1 pza)",       price: 6.00,  emoji: "🍌", barcode: "750114" },
    { id: "750115", name: "Cereal caja",           price: 62.00, emoji: "🥣", barcode: "750115" },
    { id: "750116", name: "Jugo 1L",               price: 34.00, emoji: "🧃", barcode: "750116" },
    { id: "750117", name: "Galletas paquete",      price: 26.50, emoji: "🍪", barcode: "750117" },
    { id: "750118", name: "Queso rebanadas",       price: 48.00, emoji: "🧀", barcode: "750118" },
    { id: "750119", name: "Arroz 1kg",             price: 31.00, emoji: "🍚", barcode: "750119" },
    { id: "750120", name: "Pasta (1 paquete)",     price: 18.00, emoji: "🍝", barcode: "750120" },
    { id: "750121", name: "Atún (1 lata)",         price: 19.90, emoji: "🐟", barcode: "750121" },
    { id: "750122", name: "Agua 600ml",            price: 12.00, emoji: "💧", barcode: "750122" },
    { id: "750123", name: "Refresco 600ml",        price: 19.00, emoji: "🥤", barcode: "750123" },
    { id: "750124", name: "Chocolate barra",       price: 17.50, emoji: "🍫", barcode: "750124" },
    { id: "750125", name: "Yogurt (1 pza)",        price: 14.00, emoji: "🥛", barcode: "750125" },
    { id: "750126", name: "Papas bolsa",           price: 23.00, emoji: "🥔", barcode: "750126" },
    { id: "750127", name: "Pollo (1 charola)",     price: 89.00, emoji: "🍗", barcode: "750127" },
    { id: "750128", name: "Jabón (1 pza)",         price: 16.50, emoji: "🧼", barcode: "750128" },
    { id: "750129", name: "Papel higiénico (4)",   price: 45.00, emoji: "🧻", barcode: "750129" },
    { id: "750130", name: "Shampoo (1 pza)",       price: 54.00, emoji: "🧴", barcode: "750130" },
    { id: "750131", name: "Café soluble",          price: 78.00, emoji: "☕",  barcode: "750131" },
  ];

  const MXN = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 2 });
  const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
  const parseMoney = (str) => {
    const n = Number(String(str || "").replace(",", "."));
    return Number.isFinite(n) ? n : 0;
  };
  const $ = (s) => document.querySelector(s);

  // ===== DOM =====
  const appMain = $("#appMain");
  const cashierArea = $("#cashierArea");
  const cashierIcon = $("#cashierIcon");
  const cashierLabel = $("#cashierLabel");
  const cashierNameUI = $("#cashierNameUI");
  const statusText = $("#statusText");

  // start modal
  const startOverlay = $("#startOverlay");
  const roleCajeroBtn = $("#roleCajero");
  const roleCajeraBtn = $("#roleCajera");
  const startName = $("#startName");
  const btnStart = $("#btnStart");

  // catalog/cart
  const catalogEl = $("#catalog");
  const searchEl = $("#search");
  const cartCountEl = $("#cartCount");
  const cartEmptyEl = $("#cartEmpty");
  const cartListEl = $("#cartList");
  const subtotalEl = $("#subtotalValue");
  const totalEl = $("#totalValue");

  // actions
  const btnClear = $("#btnClear");

  // payments
  const cashInput = $("#cashInput");
  const btnPayCash = $("#btnPayCash");
  const btnPayCard = $("#btnPayCard");
  const btnPayClear = $("#btnPayClear");
  const changeValue = $("#changeValue");
  const chipExact = $("#chipExact");

  // cash modal
  const cashOverlay = $("#cashOverlay");
  const cashSubtitle = $("#cashSubtitle");
  const sumTotal = $("#sumTotal");
  const sumPaid = $("#sumPaid");
  const sumChange = $("#sumChange");
  const btnCashBack = $("#btnCashBack");
  const btnCashFinish = $("#btnCashFinish");

  // card modal
  const cardOverlay = $("#cardOverlay");
  const cardSubtitle = $("#cardSubtitle");
  const spinner = $("#spinner");
  const progressBar = $("#progressBar");
  const approved = $("#approved");

  // scanner
  const scannerOverlay = $("#scannerOverlay");
  const btnScanner = $("#btnScanner");
  const btnCloseScanner = $("#btnCloseScanner");
  const btnScan = $("#btnScan");
  const scanInput = $("#scanInput");
  const camCode = $("#camCode");
  const cam = $("#cam");
  const scanline = $("#scanline");
  const shortcuts = $("#shortcuts");

  // ===== State =====
  let cart = [];
  let role = "cajera"; // cajero | cajera
  let personName = "Sofi";

  // ===== Audio beep =====
  let audioCtx = null;
  window.addEventListener("pointerdown", () => {
    try { if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch {}
  }, { once: true });

  function beep(type="ok"){
    if(!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const now = audioCtx.currentTime;
    const freq = type === "ok" ? 880 : 220;
    const dur = type === "ok" ? 0.07 : 0.12;

    osc.type = "square";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function setStatus(t){ statusText.textContent = t; }

  function subtotal(){
    return round2(cart.reduce((s, x) => s + x.price * x.qty, 0));
  }

  function resetPayUI(){
    changeValue.textContent = "—";
    changeValue.classList.remove("neg");
    btnPayCash.disabled = cart.length === 0;
    btnPayCard.disabled = cart.length === 0;
  }

  function clearSale(){
    cart = [];
    cashInput.value = "";
    resetPayUI();
    renderCart();
  }

  // ===== Role selection =====
  function applyRoleUI(){
    cashierArea.style.visibility = "visible";
    appMain.style.visibility = "visible";

    if(role === "cajero"){
      cashierIcon.textContent = "🧑‍💼";
      cashierLabel.textContent = "Cajero";
    } else {
      cashierIcon.textContent = "👩‍💼";
      cashierLabel.textContent = "Cajera";
    }
    cashierNameUI.textContent = personName || (role === "cajero" ? "Alex" : "Sofi");
  }

  function setRoleButtons(){
    // solo estilo visual de seleccionado (simple)
    if(role === "cajero"){
      roleCajeroBtn.classList.add("role-btn-primary");
      roleCajeraBtn.classList.remove("role-btn-primary");
    } else {
      roleCajeraBtn.classList.add("role-btn-primary");
      roleCajeroBtn.classList.remove("role-btn-primary");
    }
  }

  roleCajeroBtn.addEventListener("click", () => { role = "cajero"; setRoleButtons(); });
  roleCajeraBtn.addEventListener("click", () => { role = "cajera"; setRoleButtons(); });

  btnStart.addEventListener("click", () => {
    personName = String(startName.value || "").trim() || (role === "cajero" ? "Alex" : "Sofi");
    applyRoleUI();
    startOverlay.classList.remove("open");
    startOverlay.setAttribute("aria-hidden", "true");
    setStatus("Listo para escanear");
  });

  // ===== Catalog =====
  function renderCatalog(list){
    catalogEl.innerHTML = "";
    list.forEach(p => {
      const btn = document.createElement("button");
      btn.className = "p-card";
      btn.type = "button";
      btn.innerHTML = `
        <div class="p-emoji">${p.emoji}</div>
        <div class="p-name">${p.name}</div>
        <div class="p-price">${MXN.format(p.price)} <span style="font-size:12px;color:var(--muted)">/ pza</span></div>
        <div class="p-code">${p.barcode || p.id}</div>
      `;
      btn.addEventListener("click", () => addToCart(p));
      catalogEl.appendChild(btn);
    });
  }

  function addToCart(p){
    const idx = cart.findIndex(i => i.id === p.id);
    if(idx >= 0) cart[idx] = { ...cart[idx], qty: cart[idx].qty + 1 };
    else cart.push({ id: p.id, name: p.name, price: p.price, emoji: p.emoji, qty: 1 });

    setStatus(`Agregado: ${p.name}`);
    resetPayUI();
    renderCart();
  }

  function setQty(id, qty){
    const q = Math.max(0, Math.min(999, Number(qty || 0)));
    cart = cart.map(x => x.id === id ? ({ ...x, qty: q }) : x).filter(x => x.qty > 0);
    setStatus("Cantidad actualizada");
    resetPayUI();
    renderCart();
  }

  function removeItem(id){
    cart = cart.filter(x => x.id !== id);
    setStatus("Producto eliminado");
    resetPayUI();
    renderCart();
  }

  function renderCart(){
    cartCountEl.textContent = `${cart.length} producto(s)`;
    const sub = subtotal();
    subtotalEl.textContent = MXN.format(sub);
    totalEl.textContent = MXN.format(sub);

    if(cart.length === 0){
      cartEmptyEl.style.display = "block";
      cartListEl.style.display = "none";
      btnPayCash.disabled = true;
      btnPayCard.disabled = true;
      return;
    }

    cartEmptyEl.style.display = "none";
    cartListEl.style.display = "grid";
    btnPayCash.disabled = false;
    btnPayCard.disabled = false;

    cartListEl.innerHTML = "";
    cart.forEach(item => {
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML = `
        <div class="cart-emoji">${item.emoji}</div>
        <div class="cart-main">
          <div class="cart-name" title="${item.name}">${item.name}</div>
          <div class="cart-meta">${MXN.format(item.price)} / pza · ${item.qty} × ${MXN.format(item.price)} · <b>${MXN.format(round2(item.qty * item.price))}</b></div>
        </div>
        <input class="qty" type="number" min="0" max="999" value="${item.qty}" aria-label="Cantidad" />
        <button class="icon-btn" title="Eliminar">✖</button>
      `;

      row.querySelector(".qty").addEventListener("input", (e) => setQty(item.id, e.target.value));
      row.querySelector(".icon-btn").addEventListener("click", () => removeItem(item.id));
      cartListEl.appendChild(row);
    });
  }

  // ===== Cash payment: show modal with change =====
  function openCashModal(total, paid){
    cashOverlay.classList.add("open");
    cashOverlay.setAttribute("aria-hidden", "false");

    sumTotal.textContent = MXN.format(total);
    sumPaid.textContent = MXN.format(paid);

    const diff = round2(paid - total);
    if(diff >= 0){
      cashSubtitle.textContent = "Da este cambio al cliente:";
      sumChange.textContent = MXN.format(diff);
      sumChange.classList.remove("neg");
      btnCashFinish.disabled = false;
      btnCashFinish.textContent = "Finalizar venta";
    } else {
      cashSubtitle.textContent = "Monto insuficiente (faltante):";
      sumChange.textContent = `Falta ${MXN.format(Math.abs(diff))}`;
      sumChange.classList.add("neg");
      btnCashFinish.disabled = true; // no finalizar si falta
      btnCashFinish.textContent = "Finalizar venta";
    }
  }

  function closeCashModal(){
    cashOverlay.classList.remove("open");
    cashOverlay.setAttribute("aria-hidden", "true");
  }

  function doPayCash(){
    if(cart.length === 0) return;
    const total = subtotal();
    const paid = parseMoney(cashInput.value);
    const diff = round2(paid - total);

    if(diff >= 0){
      changeValue.textContent = MXN.format(diff);
      changeValue.classList.remove("neg");
      setStatus(`Efectivo OK · Cambio ${MXN.format(diff)}`);
      beep("ok");
    } else {
      changeValue.textContent = `Falta ${MXN.format(Math.abs(diff))}`;
      changeValue.classList.add("neg");
      setStatus("Monto insuficiente");
      beep("fail");
    }

    // Siempre abrimos modal de resumen para que “diga cuánto cambio debes dar”
    openCashModal(total, paid);
  }

  btnCashBack.addEventListener("click", () => {
    closeCashModal();
    setStatus("Regresa a corregir el pago");
  });

  btnCashFinish.addEventListener("click", () => {
    // Solo habilitado si el pago fue suficiente
    closeCashModal();
    clearSale(); // limpia items y dinero
    setStatus("Venta finalizada (efectivo) ✅");
  });

  // Evitar cerrar por click afuera (para que sea tipo POS)
  cashOverlay.addEventListener("mousedown", (e) => { e.preventDefault(); });

  // ===== Card payment: 5s animation then clear =====
  async function payByCard(){
    if(cart.length === 0) return;

    cardOverlay.classList.add("open");
    cardOverlay.setAttribute("aria-hidden", "false");

    approved.classList.remove("show");
    spinner.style.display = "block";
    progressBar.style.width = "0%";
    cardSubtitle.textContent = `Procesando ${MXN.format(subtotal())}…`;

    const ms = 5000;
    const start = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - start) / ms);
      progressBar.style.width = `${Math.floor(p * 100)}%`;
      if(p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    await new Promise(r => setTimeout(r, ms));

    spinner.style.display = "none";
    cardSubtitle.textContent = "Pago procesado";
    approved.classList.add("show");
    beep("ok");
    setStatus("Tarjeta aprobada ✅");

    await new Promise(r => setTimeout(r, 1400));

    cardOverlay.classList.remove("open");
    cardOverlay.setAttribute("aria-hidden", "true");

    clearSale(); // limpia items y dinero
    setStatus("Venta finalizada (tarjeta) ✅");
  }

  // Evitar cerrar overlay tarjeta por click accidental
  cardOverlay.addEventListener("mousedown", (e) => { e.preventDefault(); });

  // ===== Scanner =====
  function openScanner(){
    scannerOverlay.classList.add("open");
    scannerOverlay.setAttribute("aria-hidden", "false");
    scanInput.focus();
    setStatus("Lector abierto");
  }
  function closeScanner(){
    scannerOverlay.classList.remove("open");
    scannerOverlay.setAttribute("aria-hidden", "true");
    stopScanline();
    setStatus("Listo para escanear");
  }

  function startScanline(){
    scanline.style.opacity = "1";
    scanline.animate(
      [{ transform: "translateY(0)" }, { transform: "translateY(240px)" }],
      { duration: 800, iterations: Infinity, easing: "linear" }
    );
  }
  function stopScanline(){
    scanline.style.opacity = "0";
    scanline.getAnimations().forEach(a => a.cancel());
  }

  async function simulateScan(){
    const code = String(scanInput.value || "").trim();
    camCode.textContent = code || "—";

    btnScan.disabled = true;
    btnScan.textContent = "Escaneando…";
    startScanline();

    await new Promise(r => setTimeout(r, 650));

    const p = PRODUCTS.find(x => String(x.barcode || x.id) === code);
    const ok = Boolean(p);

    cam.classList.add("flash");
    beep(ok ? "ok" : "fail");
    await new Promise(r => setTimeout(r, 180));
    cam.classList.remove("flash");

    stopScanline();
    btnScan.disabled = false;
    btnScan.textContent = "Escanear";

    if(ok){
      addToCart(p);
      closeScanner();
    } else {
      setStatus(`No encontrado: ${code}`);
    }
  }

  function renderShortcuts(){
    shortcuts.innerHTML = "";
    PRODUCTS.slice(0, 8).forEach(p => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "shortcut";
      b.textContent = `${p.emoji} ${p.barcode || p.id}`;
      b.addEventListener("click", () => {
        scanInput.value = String(p.barcode || p.id);
        camCode.textContent = scanInput.value;
        scanInput.focus();
      });
      shortcuts.appendChild(b);
    });
  }

  // ===== Events =====
  $("#btnClear").addEventListener("click", () => {
    clearSale();
    setStatus("Carrito vacío");
  });

  btnPayCash.addEventListener("click", doPayCash);
  btnPayCard.addEventListener("click", payByCard);

  btnPayClear.addEventListener("click", () => {
    cashInput.value = "";
    resetPayUI();
    setStatus("Pago limpiado");
  });

  cashInput.addEventListener("input", () => {
    changeValue.textContent = "—";
    changeValue.classList.remove("neg");
  });

  document.querySelectorAll(".chip[data-cash]").forEach(ch => {
    ch.addEventListener("click", () => {
      cashInput.value = ch.getAttribute("data-cash");
      changeValue.textContent = "—";
      changeValue.classList.remove("neg");
    });
  });

  chipExact.addEventListener("click", () => {
    cashInput.value = String(subtotal());
    changeValue.textContent = "—";
    changeValue.classList.remove("neg");
  });

  btnScanner.addEventListener("click", openScanner);
  btnCloseScanner.addEventListener("click", closeScanner);

  scannerOverlay.addEventListener("mousedown", (e) => {
    if(e.target === scannerOverlay) closeScanner();
  });

  btnScan.addEventListener("click", simulateScan);
  scanInput.addEventListener("input", () => camCode.textContent = String(scanInput.value || "").trim() || "—");
  scanInput.addEventListener("keydown", (e) => {
    if(e.key === "Enter") simulateScan();
    if(e.key === "Escape") closeScanner();
  });

  document.addEventListener("keydown", (e) => {
    if(e.key === "Escape") closeScanner();
  });

  // Search
  searchEl.addEventListener("input", () => {
    const q = searchEl.value.trim().toLowerCase();
    if(!q) return renderCatalog(PRODUCTS);
    const filtered = PRODUCTS.filter(p =>
      p.name.toLowerCase().includes(q) ||
      String(p.barcode || p.id).includes(q)
    );
    renderCatalog(filtered);
  });

  // ===== Init =====
  // Start overlay ya viene abierto.
  setRoleButtons(); // cajera por default
  renderCatalog(PRODUCTS);
  renderShortcuts();
  resetPayUI();
  renderCart();
  setStatus("Listo para escanear");
})();
