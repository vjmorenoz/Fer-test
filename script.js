import { supabase } from "./supabase.js";

let cartN = 0,
  currentArt = null;

/* ── COLORES FALLBACK (si la obra no tiene imagen) ── */
const PALETTES = [
  ["#8ab84a", "#f279b0", "#1e1200", "#fff4e0", "#ffdd55"],
  ["#7aaedd", "#f06090", "#c04480", "#40aa88", "#f0ece0"],
  ["#e87890", "#286640", "#44aa66", "#f0c8a0", "#1a3a28"],
  ["#cc3344", "#224422", "#f4a280", "#88cc66", "#f8f4ec"],
  ["#226688", "#cc4444", "#ddaa44", "#88cccc", "#f0e8d8"],
  ["#6688cc", "#ddaacc", "#cc6688", "#aaddcc", "#f0eaff"],
];

/* ── SUPABASE: TRAER OBRAS ── */
async function getArtworks(category = "all") {
  let query = supabase
    .from("artworks")
    .select("*")
    .eq("available", true)
    .order("created_at", { ascending: false });

  if (category !== "all") {
    query = query.eq("category", category);
  }

  const { data, error } = await query;
  if (error) {
    console.error("Error cargando obras:", error);
    return [];
  }
  return data;
}

async function searchArtworks(q) {
  const { data, error } = await supabase
    .from("artworks")
    .select("*")
    .eq("available", true)
    .or(`title.ilike.%${q}%,artist.ilike.%${q}%`);
  if (error) {
    console.error("Error buscando:", error);
    return [];
  }
  return data;
}

/* ── DRAW CANVAS (fallback sin imagen) ── */
function drawPainting(cv, art, W, H) {
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext("2d");
  // Usa colores guardados en la obra o un palette por defecto según id
  const c = art.c || PALETTES[(art.id - 1) % PALETTES.length];

  ctx.fillStyle = c[4] || "#f0e8d8";
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 5; i++) {
    const x = Math.random() * W,
      y = Math.random() * H;
    const g = ctx.createRadialGradient(
      x,
      y,
      0,
      x,
      y,
      W * 0.3 + Math.random() * W * 0.2,
    );
    g.addColorStop(0, c[i % 4] + "55");
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(W * 0.5, H * 0.48, W * 0.28, H * 0.36, -0.15, 0, Math.PI * 2);
  ctx.fillStyle = c[0];
  ctx.fill();
  ctx.strokeStyle = c[2] + "99";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  for (let i = 0; i < 10; i++) {
    const sx = W * 0.5 + (Math.random() - 0.5) * W * 0.55;
    const sy = H * 0.48 + (Math.random() - 0.5) * H * 0.7;
    ctx.beginPath();
    ctx.arc(sx, sy, 3 + Math.random() * 9, 0, Math.PI * 2);
    ctx.fillStyle = c[1 + (i % 3)] + "cc";
    ctx.fill();
  }

  for (let i = 0; i < 10; i++) {
    const lx = Math.random() * W,
      ly = Math.random() * H;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(Math.random() * Math.PI);
    ctx.beginPath();
    ctx.ellipse(
      0,
      0,
      6 + Math.random() * 16,
      3 + Math.random() * 7,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = c[2 + (i % 2)] + "99";
    ctx.fill();
    ctx.restore();
  }

  if (art.category === "figuras") {
    [-0.12, 0.12].forEach((dx) => {
      ctx.beginPath();
      ctx.arc(W * (0.5 + dx), H * 0.4, W * 0.035, 0, Math.PI * 2);
      ctx.fillStyle = "#fff";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(W * (0.5 + dx), H * 0.4, W * 0.018, 0, Math.PI * 2);
      ctx.fillStyle = "#1a1a30";
      ctx.fill();
    });
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.47, W * 0.055, 0.15, Math.PI - 0.15);
    ctx.strokeStyle = c[2];
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(W * 0.5, H * 0.28, W * 0.22, H * 0.1, 0, Math.PI, Math.PI * 2);
    ctx.fillStyle = c[1];
    ctx.fill();
  } else if (art.category === "animales") {
    [
      [-0.1, -0.05],
      [0.05, -0.12],
      [0.12, 0.04],
      [-0.05, 0.1],
      [0.08, 0.12],
    ].forEach(([dx, dy]) => {
      ctx.beginPath();
      ctx.arc(
        W * (0.5 + dx),
        H * (0.48 + dy),
        4 + Math.random() * 5,
        0,
        Math.PI * 2,
      );
      ctx.fillStyle = c[2] + "cc";
      ctx.fill();
    });
    [-1, 1].forEach((s) => {
      ctx.beginPath();
      ctx.arc(W * 0.5 + s * W * 0.22, H * 0.3, W * 0.06, 0, Math.PI * 2);
      ctx.fillStyle = c[0];
      ctx.fill();
    });
  }

  ctx.globalAlpha = 0.35;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(Math.random() * W, Math.random() * H);
    ctx.quadraticCurveTo(
      Math.random() * W,
      Math.random() * H,
      Math.random() * W,
      Math.random() * H,
    );
    ctx.strokeStyle = c[i % 3];
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/* ── HERO SLIDES ── */
const heroColors = [
  ["#f279b0", "#8ab84a", "#ffdd55", "#f06090", "#fdf0e8"],
  ["#7aaedd", "#f06090", "#44aa88", "#ddaacc", "#eaf4f8"],
  ["#cc4444", "#88cc66", "#ddaa44", "#226688", "#f8f4ec"],
];
function drawHero(id, i) {
  const cv = document.getElementById(id);
  cv.width = cv.parentElement.offsetWidth || 1200;
  cv.height = 260;
  const ctx = cv.getContext("2d"),
    c = heroColors[i];
  ctx.fillStyle = c[4];
  ctx.fillRect(0, 0, cv.width, cv.height);
  for (let j = 0; j < 12; j++) {
    const x = Math.random() * cv.width,
      y = Math.random() * cv.height;
    ctx.beginPath();
    ctx.ellipse(
      x,
      y,
      50 + Math.random() * 200,
      30 + Math.random() * 120,
      Math.random() * Math.PI,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = c[j % 4] + "55";
    ctx.fill();
  }
  for (let j = 0; j < 8; j++) {
    const x = Math.random() * cv.width,
      y = Math.random() * cv.height;
    ctx.beginPath();
    ctx.arc(x, y, 15 + Math.random() * 50, 0, Math.PI * 2);
    ctx.fillStyle = c[j % 3] + "88";
    ctx.fill();
  }
  ctx.globalAlpha = 0.08;
  ctx.font = `bold ${cv.height * 0.65}px 'Josefin Sans'`;
  ctx.textAlign = "center";
  ctx.fillStyle = c[2];
  ctx.fillText("FER", cv.width / 2, cv.height * 0.75);
  ctx.globalAlpha = 1;
}

/* ── SLIDER ── */
let cur = 0,
  sliderPaused = false;
function goTo(n) {
  cur = (n + 3) % 3;
  document.getElementById("slides").style.transform =
    `translateX(-${cur * 100}%)`;
  document.getElementById("slbl").textContent = `${cur + 1} / 3`;
}
document.getElementById("next").onclick = () => goTo(cur + 1);
document.getElementById("prev").onclick = () => goTo(cur - 1);
document.getElementById("pause").onclick = function () {
  sliderPaused = !sliderPaused;
  this.textContent = sliderPaused ? "▶" : "⏸";
};
setInterval(() => {
  if (!sliderPaused) goTo(cur + 1);
}, 3800);

/* ── CREAR CARD ── */
function createCard(art, index) {
  const card = document.createElement("div");
  card.className = "art-card";
  card.style.animationDelay = index * 0.07 + "s";

  // Badge de oferta
  const badgeHTML = art.on_sale ? `<span class="badge-sale">OFERTA</span>` : "";

  // Precio: oferta o normal
  const priceHTML =
    art.on_sale && art.sale_price
      ? `<span style="text-decoration:line-through;color:#aaa;font-size:.8rem;">€${art.price},00</span>
        <span style="color:#c03020;margin-left:.4rem;">€${art.sale_price},00</span>`
      : art.price_display || `€${art.price},00`;

  // Imagen real o canvas
  const mediaHTML = art.image_url
    ? `<img src="${art.image_url}" alt="${art.title}" style="width:100%;height:100%;object-fit:cover;display:block;">`
    : `<canvas class="card-canvas" width="300" height="400"></canvas>`;

  card.innerHTML = `
    <div class="card-img" style="position:relative;">
      ${mediaHTML}
      ${badgeHTML}
    </div>
    <div class="card-info">
      <div class="card-name">${art.title}</div>
      <div class="card-price">${priceHTML}</div>
    </div>`;

  // Dibuja canvas solo si no hay imagen
  if (!art.image_url) {
    const cv = card.querySelector("canvas");
    requestAnimationFrame(() => drawPainting(cv, art, 300, 400));
  }

  card.addEventListener("click", () => openModal(art));
  return card;
}

/* ── GALLERY ── */
async function renderGallery(filter = "all") {
  const grid = document.getElementById("gallery");
  grid.innerHTML = `<p style="grid-column:1/-1;text-align:center;padding:3rem;color:#888;letter-spacing:.1em;">Cargando obras...</p>`;

  const artworks = await getArtworks(filter);

  if (artworks.length === 0) {
    grid.innerHTML = `<p style="grid-column:1/-1;text-align:center;padding:3rem;color:#888;">No hay obras disponibles.</p>`;
    return;
  }

  grid.innerHTML = "";
  artworks.forEach((art, i) => grid.appendChild(createCard(art, i)));
}

/* ── FILTERS ── */
document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document
      .querySelectorAll(".filter-btn")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderGallery(btn.dataset.f);
  });
});

/* ── SEARCH ── */
document.getElementById("searchToggle").onclick = () => {
  document.getElementById("searchBar").classList.toggle("open");
  if (document.getElementById("searchBar").classList.contains("open"))
    document.getElementById("searchInput").focus();
};

let searchTimeout;
document.getElementById("searchInput").addEventListener("input", (e) => {
  clearTimeout(searchTimeout);
  const q = e.target.value.trim();

  if (!q) {
    renderGallery("all");
    return;
  }

  // Espera 400ms antes de buscar para no hacer una llamada por cada tecla
  searchTimeout = setTimeout(async () => {
    const grid = document.getElementById("gallery");
    grid.innerHTML = `<p style="grid-column:1/-1;text-align:center;padding:3rem;color:#888;">Buscando...</p>`;
    const results = await searchArtworks(q);
    if (results.length === 0) {
      grid.innerHTML = `<p style="grid-column:1/-1;text-align:center;padding:3rem;color:#888;">Sin resultados para "${q}".</p>`;
      return;
    }
    grid.innerHTML = "";
    results.forEach((art, i) => grid.appendChild(createCard(art, i)));
  }, 400);
});

/* ── MODAL ── */
function openModal(art) {
  currentArt = art;
  document.getElementById("mCat").textContent = art.category.toUpperCase();
  document.getElementById("mTitle").textContent = art.title;
  document.getElementById("mArtist").textContent = art.artist;
  document.getElementById("mDesc").textContent =
    art.description || art.desc || "";

  // Precio con oferta
  document.getElementById("mPrice").textContent =
    art.on_sale && art.sale_price
      ? `€${art.sale_price},00`
      : art.price_display || `€${art.price},00`;

  // Imagen real o canvas
  const mc = document.getElementById("mCanvas");
  let modalImg = document.getElementById("modalImg");

  if (art.image_url) {
    if (!modalImg) {
      modalImg = document.createElement("img");
      modalImg.id = "modalImg";
      modalImg.style.cssText =
        "width:100%;height:100%;object-fit:cover;display:block;";
      mc.parentNode.insertBefore(modalImg, mc);
    }
    modalImg.src = art.image_url;
    modalImg.style.display = "block";
    mc.style.display = "none";
  } else {
    if (modalImg) modalImg.style.display = "none";
    mc.style.display = "block";
    drawPainting(mc, art, 400, 530);
  }

  document.getElementById("overlay").classList.add("open");
  document.body.style.overflow = "hidden";
}

document.getElementById("mClose").onclick = closeModal;
document.getElementById("overlay").addEventListener("click", (e) => {
  if (e.target === document.getElementById("overlay")) closeModal();
});
function closeModal() {
  document.getElementById("overlay").classList.remove("open");
  document.body.style.overflow = "";
}

/* ── PAYPAL ── */
document.getElementById("paypalBtn").addEventListener("click", () => {
  if (!currentArt) return;
  const price =
    currentArt.on_sale && currentArt.sale_price
      ? currentArt.sale_price
      : currentArt.price;
  const url =
    `https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=TU_EMAIL@paypal.com` +
    `&item_name=${encodeURIComponent(currentArt.title)}&amount=${price}&currency_code=EUR` +
    `&return=${encodeURIComponent(location.href)}&cancel_return=${encodeURIComponent(location.href)}`;
  window.open(url, "_blank");
});

/* ── CART ── */
document.getElementById("cartBtn").addEventListener("click", () => {
  cartN++;
  const badge = document.getElementById("cartBadge");
  badge.textContent = cartN;
  badge.style.display = "flex";
  closeModal();
});

/* ── NAV ── */
document.querySelectorAll(".header-nav a").forEach((a) => {
  a.addEventListener("click", () => {
    document
      .querySelectorAll(".header-nav a")
      .forEach((x) => x.classList.remove("active"));
    a.classList.add("active");
  });
});

/* ── INIT ── */
window.addEventListener("load", () => {
  drawHero("s0", 0);
  drawHero("s1", 1);
  drawHero("s2", 2);
  renderGallery();
});
window.addEventListener("resize", () => {
  drawHero("s0", 0);
  drawHero("s1", 1);
  drawHero("s2", 2);
});
