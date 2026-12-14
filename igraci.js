const igraciMreza = document.getElementById("igraciMreza");
const igraciBrojac = document.getElementById("igraciBrojac");
const igraciFilteri = document.getElementById("igraciFilteri");

const igracModal = document.getElementById("igracModal");
const zatvoriIgracModal = document.getElementById("zatvoriIgracModal");
const modalIgracIme = document.getElementById("modalIgracIme");
const modalIgracSlika = document.getElementById("modalIgracSlika");
const modalIgracGodine = document.getElementById("modalIgracGodine");
const modalIgracPozicija = document.getElementById("modalIgracPozicija");
const modalIgracZastava = document.getElementById("modalIgracZastava");
const modalIgracSekcije = document.getElementById("modalIgracSekcije");

const KATEGORIJE_POZICIJA = {
  Golmani: ["GK"],
  Odbrana: ["LWB", "LB", "CB", "RB", "RWB"],
  Vezni: ["RDM", "LDM", "CDM", "CM", "CAM", "RAM", "LAM"],
  Napad: ["LW", "LF", "ST", "CF", "RF", "RW"],
};

let sviIgraci = [];
let ukupnoPlanirano = 27;
let aktivnaKategorija = "Svi";

function uzmiPozicijeIgraca(igrac) {
  if (Array.isArray(igrac.pozicije) && igrac.pozicije.length) {
    return igrac.pozicije.map((p) => String(p).toUpperCase().trim());
  }
  if (igrac.pozicijaSkraceno) {
    return String(igrac.pozicijaSkraceno)
      .split("/")
      .map((p) => p.trim().toUpperCase())
      .filter(Boolean);
  }
  return [];
}

function igracOdgovaraKategoriji(igrac) {
  if (aktivnaKategorija === "Svi") return true;

  const pozicijeIgraca = uzmiPozicijeIgraca(igrac);
  const dozvoljene = KATEGORIJE_POZICIJA[aktivnaKategorija] || [];

  if (pozicijeIgraca.length > 0) {
    return pozicijeIgraca.some((poz) => dozvoljene.includes(poz));
  }

  return igrac.kategorija === aktivnaKategorija;
}

function prikaziSekciju(naslov, pasusi) {
  if (!Array.isArray(pasusi) || pasusi.length === 0) return "";
  return `
    <article class="igrac-sekcija-kutija">
      <h3>• ${naslov}</h3>
      ${pasusi.map((tekst) => `<p>${tekst}</p>`).join("")}
    </article>
  `;
}

function otvoriProfilIgraca(igrac) {
  if (!igracModal || !igrac) return;
  const pozicijeLista = uzmiPozicijeIgraca(igrac);

  if (modalIgracIme) {
    modalIgracIme.innerHTML = `${igrac.ime} <span>${igrac.broj}</span><br />${igrac.prezime}`;
  }
  if (modalIgracSlika) {
    modalIgracSlika.src = igrac.profilSlika || igrac.karticaSlika || "";
    modalIgracSlika.alt = `${igrac.ime} ${igrac.prezime}`;
  }
  if (modalIgracGodine) {
    modalIgracGodine.textContent = igrac.godine ?? "";
  }
  if (modalIgracPozicija) {
    modalIgracPozicija.textContent =
      igrac.glavnaPozicija ||
      igrac.pozicijaSkraceno ||
      pozicijeLista.join(" / ") ||
      igrac.kategorija ||
      "";
  }
  if (modalIgracZastava) {
    modalIgracZastava.src = igrac.zastava || "";
    modalIgracZastava.alt = igrac.drzavljanstvo || "Državljanstvo";
    modalIgracZastava.title = igrac.drzavljanstvo || "";
  }

  if (modalIgracSekcije) {
    modalIgracSekcije.innerHTML = [
      prikaziSekciju("Karijera", igrac.karijera),
      prikaziSekciju("Reprezentacija", igrac.reprezentacija),
      prikaziSekciju("Način igre", igrac.nacinIgre),
    ].join("");
  }

  igracModal.classList.add("otvoren");
}

function zatvoriProfilIgraca() {
  if (!igracModal) return;
  igracModal.classList.remove("otvoren");
}

function renderujIgrace() {
  if (!igraciMreza) return;

  const filtrirani = sviIgraci.filter(igracOdgovaraKategoriji);

  if (igraciBrojac) {
    igraciBrojac.textContent = `${filtrirani.length}/${ukupnoPlanirano}`;
  }

  igraciMreza.innerHTML = filtrirani
    .map(
      (igrac) => `
      <button
        type="button"
        class="igrac-kartica"
        data-id="${igrac.id}"
        aria-label="${igrac.ime} ${igrac.prezime}, broj ${igrac.broj}"
      >
        <img
          src="${igrac.karticaSlika}"
          alt="${igrac.ime} ${igrac.prezime}"
        />
        <div class="igrac-kartica-meta">
          <span>${igrac.ime} ${igrac.prezime}</span>
          <span>#${igrac.broj}</span>
        </div>
      </button>
    `
    )
    .join("");
}

async function ucitajBazuIgraca() {
  try {
    const odgovor = await fetch("./data/igraci.json", { cache: "no-store" });
    if (!odgovor.ok) return;
    const podaci = await odgovor.json();
    sviIgraci = Array.isArray(podaci.igraci) ? podaci.igraci : [];
    ukupnoPlanirano = podaci.ukupnoPlanirano || sviIgraci.length;
    renderujIgrace();
  } catch (greska) {
    console.error("Greška pri učitavanju ./data/igraci.json:", greska);
  }
}

if (igraciFilteri) {
  igraciFilteri.addEventListener("click", function (e) {
    const dugme = e.target.closest(".filter-btn");
    if (!dugme) return;

    igraciFilteri
      .querySelectorAll(".filter-btn")
      .forEach((b) => b.classList.remove("aktivna"));
    dugme.classList.add("aktivna");

    aktivnaKategorija = dugme.dataset.pozicija || "Svi";
    renderujIgrace();
  });
}

if (igraciMreza) {
  igraciMreza.addEventListener("click", function (e) {
    const kartica = e.target.closest(".igrac-kartica");
    if (!kartica) return;
    const izabrani = sviIgraci.find((item) => item.id === kartica.dataset.id);
    if (izabrani) {
      otvoriProfilIgraca(izabrani);
    }
  });
}

if (zatvoriIgracModal) {
  zatvoriIgracModal.addEventListener("click", zatvoriProfilIgraca);
}

if (igracModal) {
  igracModal.addEventListener("click", function (e) {
    if (e.target === igracModal) {
      zatvoriProfilIgraca();
    }
  });
}

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && igracModal?.classList.contains("otvoren")) {
    zatvoriProfilIgraca();
  }
});

document.addEventListener("DOMContentLoaded", ucitajBazuIgraca);