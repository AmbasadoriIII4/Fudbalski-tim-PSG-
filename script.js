const navbar = document.getElementById("navbar");
const searchContainer = document.getElementById("searchContainer");
const searchInput = document.getElementById("pretraga");
const searchToggle = document.getElementById("searchToggle");

/* 3. FRAME 10: MODAL KORPA */

const korpaModal = document.getElementById("korpaModal");
const korpaLista = document.getElementById("korpaLista");
const korpaUkupnaCena = document.getElementById("korpaUkupnaCena");
const idiNaCheckout = document.getElementById("idiNaCheckout");
const zatvoriKorpaModal = document.getElementById("zatvoriKorpaModal");
const dresMinijature = document.getElementById("dresMinijature");

/* 4. FRAME 11: LOGIKA ZA CHECKOUT.HTML */

const checkoutForma = document.getElementById("checkoutForma");
const checkoutStavke = document.getElementById("checkoutStavke");
const checkoutUkupnaCena = document.getElementById("checkoutUkupnaCena");
const checkoutPotvrda = document.getElementById("checkoutPotvrda");
const potvrdaDetalji = document.getElementById("potvrdaDetalji");

  // NAVBAR KORPA BROJAČ I RIDAJREKTER
  
  const navbarKorpaBtn = document.getElementById("navbarKorpaBtn");
  const navbarKorpaBrojac = document.getElementById("navbarKorpaBrojac");

let lastScrollY = window.scrollY;
let hideTimer;

function updateNavbar() {
  const currentScrollY = window.scrollY;

  clearTimeout(hideTimer);

  if (currentScrollY <= 0 || currentScrollY < lastScrollY) {
    // Show navbar when scrolling up or at the top
    navbar.classList.remove(
      "navbar-hidden",
      "navbar-red-hidden",
      "navbar-border-hidden"
    );
  } else if (currentScrollY > lastScrollY) {
    // Step 1: Hide the blue border
    navbar.classList.add("navbar-border-hidden");

    // Step 2: Fade out the red background and contents
    hideTimer = setTimeout(() => {
      navbar.classList.add("navbar-red-hidden");

      // Step 3: Slide the navbar away
      hideTimer = setTimeout(() => {
        navbar.classList.add("navbar-hidden");
      }, 300);
    }, 300);
  }

  lastScrollY = currentScrollY;
}

window.addEventListener("scroll", updateNavbar, {
  passive: true
});

updateNavbar();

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

const scrollTopBtn = document.getElementById("nazadNaVrh");
if (scrollTopBtn) {
  scrollTopBtn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// Interakcija na stranici Prodavnica
const sopPretraga = document.getElementById("sopPretraga");
const dresKartice = document.querySelectorAll(".dres-kartica");

const detaljNaziv = document.getElementById("detaljNaziv");
const detaljCena = document.getElementById("detaljCena");
const detaljGlavnaSlika = document.getElementById("detaljGlavnaSlika");
const korpaPoruka = document.getElementById("korpaPoruka");

if (sopPretraga && dresKartice.length) {
  sopPretraga.addEventListener("input", function () {
    const upit = this.value.trim().toLowerCase();
    dresKartice.forEach((kartica) => {
      const tekst = kartica.textContent.toLowerCase();
      kartica.style.display = tekst.includes(upit) ? "" : "none";
    });
  });
}

document.querySelectorAll(".dres-kartica .btn-kupi").forEach((btn) => {
  btn.addEventListener("click", function () {
    const kartica = this.closest(".dres-kartica");
    if (!kartica) return;
    if (detaljNaziv) detaljNaziv.textContent = kartica.dataset.punNaziv;
    if (detaljCena) detaljCena.textContent = "Cena: " + kartica.dataset.cena;
    if (detaljGlavnaSlika) detaljGlavnaSlika.src = kartica.dataset.slika;
    if (korpaPoruka) korpaPoruka.textContent = "";
    document.getElementById("dresDetalj")?.scrollIntoView({ behavior: "smooth" });
  });
});

document.querySelectorAll(".minijatura-btn").forEach((btn) => {
  btn.addEventListener("click", function () {
    document
      .querySelectorAll(".minijatura-btn")
      .forEach((b) => b.classList.remove("aktivna"));
    this.classList.add("aktivna");
    if (detaljGlavnaSlika && this.dataset.img) {
      detaljGlavnaSlika.src = this.dataset.img;
    }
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

const dodajUKorpuBtn = document.getElementById("dodajUKorpu");
if (dodajUKorpuBtn && korpaPoruka) {
  dodajUKorpuBtn.addEventListener("click", function () {
    const pol =
      document.querySelector("#polOpcije .opcija-btn.aktivna")?.textContent ||
      "MUŠKO";
    const velicina =
      document.querySelector("#velicinaOpcije .opcija-btn.aktivna")
        ?.textContent || "M";
    const naziv = detaljNaziv?.textContent || "Dres";
    korpaPoruka.textContent = `Dodato u korpu: ${naziv} (${pol}, veličina ${velicina}).`;
  });
}

/* Dodati za prodavnicu da može da se izabere koji god artikl i da se doda lepo u korpicu kroz if i addEventListener i tako ta čuda :) */

/* Progamersko društvo, nema nam spasa. Više ne znam ni šta pišem, samo pišem da bih nešto napisao. Svaka solucija kako radi i šta radi...na to nemam nikakav odgovor - Mogger */

const KORPA_KLJUC = "fkrn_korpa_v1";
const DOSTAVA_CENA = 300;

function ucitajKorpu() {
  try {
    return JSON.parse(localStorage.getItem(KORPA_KLJUC)) || [];
  } catch (e) {
    return [];
  }
}

function sacuvajKorpu(korpa) {
  localStorage.setItem(KORPA_KLJUC, JSON.stringify(korpa));
}

function formatirajRSD(iznos) {
  return iznos.toLocaleString("sr-RS") + " RSD";
}

/* 1. PRETRAGA PROIZVODA */

if (sopPretraga && dresKartice.length) {
  sopPretraga.addEventListener("input", function () {
    const upit = this.value.trim().toLowerCase();
    dresKartice.forEach((kartica) => {
      const tekst = kartica.textContent.toLowerCase();
      kartica.style.display = tekst.includes(upit) ? "" : "none";
    });
  });
}

/* 2. PROMENA PROIZVODA I MINIJATURA (ZELENO ZAOKRUŽENI DEO) */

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
      ? kartica.dataset.minijature.split("|").map((s) => s.trim()).filter(Boolean)
      : [glavnaSlika];

    postaviMinijature(siroveMinijature);

    if (detaljGlavnaSlika && glavnaSlika) {
      detaljGlavnaSlika.src = glavnaSlika;
      detaljGlavnaSlika.alt = punNaziv;
    }

    document.getElementById("dresDetalj")?.scrollIntoView({ behavior: "smooth" });
  });
});

/* IZBOR POLA I VELIČINE */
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

/* 3. FRAME 10: MODAL KORPA */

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
    const naziv = detaljNaziv?.textContent.trim() || "FK Radnički Niš 26/27 - Treći dres";
    const id = detaljNaziv?.dataset.id || naziv;
    const cena = parseInt(detaljNaziv?.dataset.cena, 10) || 3499;
    const slika = detaljGlavnaSlika?.getAttribute("src") || "./slike/shopee/Rectangle 130.png";
    const pol =
      document.querySelector("#polOpcije .opcija-btn.aktivna")?.textContent.trim() ||
      "MUŠKO";
    const velicina =
      document.querySelector("#velicinaOpcije .opcija-btn.aktivna")?.textContent.trim() ||
      "M";

    const korpa = ucitajKorpu();
    const postojeci = korpa.find(
      (item) => item.id === id && item.pol === pol && item.velicina === velicina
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

/* 4. FRAME 11: LOGIKA ZA CHECKOUT.HTML */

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
    checkoutUkupnaCena.textContent = "Ukupna cena " + formatirajRSD(ukupnoSaDostavom);
    
    checkoutForma.addEventListener("submit", function (e) {
      e.preventDefault();
      const ime = document.getElementById("kupacIme")?.value.trim() || "";
      const prezime = document.getElementById("kupacPrezime")?.value.trim() || "";
      const adresa = document.getElementById("kupacAdresa")?.value.trim() || "";
      const grad = document.getElementById("kupacGrad")?.value.trim() || "";
      
      localStorage.removeItem(KORPA_KLJUC);
      checkoutForma.hidden = true;
      if (checkoutPotvrda) checkoutPotvrda.hidden = false;
      if (potvrdaDetalji) {
        potvrdaDetalji.textContent = `Hvala ${ime} ${prezime}! Paket za adresu ${adresa}, ${grad} (ukupno ${formatirajRSD(
          ukupnoSaDostavom
        )}, plaćanje pouzećem) biće isporučen za 1–3 radna dana.`;
      }
    });
  }
  
  // NAVBAR KORPA BROJAČ I RIDAJREKTER
  
  function azurirajBrojacKorpe() {
    if (!navbarKorpaBrojac) return;
    const korpa = ucitajKorpu();
    const ukupnoKomada = korpa.reduce((suma, stavka) => suma + stavka.kolicina, 0);
    navbarKorpaBrojac.textContent = `(${ukupnoKomada})`;
  }
  
  if (navbarKorpaBtn) {
    navbarKorpaBtn.addEventListener("click", function (e) {
      // Ako postoji modal korpe na trenutnoj stranici, otvori ga
      if (typeof otvoriKorpu === "function" && document.getElementById("korpaModal")) {
        e.preventDefault();
        otvoriKorpu();
      } else {
        // Ako si na drugoj stranici (npr. vesti.html ili istorija.html), vodi na prodavnicu
        this.setAttribute("href", "./prodavnica.html?korpa=1");
      }
    });
  }
  
document.addEventListener("DOMContentLoaded", function () {
  if (window.location.hash === "#korpa" && typeof otvoriKorpu === "function") {
    otvoriKorpu();
  }
});

  // Pozovi pri učitavanju stranice i svaki put kad se korpa promeni
  azurirajBrojacKorpe();