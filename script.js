const KORPA_KLJUC = "fkrn_korpa_v1";
const DOSTAVA_CENA = 300;

/* POMOĆNE FUNKCIJE ZA KORPU */
function ucitajKorpu() {
  try {
    return JSON.parse(localStorage.getItem(KORPA_KLJUC)) || [];
  } catch (e) {
    return [];
  }
}

function azurirajBrojacKorpe() {
  const brojac = document.getElementById("navbarKorpaBrojac");
  if (!brojac) return;
  const korpa = ucitajKorpu();
  const ukupnoKomada = korpa.reduce(
    (suma, stavka) => suma + (Number(stavka.kolicina) || 1),
    0
  );
  brojac.textContent = `(${ukupnoKomada})`;
}

function sacuvajKorpu(korpa) {
  localStorage.setItem(KORPA_KLJUC, JSON.stringify(korpa));
  azurirajBrojacKorpe();
}

function formatirajRSD(iznos) {
  return iznos.toLocaleString("sr-RS") + " RSD";
}

/* NAVBAR I PRETRAGA */
const navbar = document.getElementById("navbar");
const searchContainer = document.getElementById("searchContainer");
const searchInput = document.getElementById("pretraga");
const searchToggle = document.getElementById("searchToggle");
const navbarKorpaBtn = document.getElementById("navbarKorpaBtn");

let lastScrollY = window.scrollY;
let hideTimer;

function updateNavbar() {
  if (!navbar) return;
  const currentScrollY = window.scrollY;

  clearTimeout(hideTimer);

  if (currentScrollY <= 0 || currentScrollY < lastScrollY) {
    navbar.classList.remove(
      "navbar-hidden",
      "navbar-red-hidden",
      "navbar-border-hidden"
    );
  } else if (currentScrollY > lastScrollY) {
    navbar.classList.add("navbar-border-hidden");

    hideTimer = setTimeout(() => {
      navbar.classList.add("navbar-red-hidden");

      hideTimer = setTimeout(() => {
        navbar.classList.add("navbar-hidden");
      }, 300);
    }, 300);
  }

  lastScrollY = currentScrollY;
}

if (navbar) {
  window.addEventListener("scroll", updateNavbar, { passive: true });
  updateNavbar();
}

if (searchToggle && searchContainer && searchInput) {
  searchToggle.addEventListener("click", function () {
    const isOpen = searchContainer.classList.toggle("active");

    searchToggle.setAttribute("aria-expanded", isOpen);
    searchToggle.setAttribute(
      "aria-label",
      isOpen ? "Zatvori pretragu" : "Otvori pretragu"
    );

    if (isOpen) {
      searchInput.focus();
    } else {
      searchInput.value = "";
    }
  });

  searchInput.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      searchContainer.classList.remove("active");
      searchToggle.setAttribute("aria-expanded", "false");
      searchToggle.setAttribute("aria-label", "Otvori pretragu");
      searchToggle.focus();
    }

    if (event.key === "Enter") {
      const query = searchInput.value.trim();
      if (query !== "") {
        window.find(query);
      }
    }
  });
}

/* DUGME NAZAD NA VRH */
const scrollTopBtn = document.getElementById("nazadNaVrh");
if (scrollTopBtn) {
  scrollTopBtn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* PRODAVNICA: PRETRAGA, PRIKAZ ARTIKLA I MINIJATURE */
const sopPretraga = document.getElementById("sopPretraga");
const dresKartice = document.querySelectorAll(".dres-kartica");
const detaljNaziv = document.getElementById("detaljNaziv");
const detaljCena = document.getElementById("detaljCena");
const detaljGlavnaSlika = document.getElementById("detaljGlavnaSlika");
const dresMinijature = document.getElementById("dresMinijature");
const dodajUKorpuBtn = document.getElementById("dodajUKorpu");

if (sopPretraga && dresKartice.length) {
  sopPretraga.addEventListener("input", function () {
    const upit = this.value.trim().toLowerCase();
    dresKartice.forEach((kartica) => {
      const tekst = kartica.textContent.toLowerCase();
      kartica.style.display = tekst.includes(upit) ? "" : "none";
    });
  });
}

function poveziMinijature() {
  if (!dresMinijature) return;
  const dugmad = dresMinijature.querySelectorAll(".minijatura-btn");
  dugmad.forEach((btn) => {
    btn.addEventListener("click", function () {
      dugmad.forEach((b) => b.classList.remove("aktivna"));
      this.classList.add("aktivna");
      if (detaljGlavnaSlika && this.dataset.img) {
        detaljGlavnaSlika.src = this.dataset.img;
      }
    });
  });
}

function postaviMinijature(listaSlika) {
  if (!dresMinijature || !listaSlika.length) return;
  dresMinijature.innerHTML = listaSlika
    .map(
      (putanja, indeks) => `
      <button
        type="button"
        class="minijatura-btn ${indeks === 0 ? "aktivna" : ""}"
        data-img="${putanja}"
      >
        <img src="${putanja}" alt="Pogled ${indeks + 1}" />
      </button>
    `
    )
    .join("");

  if (detaljGlavnaSlika) {
    detaljGlavnaSlika.src = listaSlika[0];
  }
  poveziMinijature();
}

poveziMinijature();

document.querySelectorAll(".dres-kartica .btn-kupi").forEach((btn) => {
  btn.addEventListener("click", function () {
    const kartica = this.closest(".dres-kartica");
    if (!kartica) return;

    const punNaziv = kartica.dataset.punNaziv || kartica.dataset.naziv;
    const cenaBroj = parseInt(kartica.dataset.cena, 10) || 0;
    const cenaTekst = kartica.dataset.cenaTekst || formatirajRSD(cenaBroj);
    const glavnaSlika = kartica.dataset.slika || "";

    if (detaljNaziv) {
      detaljNaziv.textContent = punNaziv;
      detaljNaziv.dataset.id = kartica.dataset.id || punNaziv;
      detaljNaziv.dataset.cena = String(cenaBroj);
    }

    if (detaljCena) {
      detaljCena.textContent = "Cena: " + cenaTekst;
    }

    const siroveMinijature = kartica.dataset.minijature
      ? kartica.dataset.minijature
          .split("|")
          .map((s) => s.trim())
          .filter(Boolean)
      : [glavnaSlika];

    postaviMinijature(siroveMinijature);

    if (detaljGlavnaSlika && glavnaSlika) {
      detaljGlavnaSlika.src = glavnaSlika;
      detaljGlavnaSlika.alt = punNaziv;
    }

    document.getElementById("dresDetalj")?.scrollIntoView({ behavior: "smooth" });
  });
});

["#polOpcije .opcija-btn", "#velicinaOpcije .opcija-btn"].forEach((selektor) => {
  document.querySelectorAll(selektor).forEach((btn) => {
    btn.addEventListener("click", function () {
      this.parentElement
        .querySelectorAll(".opcija-btn")
        .forEach((b) => b.classList.remove("aktivna"));
      this.classList.add("aktivna");
    });
  });
});

/* FRAME 10: MODAL KORPA */
const korpaModal = document.getElementById("korpaModal");
const korpaLista = document.getElementById("korpaLista");
const korpaUkupnaCena = document.getElementById("korpaUkupnaCena");
const idiNaCheckout = document.getElementById("idiNaCheckout");
const zatvoriKorpaModal = document.getElementById("zatvoriKorpaModal");

function osveziPrikazKorpe() {
  if (!korpaLista || !korpaUkupnaCena) return;
  const korpa = ucitajKorpu();

  if (korpa.length === 0) {
    korpaLista.innerHTML = `<p class="korpa-prazna">Vaša korpa je trenutno prazna.</p>`;
    korpaUkupnaCena.textContent = "Cena 0 RSD";
    if (idiNaCheckout) idiNaCheckout.classList.add("onemoguceno");
    return;
  }

  if (idiNaCheckout) idiNaCheckout.classList.remove("onemoguceno");

  let ukupno = 0;
  korpaLista.innerHTML = korpa
    .map((stavka, indeks) => {
      const medjuzbir = stavka.cena * stavka.kolicina;
      ukupno += medjuzbir;
      return `
        <div class="korpa-stavka" data-indeks="${indeks}">
          <div class="korpa-stavka-slika">
            <img src="${stavka.slika}" alt="${stavka.naziv}" />
          </div>
          <div class="korpa-stavka-detalji">
            <h3>${stavka.naziv}</h3>
            <p class="korpa-stavka-varijanta">${stavka.pol} / Veličina: ${stavka.velicina}</p>
            <div class="korpa-kontrole">
              <div class="kolicina-kutija">
                <button type="button" class="kolicina-btn btn-minus" aria-label="Smanji količinu">-</button>
                <span class="kolicina-vrednost">${stavka.kolicina}</span>
                <button type="button" class="kolicina-btn btn-plus" aria-label="Povećaj količinu">+</button>
              </div>
              <button type="button" class="korpa-obrisi-btn" aria-label="Ukloni proizvod" title="Ukloni">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                  <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                </svg>
              </button>
            </div>
          </div>
          <div class="korpa-stavka-cena">${formatirajRSD(medjuzbir)}</div>
        </div>
      `;
    })
    .join("");

  korpaUkupnaCena.textContent = "Cena " + formatirajRSD(ukupno);
}

function otvoriKorpu() {
  if (!korpaModal) return;
  osveziPrikazKorpe();
  korpaModal.classList.add("otvoren");
}

function zatvoriKorpu() {
  if (!korpaModal) return;
  korpaModal.classList.remove("otvoren");
}

if (dodajUKorpuBtn) {
  dodajUKorpuBtn.addEventListener("click", function () {
    const naziv =
      detaljNaziv?.textContent.trim() || "FK Radnički Niš 26/27 - Treći dres";
    const id = detaljNaziv?.dataset.id || naziv;
    const cena = parseInt(detaljNaziv?.dataset.cena, 10) || 3499;
    const slika =
      detaljGlavnaSlika?.getAttribute("src") ||
      "./slike/shopee/Rectangle 130.png";
    const pol =
      document
        .querySelector("#polOpcije .opcija-btn.aktivna")
        ?.textContent.trim() || "MUŠKO";
    const velicina =
      document
        .querySelector("#velicinaOpcije .opcija-btn.aktivna")
        ?.textContent.trim() || "M";

    const korpa = ucitajKorpu();
    const postojeci = korpa.find(
      (item) =>
        item.id === id && item.pol === pol && item.velicina === velicina
    );

    if (postojeci) {
      postojeci.kolicina += 1;
    } else {
      korpa.push({
        id,
        naziv,
        cena,
        slika,
        pol,
        velicina,
        kolicina: 1,
      });
    }

    sacuvajKorpu(korpa);
    otvoriKorpu();
  });
}

if (korpaLista) {
  korpaLista.addEventListener("click", function (e) {
    const stavkaEl = e.target.closest(".korpa-stavka");
    if (!stavkaEl) return;
    const indeks = parseInt(stavkaEl.dataset.indeks, 10);
    const korpa = ucitajKorpu();
    if (!korpa[indeks]) return;

    if (e.target.closest(".btn-plus")) {
      korpa[indeks].kolicina += 1;
      sacuvajKorpu(korpa);
      osveziPrikazKorpe();
    } else if (e.target.closest(".btn-minus")) {
      if (korpa[indeks].kolicina > 1) {
        korpa[indeks].kolicina -= 1;
      } else {
        korpa.splice(indeks, 1);
      }
      sacuvajKorpu(korpa);
      osveziPrikazKorpe();
    } else if (e.target.closest(".korpa-obrisi-btn")) {
      korpa.splice(indeks, 1);
      sacuvajKorpu(korpa);
      osveziPrikazKorpe();
    }
  });
}

if (zatvoriKorpaModal) {
  zatvoriKorpaModal.addEventListener("click", zatvoriKorpu);
}

if (korpaModal) {
  korpaModal.addEventListener("click", function (e) {
    if (e.target === korpaModal) zatvoriKorpu();
  });
}

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && korpaModal?.classList.contains("otvoren")) {
    zatvoriKorpu();
  }
});

/* FRAME 11: LOGIKA ZA CHECKOUT.HTML */
const checkoutForma = document.getElementById("checkoutForma");
const checkoutStavke = document.getElementById("checkoutStavke");
const checkoutUkupnaCena = document.getElementById("checkoutUkupnaCena");
const checkoutPotvrda = document.getElementById("checkoutPotvrda");
const potvrdaDetalji = document.getElementById("potvrdaDetalji");

if (checkoutForma && checkoutUkupnaCena) {
  const korpa = ucitajKorpu();
  let zbirArtikala = 0;

  if (checkoutStavke) {
    checkoutStavke.innerHTML = korpa
      .map((item) => {
        const sub = item.cena * item.kolicina;
        zbirArtikala += sub;
        return `
          <div class="checkout-stavka-red">
            <span>${item.naziv} (${item.pol}, ${item.velicina}) &times; ${item.kolicina}</span>
            <span>${formatirajRSD(sub)}</span>
          </div>
        `;
      })
      .join("");
  }

  const ukupnoSaDostavom = zbirArtikala + (korpa.length ? DOSTAVA_CENA : 0);
  checkoutUkupnaCena.textContent =
    "Ukupna cena " + formatirajRSD(ukupnoSaDostavom);

  checkoutForma.addEventListener("submit", function (e) {
    e.preventDefault();
    const ime = document.getElementById("kupacIme")?.value.trim() || "";
    const prezime = document.getElementById("kupacPrezime")?.value.trim() || "";
    const adresa = document.getElementById("kupacAdresa")?.value.trim() || "";
    const grad = document.getElementById("kupacGrad")?.value.trim() || "";

    sacuvajKorpu([]);
    localStorage.removeItem(KORPA_KLJUC);
    azurirajBrojacKorpe();

    checkoutForma.hidden = true;
    if (checkoutPotvrda) checkoutPotvrda.hidden = false;
    if (potvrdaDetalji) {
      potvrdaDetalji.textContent = `Hvala ${ime} ${prezime}! Paket za adresu ${adresa}, ${grad} (ukupno ${formatirajRSD(
        ukupnoSaDostavom
      )}, plaćanje pouzećem) biće isporučen za 1–3 radna dana.`;
    }
  });
}

/* NAVBAR KORPA LINK I INICIJALIZACIJA */
if (navbarKorpaBtn) {
  navbarKorpaBtn.addEventListener("click", function (e) {
    if (korpaModal && typeof otvoriKorpu === "function") {
      e.preventDefault();
      otvoriKorpu();
    } else {
      this.setAttribute("href", "./prodavnica.html#korpa");
    }
  });
}

document.addEventListener("DOMContentLoaded", function () {
  azurirajBrojacKorpe();
  const parametri = new URLSearchParams(window.location.search);
  if (
    (window.location.hash === "#korpa" || parametri.get("korpa") === "1") &&
    korpaModal
  ) {
    otvoriKorpu();
  }
});

azurirajBrojacKorpe();