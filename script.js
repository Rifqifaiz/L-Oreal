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

const formatAngka = (nilai) => new Intl.NumberFormat('id-ID').format(nilai);

async function muatDataObat() {
  try {
    const res = await fetch('./data.json');
    if (!res.ok) throw new Error('Gagal membaca data.json');
    return await res.json();
  } catch (_) {
    return FALLBACK_OBAT;
  }
}

function inisialisasiScrollHalus() {
  const elemenReveal = document.querySelectorAll('.reveal');
  const barBukti = document.querySelectorAll('#proofChart .compare-bar__fill');
  const bilahProgres = document.getElementById('readingProgress');

  if ('IntersectionObserver' in window) {
    const pengamat = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const tunda = Number(entry.target.dataset.delay || 0);
            setTimeout(() => {
              entry.target.classList.add('is-visible');
            }, tunda);
            pengamat.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );

    elemenReveal.forEach((el) => pengamat.observe(el));

    const kartuBukti = document.getElementById('proofChart');
    if (kartuBukti) {
      const pengamatBukti = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              barBukti.forEach((bar, idx) => {
                setTimeout(() => {
                  bar.style.width = `${bar.dataset.width}%`;
                }, 140 + idx * 140);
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
    barBukti.forEach((bar) => {
      bar.style.width = `${bar.dataset.width}%`;
    });
  }

  const perbaruiProgres = () => {
    if (!bilahProgres) return;
    const tinggiScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (tinggiScroll <= 0) {
      bilahProgres.style.width = '0%';
      return;
    }
    const persen = Math.min(100, Math.max(0, (window.scrollY / tinggiScroll) * 100));
    bilahProgres.style.width = `${persen}%`;
  };

  window.addEventListener('scroll', perbaruiProgres, { passive: true });
  perbaruiProgres();
}

function inisialisasiDemo(daftarObat) {
  const wadahTombol = document.getElementById('drugPills');
  const elNama = document.getElementById('drugName');
  const elUntuk = document.getElementById('drugPurpose');
  const elLaporan = document.getElementById('drugReports');
  const elBahaya = document.getElementById('dangerAlert');
  const elDaftarEfek = document.getElementById('effectList');

  if (!wadahTombol || !daftarObat.length) return;

  let indeksAktif = 0;

  function pilihObat(indeks) {
    indeksAktif = indeks;
    const obat = daftarObat[indeks];
    if (!obat) return;

    // Perbarui tombol aktif
    const semuaTombol = wadahTombol.querySelectorAll('.drug-pill');
    semuaTombol.forEach((tombol, i) => {
      const aktif = i === indeks;
      tombol.classList.toggle('is-active', aktif);
      tombol.setAttribute('aria-selected', aktif ? 'true' : 'false');
    });

    // Perbarui identitas obat & jumlah laporan
    elUntuk.textContent = `Untuk: ${obat.untuk}`;
    elNama.textContent = obat.nama;
    elLaporan.textContent = formatAngka(obat.laporan);

    // Tampilkan peringatan merah HANYA bila bahaya: true
    if (obat.bahaya) {
      elBahaya.hidden = false;
    } else {
      elBahaya.hidden = true;
    }

    // Hitung nilai tertinggi untuk proporsi batang horizontal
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

    // Paksa browser membaca lebar awal (0%) lalu animasikan batang secara berurutan
    void elDaftarEfek.offsetWidth;
    barisBaru.forEach(({ bar, persen }, idx) => {
      setTimeout(() => {
        bar.style.width = `${persen}%`;
      }, 20 + idx * 35);
    });
  }

  // Buat 8 tombol obat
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
        pilihObat(i);
      }
    });
    wadahTombol.appendChild(btn);
  });

  const paramObat = new URLSearchParams(window.location.search).get('obat');
  const indeksAwal = paramObat
    ? Math.max(0, daftarObat.findIndex((o) => o.nama.toLowerCase() === paramObat.toLowerCase()))
    : 0;
  pilihObat(indeksAwal);
}

document.addEventListener('DOMContentLoaded', async () => {
  inisialisasiScrollHalus();
  const daftarObat = await muatDataObat();
  inisialisasiDemo(daftarObat);
});
