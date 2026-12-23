const vestBanerEl = document.getElementById("vestBaner");
const vestNaslovEl = document.getElementById("vestNaslov");
const vestClanakEl = document.getElementById("vestClanak");

function pronadjiVest(podaci, id) {
  const lista = Array.isArray(podaci.vesti) ? podaci.vesti : [];
  if (!id) return lista[0] || podaci.istaknuta || null;

  if (podaci.istaknuta && podaci.istaknuta.id === id) {
    return podaci.istaknuta;
  }
  return lista.find((v) => v.id === id) || lista[0] || null;
}

function pronadjiPrethodniLink(podaci, trenutnaVest) {
  const lista = Array.isArray(podaci.vesti) ? podaci.vesti : [];
  const idx = lista.findIndex((v) => v.id === trenutnaVest.id);

  if (idx > 0) {
    const prev = lista[idx - 1];
    return `<a href="./vest.html?id=${encodeURIComponent(prev.id)}">${prev.naslov}</a>`;
  }
  if (trenutnaVest.prethodni) {
    return `<span>${trenutnaVest.prethodni}</span>`;
  }
  return "";
}

function renderujVest(podaci, vest) {
  if (!vest) {
    vestNaslovEl.textContent = "Vest nije pronađena";
    vestClanakEl.innerHTML = `<p>Tražena vest ne postoji. <a href="./vesti.html">Nazad na vesti</a>.</p>`;
    return;
  }

  document.title = `${vest.naslov} - Radnički Niš`;
  vestNaslovEl.textContent = vest.naslov;

  const banerSlika = vest.banerSlika || vest.slika || "./slike/vest_glavna.png";
  vestBanerEl.style.backgroundImage = `url("${banerSlika}")`;

  const pasusi = Array.isArray(vest.pasusi) && vest.pasusi.length
    ? vest.pasusi
    : [vest.kratakOpis || ""];

  const prviPasus = pasusi[0] ? `<p>${pasusi[0]}</p>` : "";
  const ostaliPasusi = pasusi.slice(1).map((p) => `<p>${p}</p>`).join("");

  const citatHtml = vest.citat
    ? `<blockquote>„${vest.citat}“</blockquote>`
    : "";

  const slikaHtml = vest.unutrasnjaSlika
    ? `<img class="vest-unutrasnja-slika" src="${vest.unutrasnjaSlika}" alt="${vest.naslov}" />`
    : "";

  const detaljiHtml =
    Array.isArray(vest.detaljiUtakmice) && vest.detaljiUtakmice.length
      ? `<div class="vest-detalji-meta">${vest.detaljiUtakmice
          .map((red) => `<p><strong>${red}</strong></p>`)
          .join("")}</div>`
      : "";

  const prethodniSadrzaj = pronadjiPrethodniLink(podaci, vest);
  const prethodniHtml = prethodniSadrzaj
    ? `<div class="vest-detalji-prethodni">Prethodni:<br />${prethodniSadrzaj}</div>`
    : "";

  vestClanakEl.innerHTML = `
    <h2>• ${vest.naslov}</h2>
    ${prviPasus}
    ${citatHtml}
    ${ostaliPasusi}
    ${slikaHtml}
    ${detaljiHtml}
    ${prethodniHtml}
  `;
}

async function ucitajDetaljVesti() {
  try {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    const res = await fetch("./data/vesti.json", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const podaci = await res.json();
    const vest = pronadjiVest(podaci, id);
    renderujVest(podaci, vest);
  } catch (err) {
    console.error("Greška pri učitavanju vesti:", err);
    vestNaslovEl.textContent = "Greška pri učitavanju";
    vestClanakEl.innerHTML = `<p>Nije moguće učitati vest. <a href="./vesti.html">Nazad na vesti</a>.</p>`;
  }
}

document.addEventListener("DOMContentLoaded", ucitajDetaljVesti);