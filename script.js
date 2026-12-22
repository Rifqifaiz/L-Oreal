// Cadangan data lokal identik dengan data.json agar tetap berjalan
// saat index.html dibuka langsung lewat file:// tanpa server lokal maupun internet.
const FALLBACK_OBAT = [
  {
    "nama": "Isotretinoin",
    "untuk": "Jerawat berat",
    "laporan": 16561,
    "bahaya": false,
    "efek": [
      ["Kulit kering", 590],
      ["Bibir kering", 323],
      ["Ruam", 235],
      ["Radang bibir", 225],
      ["Rambut rontok", 202],
      ["Kulit sangat kering", 152]
    ]
  },
  {
    "nama": "Doksisiklin",
    "untuk": "Infeksi dan jerawat",
    "laporan": 74190,
    "bahaya": false,
    "efek": [
      ["Ruam", 4499],
      ["Gatal", 3177],
      ["Rambut rontok", 1973],
      ["Biduran", 1967],
      ["Lepuh", 1559],
      ["Kemerahan", 1192]
    ]
  },
  {
    "nama": "Kapesitabin",
    "untuk": "Kemoterapi minum",
    "laporan": 63676,
    "bahaya": false,
    "efek": [
      ["Sindrom tangan-kaki", 4450],
      ["Ruam", 1321],
      ["Kemerahan", 781],
      ["Kulit mengelupas", 719],
      ["Kulit kering", 610],
      ["Rambut rontok", 598]
    ]
  },
  {
    "nama": "Hidroklorotiazid",
    "untuk": "Darah tinggi",
    "laporan": 219068,
    "bahaya": true,
    "efek": [
      ["Gatal", 6637],
      ["Ruam", 5875],
      ["Rambut rontok", 3716],
      ["Kemerahan", 2800],
      ["Pembengkakan wajah", 2154],
      ["Biduran", 2108]
    ]
  },
  {
    "nama": "Karbamazepin",
    "untuk": "Epilepsi",
    "laporan": 38282,
    "bahaya": true,
    "efek": [
      ["Ruam", 1273],
      ["Gatal", 679],
      ["Sindrom Stevens-Johnson", 583],
      ["Nekrolisis epidermal toksik", 459],
      ["Kemerahan", 428]
    ]
  },
  {
    "nama": "Alopurinol",
    "untuk": "Asam urat",
    "laporan": 162751,
    "bahaya": true,
    "efek": [
      ["Ruam", 4529],
      ["Gatal", 3748],
      ["Kemerahan", 1838],
      ["Nekrolisis epidermal toksik", 1261]
    ]
  },
  {
    "nama": "Metformin",
    "untuk": "Diabetes tipe 2",
    "laporan": 439314,
    "bahaya": false,
    "efek": [
      ["Gatal", 8921],
      ["Ruam", 8674],
      ["Rambut rontok", 4746],
      ["Kemerahan", 3842],
      ["Biduran", 3562]
    ]
  },
  {
    "nama": "Tamoksifen",
    "untuk": "Kanker payudara",
    "laporan": 23025,
    "bahaya": false,
    "efek": [
      ["Rambut rontok", 1644],
      ["Ruam", 545],
      ["Tekstur rambut berubah", 502],
      ["Warna rambut berubah", 491],
      ["Gatal", 435]
    ]
  }
];

const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const formatAngka = (nilai) => new Intl.NumberFormat('id-ID').format(nilai);
const formatDesimal = (nilai, desimal) =>
  new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: desimal,
    maximumFractionDigits: desimal
  }).format(nilai);

async function muatDataObat() {
  try {
    const res = await fetch('./data.json');
    if (!res.ok) throw new Error('Gagal membaca data.json');
    return await res.json();
  } catch (_) {
    return FALLBACK_OBAT;
  }
}

// Animasi angka naik halus dengan kurva perlambatan elegan
function animasikanAngka(el, dari, ke, durasi, desimal, akhiran) {
  if (reduceMotion) {
    el.textContent = `${formatDesimal(ke, desimal)}${akhiran}`;
    return;
  }

  const mulai = performance.now();
  const langkah = (sekarang) => {
    const t = Math.min(1, (sekarang - mulai) / durasi);
    const eased = 1 - Math.pow(1 - t, 3.2);
    const nilai = dari + (ke - dari) * eased;
    el.textContent = `${formatDesimal(desimal === 0 ? Math.round(nilai) : nilai, desimal)}${akhiran}`;
    if (t < 1) {
      requestAnimationFrame(langkah);
    } else {
      el.textContent = `${formatDesimal(ke, desimal)}${akhiran}`;
    }
  };
  requestAnimationFrame(langkah);
}

// Interaksi kartu 28 sachet & cabang alur di Hero
function inisialisasiDiagramHero() {
  const rxFlow = document.getElementById('rxFlow');
  const nodeGuard = rxFlow ? rxFlow.querySelector('[data-branch="guard"]') : null;
  if (rxFlow && nodeGuard) {
    nodeGuard.addEventListener('mouseenter', () => rxFlow.classList.add('is-hover-guard'));
    nodeGuard.addEventListener('mouseleave', () => rxFlow.classList.remove('is-hover-guard'));
  }

  const grid = document.getElementById('sachetGrid');
  const counter = document.getElementById('sachetCounter');
  if (!grid || !counter) return;

  const tombolSachet = Array.from(grid.querySelectorAll('.rx-sachet'));
  let hariAktif = 3;
  let dikontrolPengguna = false;

  const setHariAktif = (hari) => {
    hariAktif = hari;
    const labelHari = String(hari).padStart(2, '0');
    counter.textContent = `Hari ${labelHari} dari 28 Sachet`;
    tombolSachet.forEach((btn) => {
      const d = Number(btn.dataset.day);
      btn.classList.toggle('is-filled', d <= hari);
      btn.classList.toggle('is-current', d === hari);
    });
  };

  tombolSachet.forEach((btn) => {
    btn.addEventListener('click', () => {
      dikontrolPengguna = true;
      setHariAktif(Number(btn.dataset.day));
    });
  });

  // Ritme harian bergerak pelan secara otomatis sebelum disentuh pengguna
  if (!reduceMotion) {
    setInterval(() => {
      if (dikontrolPengguna || document.hidden) return;
      const berikutnya = hariAktif >= 7 ? 1 : hariAktif + 1;
      setHariAktif(berikutnya);
    }, 2600);
  }
}

// Koreografi scroll halus: reveal, garis pembatas, hitungan angka, nav aktif, dan paralaks tipis
function inisialisasiScrollHalus() {
  const elemenReveal = document.querySelectorAll('.reveal');
  const bagianBergaris = document.querySelectorAll('.section--bordered');
  const angkaHitung = document.querySelectorAll('[data-count-to]');
  const barBukti = document.querySelectorAll('#proofChart .compare-bar__fill');
  const bilahProgres = document.getElementById('readingProgress');
  const benangScroll = document.getElementById('scrollThread');
  const tautanNav = Array.from(document.querySelectorAll('.topbar__nav a[data-nav]'));
  const bagianNav = tautanNav
    .map((a) => ({ link: a, section: document.getElementById(a.dataset.nav) }))
    .filter((item) => item.section);

  if ('IntersectionObserver' in window) {
    // Pastikan elemen yang sudah terlihat di layar awal langsung muncul berurutan
    const ungkapJikaTerlihat = () => {
      const batasBawah = window.innerHeight * 0.96;
      elemenReveal.forEach((el) => {
        if (el.classList.contains('is-visible')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < batasBawah) {
          const tunda = Number(el.dataset.delay || 0);
          setTimeout(() => el.classList.add('is-visible'), tunda);
        }
      });
    };

    // 1. Reveal elemen secara halus saat di-scroll
    const pengamatReveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const tunda = Number(entry.target.dataset.delay || 0);
            setTimeout(() => {
              entry.target.classList.add('is-visible');
            }, tunda);
            pengamatReveal.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    elemenReveal.forEach((el) => pengamatReveal.observe(el));
    ungkapJikaTerlihat();

    // 2. Garis pemisah tipis yang tergambar elegan dari kiri ke kanan
    const pengamatGaris = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-section-visible');
            pengamatGaris.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );
    bagianBergaris.forEach((sec) => pengamatGaris.observe(sec));

    // 3. Animasi angka utama saat terlihat
    const pengamatAngka = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const target = Number(el.dataset.countTo);
            const desimal = Number(el.dataset.countDecimals || 0);
            const akhiran = el.dataset.countSuffix || '';
            animasikanAngka(el, 0, target, 950, desimal, akhiran);
            pengamatAngka.unobserve(el);
          }
        });
      },
      { threshold: 0.35 }
    );
    angkaHitung.forEach((el) => pengamatAngka.observe(el));

    // 4. Batang perbandingan klinis 75% vs 42%
    const kartuBukti = document.getElementById('proofChart');
    if (kartuBukti) {
      const pengamatBukti = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              barBukti.forEach((bar, idx) => {
                setTimeout(() => {
                  bar.style.width = `${bar.dataset.width}%`;
                }, 140 + idx * 160);
              });
              pengamatBukti.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.3 }
      );
      pengamatBukti.observe(kartuBukti);
    }
  } else {
    elemenReveal.forEach((el) => el.classList.add('is-visible'));
    bagianBergaris.forEach((sec) => sec.classList.add('is-section-visible'));
    barBukti.forEach((bar) => {
      bar.style.width = `${bar.dataset.width}%`;
    });
  }

  // Paralaks mikro dengan interpolasi halus (lerp) di layar lebar — GPU transform saja
  const itemParalaks = Array.from(document.querySelectorAll('[data-parallax]')).map((el) => ({
    el,
    batas: Number(el.dataset.parallax || 12),
    saatIni: 0,
    target: 0
  }));
  let rafScroll = null;
  let rafParalaks = null;
  let sudahInisialisasiParalaks = false;

  const jalankanParalaks = () => {
    let masihBergerak = false;
    for (const item of itemParalaks) {
      const selisih = item.target - item.saatIni;
      if (Math.abs(selisih) > 0.05) {
        item.saatIni += selisih * 0.12;
        masihBergerak = true;
      } else {
        item.saatIni = item.target;
      }
      item.el.style.transform = `translate3d(0, ${item.saatIni.toFixed(2)}px, 0)`;
    }
    if (masihBergerak) {
      rafParalaks = requestAnimationFrame(jalankanParalaks);
    } else {
      rafParalaks = null;
    }
  };

  const perbaruiSaatScroll = () => {
    rafScroll = null;

    // Progres baca & benang emas di rel kiri mengikuti scroll
    const tinggiScroll = document.documentElement.scrollHeight - window.innerHeight;
    const rasio = tinggiScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / tinggiScroll)) : 0;
    if (bilahProgres) {
      bilahProgres.style.width = `${rasio * 100}%`;
    }
    if (benangScroll) {
      const jarakRel = Math.max(0, window.innerHeight - 150);
      const yBenang = 68 + rasio * jarakRel;
      benangScroll.style.transform = `translate3d(0, ${yBenang.toFixed(1)}px, 0)`;
    }

    // Penanda navigasi aktif sesuai bagian yang dibaca
    const titikBaca = window.scrollY + window.innerHeight * 0.32;
    let aktif = null;
    for (const item of bagianNav) {
      if (item.section.offsetTop <= titikBaca) {
        aktif = item.link;
      }
    }
    tautanNav.forEach((link) => link.classList.toggle('is-active', link === aktif));

    // Target paralaks halus hanya saat user scroll di layar lebar
    if (!reduceMotion && window.innerWidth > 960) {
      const tengahLayar = window.innerHeight / 2;
      itemParalaks.forEach((item) => {
        const rect = item.el.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > window.innerHeight + 120) return;
        const posisiBaru = ((rect.top + rect.height / 2 - tengahLayar) / window.innerHeight) * item.batas;
        item.target = posisiBaru;
        if (!sudahInisialisasiParalaks) {
          item.saatIni = posisiBaru;
          item.el.style.transform = `translate3d(0, ${item.saatIni.toFixed(2)}px, 0)`;
        }
      });
      if (sudahInisialisasiParalaks && !rafParalaks && itemParalaks.length) {
        rafParalaks = requestAnimationFrame(jalankanParalaks);
      }
      sudahInisialisasiParalaks = true;
    } else if (itemParalaks.length) {
      itemParalaks.forEach((item) => {
        item.saatIni = 0;
        item.target = 0;
        if (item.el.style.transform) item.el.style.transform = '';
      });
    }
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!rafScroll) rafScroll = requestAnimationFrame(perbaruiSaatScroll);
    },
    { passive: true }
  );
  window.addEventListener('resize', () => {
    if (!rafScroll) rafScroll = requestAnimationFrame(perbaruiSaatScroll);
  });
  perbaruiSaatScroll();
}

function inisialisasiDemo(daftarObat) {
  const wadahTombol = document.getElementById('drugPills');
  const elHead = document.querySelector('.demo__drug-head');
  const elNama = document.getElementById('drugName');
  const elUntuk = document.getElementById('drugPurpose');
  const elLaporan = document.getElementById('drugReports');
  const elBahayaWrap = document.getElementById('dangerAlertWrap');
  const elDaftarEfek = document.getElementById('effectList');

  if (!wadahTombol || !daftarObat.length) return;

  let indeksAktif = -1;
  let laporanTerakhir = 0;

  function pilihObat(indeks, awal = false) {
    indeksAktif = indeks;
    const obat = daftarObat[indeks];
    if (!obat) return;

    const semuaTombol = wadahTombol.querySelectorAll('.drug-pill');
    semuaTombol.forEach((tombol, i) => {
      const aktif = i === indeks;
      tombol.classList.toggle('is-active', aktif);
      tombol.setAttribute('aria-selected', aktif ? 'true' : 'false');
    });

    const terapkanKonten = () => {
      elUntuk.textContent = `Untuk: ${obat.untuk}`;
      elNama.textContent = obat.nama;

      if (awal || reduceMotion) {
        elLaporan.textContent = formatAngka(obat.laporan);
      } else {
        animasikanAngka(elLaporan, laporanTerakhir, obat.laporan, 420, 0, '');
      }
      laporanTerakhir = obat.laporan;

      // Peringatan merah membuka/menutup halus HANYA bila bahaya: true
      if (elBahayaWrap) {
        elBahayaWrap.classList.toggle('is-open', Boolean(obat.bahaya));
        elBahayaWrap.setAttribute('aria-hidden', obat.bahaya ? 'false' : 'true');
      }

      const nilaiMaks = Math.max(...obat.efek.map((item) => item[1]), 1);
      elDaftarEfek.innerHTML = '';
      const barisBaru = [];

      obat.efek.forEach(([namaEfek, jumlah]) => {
        const persen = Math.max(4, Math.round((jumlah / nilaiMaks) * 100));

        const row = document.createElement('div');
        row.className = 'effect-row';

        const meta = document.createElement('div');
        meta.className = 'effect-row__meta';

        const spanNama = document.createElement('span');
        spanNama.className = 'effect-row__name';
        spanNama.textContent = namaEfek;

        const spanJumlah = document.createElement('span');
        spanJumlah.className = 'effect-row__count';
        spanJumlah.textContent = formatAngka(jumlah);

        meta.appendChild(spanNama);
        meta.appendChild(spanJumlah);

        const track = document.createElement('div');
        track.className = 'effect-row__track';

        const bar = document.createElement('div');
        bar.className = 'effect-row__bar';
        track.appendChild(bar);

        row.appendChild(meta);
        row.appendChild(track);
        elDaftarEfek.appendChild(row);

        barisBaru.push({ bar, persen });
      });

      void elDaftarEfek.offsetWidth;
      barisBaru.forEach(({ bar, persen }, idx) => {
        setTimeout(() => {
          bar.style.width = `${persen}%`;
        }, 24 + idx * 42);
      });
    };

    if (!awal && elHead && !reduceMotion) {
      elHead.classList.add('is-switching');
      setTimeout(() => {
        terapkanKonten();
        elHead.classList.remove('is-switching');
      }, 130);
    } else {
      terapkanKonten();
    }
  }

  wadahTombol.innerHTML = '';
  daftarObat.forEach((obat, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'drug-pill';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    btn.textContent = obat.nama;
    btn.addEventListener('click', () => {
      if (indeksAktif !== i) {
        pilihObat(i, false);
      }
    });
    wadahTombol.appendChild(btn);
  });

  const paramObat = new URLSearchParams(window.location.search).get('obat');
  const indeksAwal = paramObat
    ? Math.max(0, daftarObat.findIndex((o) => o.nama.toLowerCase() === paramObat.toLowerCase()))
    : 0;
  pilihObat(indeksAwal, true);
}

document.addEventListener('DOMContentLoaded', async () => {
  inisialisasiDiagramHero();
  inisialisasiScrollHalus();
  const daftarObat = await muatDataObat();
  inisialisasiDemo(daftarObat);
});
