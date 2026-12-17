const istaknutaVestEl = document.getElementById("istaknutaVest");
const vestiListaOkvirEl = document.getElementById("vestiListaOkvir");

const vestModal = document.getElementById("vestModal");
const zatvoriVestModal = document.getElementById("zatvoriVestModal");
const vestModalBaner = document.getElementById("vestModalBaner");
const vestModalNaslov = document.getElementById("vestModalNaslov");
const vestModalSadrzaj = document.getElementById("vestModalSadrzaj");

let sveVesti = [];

function renderujIstaknutuVest(istaknuta) {
  if (!istaknutaVestEl || !istaknuta) return;
  istaknutaVestEl.innerHTML = `
    <div class="istaknuta-vest-slika">
      <img src="${istaknuta.slika}" alt="${istaknuta.naslov}" />
    </div>
    <div class="istaknuta-vest-tekst">
      <div>
        <h2>${istaknuta.naslov}</h2>
        <div class="vest-linija"></div>
        <p>${istaknuta.kratakOpis}</p>
      </div>
      <time datetime="${istaknuta.datetime || ""}">${istaknuta.datum || ""}</time>
    </div>
  `;
}

function renderujListuVesti(vesti) {
  if (!vestiListaOkvirEl) return;
  vestiListaOkvirEl.innerHTML = vesti
    .map(
      (vest) => `
      <article class="vest-stavka">
        <div class="vest-stavka-slika">
          <img src="${vest.slika}" alt="${vest.naslov}" />
        </div>
        <div class="vest-stavka-tekst">
          <div>
            <h3>${vest.naslov}</h3>
            <div class="vest-linija"></div>
            <p>${vest.kratakOpis}</p>
          </div>
          <div class="vest-stavka-dno">
            <a href="#" class="btn-opsirnije" data-vest-id="${vest.id}">Više</a>
            <time datetime="${vest.datetime || ""}">${vest.datum || ""}</time>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

function otvoriVestModal(vestId) {
  if (!vestModal) return;
  const vest = sveVesti.find((item) => item.id === vestId);
  if (!vest) return;

  const banerSlika = vest.banerSlika || vest.slika || "./slike/vest_glavna.png";
  const pasusiHtml = Array.isArray(vest.pasusi)
    ? vest.pasusi.map((p) => `<p>${p}</p>`).join("")
    : `<p>${vest.kratakOpis || ""}</p>`;

  const citatHtml = vest.citat ? `<blockquote>„${vest.citat}“</blockquote>` : "";
  const unutrasnjaSlikaHtml = vest.unutrasnjaSlika
    ? `<img class="vest-unutrasnja-slika" src="${vest.unutrasnjaSlika}" alt="${vest.naslov}" />`
    : "";

  const detaljiHtml =
    Array.isArray(vest.detaljiUtakmice) && vest.detaljiUtakmice.length
      ? `<div class="vest-modal-meta">${vest.detaljiUtakmice
          .map((red) => `<p><strong>${red}</strong></p>`)
          .join("")}</div>`
      : "";

  const prethodniHtml = vest.prethodni
    ? `<div class="vest-modal-prethodni">Prethodni:<br />${vest.prethodni}</div>`
    : "";

  if (vestModalBaner) {
    vestModalBaner.style.backgroundImage = `url("${banerSlika}")`;
  }
  if (vestModalNaslov) {
    vestModalNaslov.textContent = vest.naslov;
  }
  if (vestModalSadrzaj) {
    vestModalSadrzaj.innerHTML = `
      <h3>• ${vest.naslov}</h3>
      ${pasusiHtml}
      ${citatHtml}
      ${unutrasnjaSlikaHtml}
      ${detaljiHtml}
      ${prethodniHtml}
    `;
  }

  vestModal.classList.add("otvoren");
  document.body.style.overflow = "hidden";
}

function zatvoriVest() {
  if (!vestModal) return;
  vestModal.classList.remove("otvoren");
  document.body.style.overflow = "";
}

async function ucitajVesti() {
  try {
    const res = await fetch("./data/vesti.json", { cache: "no-store" });
    if (!res.ok) return;
    const podaci = await res.json();

    renderujIstaknutuVest(podaci.istaknuta);
    sveVesti = Array.isArray(podaci.vesti) ? podaci.vesti : [];
    renderujListuVesti(sveVesti);
  } catch (err) {
    console.error("Greška pri učitavanju ./data/vesti.json:", err);
  }
}

if (vestiListaOkvirEl) {
  vestiListaOkvirEl.addEventListener("click", function (e) {
    const dugme = e.target.closest(".btn-opsirnije");
    if (!dugme) return;
    e.preventDefault();
    otvoriVestModal(dugme.dataset.vestId);
  });
}

if (zatvoriVestModal) {
  zatvoriVestModal.addEventListener("click", zatvoriVest);
}

if (vestModal) {
  vestModal.addEventListener("click", function (e) {
    if (e.target === vestModal) zatvoriVest();
  });
}

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && vestModal?.classList.contains("otvoren")) {
    zatvoriVest();
  }
});

document.addEventListener("DOMContentLoaded", ucitajVesti);