import type { CriterionDefinition, FarmCondition } from '../types/assessment';

export const FARM_CONDITION_OPTIONS: {
  value: FarmCondition;
  label: string;
  description: string;
}[] = [
  {
    value: 'tradisional',
    label: 'Tradisional',
    description: 'Padat tebar rendah, pakan alami, tanpa kincir.',
  },
  {
    value: 'semi_intensif',
    label: 'Semi Intensif',
    description: 'Padat tebar sedang, pakan tambahan dan kontrol air rutin.',
  },
  {
    value: 'intensif',
    label: 'Intensif',
    description: 'Padat tebar tinggi, pakan penuh, kincir aktif.',
  },
];

export const FARM_PRODUCT_PRESETS: string[] = [
  'Udang Vaname',
  'Udang Windu',
  'Polikultur Udang & Bandeng',
  'Silvofishery',
];

export const CRITERIA_DATA: CriterionDefinition[] = [
  {
    id: 'environmental',
    name: 'Lingkungan',
    shortName: 'Lingkungan',
    indonesianSubtitle: 'Habitat, air, limbah, pakan, biosekuriti, energi, dan ekosistem',
    weight: 0.4,
    weightPercent: 40,
    subIndexWeightLabel: '5%',
    accentColor: '#0D9488',
    accentSoft: '#F0FDFA',
    subIndices: [
      {
        id: 'E1',
        criterionId: 'environmental',
        title: 'Pemilihan Lokasi & Perlindungan Habitat',
        reference: 'ASC 2.1, 2.2, 2.4',
        anchors: [
          {
            score: 1,
            description:
              'Membuka lahan mangrove, lahan basah, atau kawasan lindung setelah 1999 tanpa zona penyangga maupun kompensasi.',
          },
          {
            score: 2,
            description:
              'Belum memiliki kajian dampak lingkungan (B-EIA), zona penyangga di bawah standar, dan rehabilitasi belum berjalan.',
          },
          {
            score: 3,
            description:
              'Tambak sebelum 1999 di area mangrove/lahan basah dengan rencana rehabilitasi berjalan (minimal 50% area terdampak) dan kajian sebagian selesai.',
          },
          {
            score: 4,
            description:
              'Kajian B-EIA lengkap dan sah, tidak ada alih fungsi habitat baru, zona penyangga memenuhi batas minimal meski belum sepenuhnya rimbun.',
          },
          {
            score: 5,
            description:
              'Kajian B-EIA partisipatif selesai dan dipublikasikan, tidak membuka mangrove/kawasan lindung, serta zona penyangga pesisir lengkap dan terjaga.',
          },
        ],
      },
      {
        id: 'E2',
        criterionId: 'environmental',
        title: 'Penggunaan Air & Salinisasi',
        reference: 'ASC 2.5, 2.6',
        anchors: [
          {
            score: 1,
            description:
              'Membuang air asin ke perairan tawar atau memakai air tanah tawar untuk mengencerkan tambak tanpa pemantauan.',
          },
          {
            score: 2,
            description:
              'Terjadi peningkatan kadar garam pada tanah atau air di sekitar tambak, serta pemakaian air tanah belum berizin penuh.',
          },
          {
            score: 3,
            description:
              'Kenaikan salinitas ringan dan dapat dijelaskan; pemakaian air tanah berizin tetapi batas kuota belum diverifikasi independen.',
          },
          {
            score: 4,
            description:
              'Seluruh syarat pengelolaan air terpenuhi, namun hasil uji kedalaman sumur belum dipublikasikan atau dipantau tidak rutin.',
          },
          {
            score: 5,
            description:
              'Tidak ada pembuangan air asin ke perairan tawar, tidak memakai air tanah tawar di kolam, kadar garam terjaga, dan uji sumur tahunan terbuka.',
          },
        ],
      },
      {
        id: 'E3',
        criterionId: 'environmental',
        title: 'Pengelolaan Limbah Cair & Lumpur',
        reference: 'ASC 7.5, 7.7',
        anchors: [
          {
            score: 1,
            description:
              'Air limbah dibuang tanpa diolah, lumpur tambak dibuang ke sungai atau lahan basah umum, tanpa pencatatan.',
          },
          {
            score: 2,
            description:
              'Kandungan nitrogen dan fosfor jauh di atas ambang batas (lebih dari 30%), pembuangan lumpur kurang terkendali, tanpa pantauan oksigen.',
          },
          {
            score: 3,
            description:
              'Kandungan nitrogen atau fosfor 10 hingga 30% di atas batas, kolam pengendapan belum optimal, dan prosedur limbah tercatat sebagian.',
          },
          {
            score: 4,
            description:
              'Kandungan nitrogen dan fosfor maksimal 10% di atas ambang batas, sementara seluruh pengendalian limbah lainnya sudah berjalan.',
          },
          {
            score: 5,
            description:
              'Beban nitrogen dan fosfor di bawah batas standar, tanpa buangan lumpur ke perairan umum, air limbah diolah dengan baik, dan limbah B3 terkelola.',
          },
        ],
      },
      {
        id: 'E4',
        criterionId: 'environmental',
        title: 'Sumber Pakan & Efisiensi Sumber Daya',
        reference: 'ASC 7.2, 7.4, 7.6',
        anchors: [
          {
            score: 1,
            description:
              'Ketergantungan ikan liar pada pakan (FFDR) tidak dihitung; asal bahan baku pakan tidak jelas atau dari stok tangkap berlebih.',
          },
          {
            score: 2,
            description:
              'Nilai FFDR lebih dari 25% di atas batas, bahan baku laut belum dinilai, dan belum ada pencatatan energi.',
          },
          {
            score: 3,
            description:
              'Nilai FFDR 10 hingga 25% di atas batas, pasokan perikanan baru melalui program perbaikan (FIP), dan catatan energi sebagian.',
          },
          {
            score: 4,
            description:
              'Nilai FFDR mendekati batas (selisih di bawah 10%), minimal 60% bahan pakan memenuhi kriteria sumber lestari, dan catatan energi lengkap.',
          },
          {
            score: 5,
            description:
              'Nilai FFDR memenuhi standar, efisiensi protein di atas 30%, minimal 80% bahan laut dan kedelai/sawit bersertifikat, serta energi tercatat lengkap.',
          },
        ],
      },
      {
        id: 'E5',
        criterionId: 'environmental',
        title: 'Biosekuriti, Bahan Kimia & Keaslian Spesies',
        reference: 'ASC 5.3, 6.1, 6.3, 6.4',
        anchors: [
          {
            score: 1,
            description:
              'Menggunakan antibiotik penting atau pestisida terlarang, memakai spesies non-asli tanpa izin, atau membuang bahan berbahaya tanpa netralisasi.',
          },
          {
            score: 2,
            description:
              'Pakan berobat dipakai tanpa pemisahan yang jelas dan pencegahan udang lepas ke alam belum memadai.',
          },
          {
            score: 3,
            description:
              'Spesies non-asli memiliki izin tetapi pengaman pelolosan belum lengkap, dan catatan bahan kimia belum rapi.',
          },
          {
            score: 4,
            description:
              'Seluruh syarat biosekuriti dan bahan kimia terpenuhi, hanya ada kekurangan kecil pada pencatatan.',
          },
          {
            score: 5,
            description:
              'Bebas antibiotik kritis WHO dan pestisida terlarang, catatan dan pelatihan kimia lengkap, memakai spesies lokal/aman dengan pengaman pelolosan penuh.',
          },
        ],
      },
      {
        id: 'E6',
        criterionId: 'environmental',
        title: 'Kesehatan & Kesejahteraan Hewan',
        reference: 'BAP',
        anchors: [
          {
            score: 1,
            description:
              'Terdapat masalah jelas seperti padat tebar berlebihan, cara panen buruk, atau kematian massal diabaikan tanpa catatan.',
          },
          {
            score: 2,
            description:
              'Kesejahteraan udang belum dikelola secara sistematis dan sering terjadi kematian tinggi yang tidak diketahui penyebabnya.',
          },
          {
            score: 3,
            description:
              'Praktik dasar kesejahteraan sudah diterapkan, tetapi dokumentasi dan penanganan panen belum konsisten.',
          },
          {
            score: 4,
            description:
              'Prosedur dan catatan kesehatan sudah berjalan, dengan sedikit kekurangan pada pelatihan staf atau pemantauan.',
          },
          {
            score: 5,
            description:
              'Prosedur tertulis diterapkan penuh, padat tebar dan kualitas air dijaga untuk cegah stres, staf terlatih, panen manusiawi, dan mortalitas ditindaklanjuti.',
          },
        ],
      },
      {
        id: 'E7',
        criterionId: 'environmental',
        title: 'Penggunaan Energi & Jejak Karbon',
        anchors: [
          {
            score: 1,
            description: 'Belum ada perhatian maupun pencatatan terhadap penggunaan energi dan emisi karbon.',
          },
          {
            score: 2,
            description: 'Hanya berupa klaim atau perkiraan umum tanpa data pendukung.',
          },
          {
            score: 3,
            description: 'Penggunaan energi sudah dihitung dan emisi operasional langsung sudah diperkirakan.',
          },
          {
            score: 4,
            description:
              'Profil karbon disusun lengkap mencakup karbon tanah dan biomassa dengan batas siklus hidup yang jelas.',
          },
          {
            score: 5,
            description:
              'Kajian siklus hidup (LCA) telah diverifikasi pihak independen dan menunjukkan penurunan emisi dari waktu ke waktu.',
          },
        ],
      },
      {
        id: 'E8',
        criterionId: 'environmental',
        title: 'Integrasi Kegiatan Pendamping (Rumput Laut / Kepiting)',
        anchors: [
          {
            score: 1,
            description: 'Tidak ada integrasi komoditas pendamping meskipun kondisi lokasi sebenarnya mendukung.',
          },
          {
            score: 2,
            description: 'Ada secara kebetulan saja, tidak dirancang dalam sistem budidaya tambak.',
          },
          {
            score: 3,
            description: 'Sengaja diintegrasikan bersama tambak, namun masih dalam skala terbatas.',
          },
          {
            score: 4,
            description: 'Terintegrasi dalam skala luas dengan praktik pengelolaan yang terstruktur.',
          },
          {
            score: 5,
            description:
              'Terintegrasi penuh dan komoditas pendamping berkontribusi nyata terhadap kinerja ekosistem tambak.',
          },
        ],
      },
    ],
  },
  {
    id: 'social',
    name: 'Sosial',
    shortName: 'Sosial',
    indonesianSubtitle: 'Hak pekerja, upah, keselamatan kerja, dan hubungan masyarakat',
    weight: 0.2,
    weightPercent: 20,
    subIndexWeightLabel: '5%',
    accentColor: '#E11D48',
    accentSoft: '#FFF1F2',
    subIndices: [
      {
        id: 'S1',
        criterionId: 'social',
        title: 'Hak Dasar Tenaga Kerja',
        reference: 'ASC 4.1, 4.2, 4.3, 4.6, 4.7',
        anchors: [
          {
            score: 1,
            description:
              'Ditemukan pekerja anak, kerja paksa, atau diskriminasi dan pelecehan secara sistematis.',
          },
          {
            score: 2,
            description:
              'Terjadi pelanggaran berulang, perwakilan pekerja dibatasi, atau tindakan disiplin bersifat kasar.',
          },
          {
            score: 3,
            description:
              'Pernah terjadi pelanggaran tunggal yang terdokumentasi, namun sudah diperbaiki dalam periode evaluasi.',
          },
          {
            score: 4,
            description:
              'Seluruh hak pekerja dihormati, saluran pengaduan tersedia meski belum dimanfaatkan optimal atau belum independen.',
          },
          {
            score: 5,
            description:
              'Tidak ada pekerja di bawah 18 tahun, bebas kerja paksa dan diskriminasi, serta pekerja bebas berserikat tanpa sanksi.',
          },
        ],
      },
      {
        id: 'S2',
        criterionId: 'social',
        title: 'Upah & Jam Kerja',
        reference: 'ASC 4.5, 4.8, 4.9',
        anchors: [
          {
            score: 1,
            description:
              'Upah ditahan, banyak pekerja dibayar di bawah UMR, atau kontrak diputar untuk menghindari tunjangan.',
          },
          {
            score: 2,
            description:
              'Sebagian pekerja dibayar di bawah upah minimum, lembur tidak dibayar atau dipaksa, dan kontrak kerja tidak ada.',
          },
          {
            score: 3,
            description:
              'Upah sudah sesuai aturan tetapi slip gaji dan potongan kurang rapi; lembur sesekali tetap diberi kompensasi.',
          },
          {
            score: 4,
            description:
              'Upah minimum dan jam kerja sudah sesuai ketentuan, namun standar upah layak belum dihitung atau diterapkan.',
          },
          {
            score: 5,
            description:
              'Seluruh pekerja termasuk pekerja harian menerima minimal UMR dengan slip gaji, jam kerja maksimal 48 jam/minggu, 1 hari libur, lembur dibayar layak, dan berkontrak tertulis.',
          },
        ],
      },
      {
        id: 'S3',
        criterionId: 'social',
        title: 'Kesehatan, Keselamatan Kerja & Hunian',
        reference: 'ASC 4.4, 4.11',
        anchors: [
          {
            score: 1,
            description:
              'Tidak ada pelatihan atau alat pelindung diri (APD), kecelakaan kerja tidak ditanggung, dan hunian tidak layak.',
          },
          {
            score: 2,
            description: 'Kurang dari 70% pekerja terlatih K3, tidak ada tindak lanjut insiden, dan hunian kurang aman.',
          },
          {
            score: 3,
            description:
              'Sekitar 70 hingga 99% pekerja sudah dilatih K3, catatan insiden belum lengkap, dan hunian cukup layak meski padat.',
          },
          {
            score: 4,
            description:
              'Pelatihan dan pencatatan K3 lengkap, hanya ada kekurangan ringan pada perlengkapan atau hunian.',
          },
          {
            score: 5,
            description:
              'Seluruh pekerja terlatih K3, APD dipakai rutin, biaya medis ditanggung, serta hunian bersih, aman, berair bersih, dan memiliki fasilitas terpisah bagi perempuan.',
          },
        ],
      },
      {
        id: 'S4',
        criterionId: 'social',
        title: 'Hubungan Masyarakat & Tenaga Kerja Lokal',
        reference: 'ASC 3.1, 3.2, 3.3',
        anchors: [
          {
            score: 1,
            description:
              'Ada konflik lahan, air, atau akses yang belum selesai; warga sekitar tidak dilibatkan atau mendapat intimidasi.',
          },
          {
            score: 2,
            description:
              'Belum ada kajian dampak sosial (p-SIA), keluhan warga diabaikan, dan lowongan kerja tidak diumumkan secara lokal.',
          },
          {
            score: 3,
            description:
              'Kajian sosial sudah dilakukan namun kurang disosialisasikan; catatan keluhan ada tetapi sedikit yang diselesaikan.',
          },
          {
            score: 4,
            description:
              'Kajian sosial dan sistem pengaduan berjalan dengan tingkat penyelesaian keluhan sekitar 40 hingga 74%.',
          },
          {
            score: 5,
            description:
              'Kajian sosial partisipatif dibagikan ke pemerintah dan warga, mayoritas keluhan terselesaikan cepat, dan perekrutan mengutamakan warga lokal.',
          },
        ],
      },
    ],
  },
  {
    id: 'economic',
    name: 'Ekonomi & Finansial',
    shortName: 'Ekonomi',
    indonesianSubtitle: 'Produktivitas, ketahanan penyakit, biaya input, dan kematangan usaha',
    weight: 0.2,
    weightPercent: 20,
    subIndexWeightLabel: '3.3%',
    accentColor: '#D97706',
    accentSoft: '#FFFBEB',
    subIndices: [
      {
        id: 'EF1',
        criterionId: 'economic',
        title: 'Efisiensi Produksi',
        reference: 'ASC 5.1.3, 7.4.2',
        anchors: [
          {
            score: 1,
            description:
              'Tingkat kelangsungan hidup (SR) jauh di bawah standar atau tidak dicatat, serta sering gagal panen.',
          },
          {
            score: 2,
            description:
              'Tingkat kelangsungan hidup 5 hingga 15% di bawah batas, retensi protein rendah, dan rasio pakan (eFCR) tidak dicatat.',
          },
          {
            score: 3,
            description:
              'Tingkat kelangsungan hidup mendekati atau tepat di batas minimal, dengan retensi protein 25 hingga 30%.',
          },
          {
            score: 4,
            description:
              'Tingkat kelangsungan hidup memenuhi batas standar, retensi protein di atas 30%, dan rasio pakan tercatat.',
          },
          {
            score: 5,
            description:
              'Tingkat kelangsungan hidup melampaui standar dengan selisih jelas (minimal +10%), retensi protein di atas 30%, dan efisiensi pakan terus membaik.',
          },
        ],
      },
      {
        id: 'EF2',
        criterionId: 'economic',
        title: 'Risiko Penyakit & Ketahanan Tambak',
        reference: 'ASC 5.1, 5.3, 6.2',
        anchors: [
          {
            score: 1,
            description:
              'Tidak ada biosekuriti, benur tangkapan alam atau tanpa uji penyakit, dan sering terjadi kematian massal.',
          },
          {
            score: 2,
            description:
              'Belum memiliki rencana kesehatan tambak, status penyakit benur tidak pasti, dan sering terserang wabah.',
          },
          {
            score: 3,
            description:
              'Rencana kesehatan tertulis sudah ada tetapi belum berjalan penuh; benur sudah disaring meski belum bebas patogen (SPF).',
          },
          {
            score: 4,
            description:
              'Rencana kesehatan dan filtrasi air sudah berjalan, dengan minimal 80% benur bersertifikat bebas/tahan penyakit (SPF/SPR).',
          },
          {
            score: 5,
            description:
              'Rencana kesehatan aktif penuh, filtrasi di semua saluran masuk, 100% benur SPF/SPR dari pembenihan terjamin, tanpa benur liar.',
          },
        ],
      },
      {
        id: 'EF3',
        criterionId: 'economic',
        title: 'Risiko Biaya Input & Pasokan Pakan',
        reference: 'ASC 7.1, 7.4.1, 7.6',
        anchors: [
          {
            score: 1,
            description: 'Tidak memiliki data biaya pakan maupun energi sehingga sangat rentan terhadap gejolak harga.',
          },
          {
            score: 2,
            description:
              'Ketergantungan tepung ikan tinggi, biaya energi tidak dipantau, dan pasokan pakan bergantung pada satu sumber tak terlacak.',
          },
          {
            score: 3,
            description: 'Ketergantungan tepung ikan 10 hingga 25% di atas batas dan biaya energi baru dipantau sebagian.',
          },
          {
            score: 4,
            description:
              'Ketergantungan tepung ikan mendekati batas, energi tercatat, dan memiliki pemasok pakan yang dapat ditelusuri.',
          },
          {
            score: 5,
            description:
              'Efisiensi bahan pakan memenuhi standar, biaya energi dipantau dan dikendalikan per sumber, serta pemasok pakan beragam dan terlacak.',
          },
        ],
      },
      {
        id: 'EF4',
        criterionId: 'economic',
        title: 'Pembagian Nilai Adil & Kontrak Jual Beli',
        reference: 'ASC 3.4, 4.5, 4.9',
        anchors: [
          {
            score: 1,
            description:
              'Tidak ada kontrak, syarat merugikan petambak, dan pendapatan sepenuhnya bergantung pada keputusan sepihak pembeli.',
          },
          {
            score: 2,
            description: 'Hanya mengandalkan kesepakatan lisan dengan harga atau syarat yang bisa berubah sepihak.',
          },
          {
            score: 3,
            description: 'Kontrak tertulis tersedia tetapi belum memuat ketentuan penting dan negosiasi masih informal.',
          },
          {
            score: 4,
            description:
              'Kontrak tertulis sudah diterapkan, namun pertemuan negosiasi dilakukan kurang dari dua kali setahun.',
          },
          {
            score: 5,
            description:
              'Kontrak tertulis ditandatangani bersama secara transparan, negosiasi rutin minimal dua kali setahun, dan pendapatan pekerja bagi hasil terjamin.',
          },
        ],
      },
      {
        id: 'EF5',
        criterionId: 'economic',
        title: 'Kematangan Model Bisnis',
        anchors: [
          {
            score: 1,
            description: 'Masih tahap uji coba awal dan belum memiliki model pendapatan yang jelas.',
          },
          {
            score: 2,
            description: 'Masih bergantung pada dana bantuan atau donor; model pendapatan belum teruji.',
          },
          {
            score: 3,
            description: 'Sebagian biaya sudah tertutup pendapatan, namun fungsi inti masih dibiayai donor.',
          },
          {
            score: 4,
            description: 'Biaya operasional sudah tertutup pendapatan usaha, sementara modal pengembangan masih lunak.',
          },
          {
            score: 5,
            description:
              'Biaya operasional dan ekspansi sepenuhnya mandiri dari sumber komersial serta dapat direplikasi tanpa bantuan donor.',
          },
        ],
      },
      {
        id: 'EF6',
        criterionId: 'economic',
        title: 'Kelayakan Pasar Komoditas Pendamping',
        anchors: [
          {
            score: 1,
            description: 'Belum ada pasar; hasil komoditas pendamping hanya untuk konsumsi sendiri.',
          },
          {
            score: 2,
            description: 'Penjualan baru sesekali dan belum memiliki pembeli tetap.',
          },
          {
            score: 3,
            description: 'Penjualan rutin tetapi kontribusinya terhadap pendapatan rumah tangga masih kecil.',
          },
          {
            score: 4,
            description: 'Memiliki pasar yang stabil dengan tambahan pendapatan yang terukur.',
          },
          {
            score: 5,
            description:
              'Pasar sudah mapan dengan kontribusi pendapatan terdokumentasi dan permintaan pembeli yang kuat.',
          },
        ],
      },
    ],
  },
  {
    id: 'policy',
    name: 'Kebijakan & Tata Kelola',
    shortName: 'Kebijakan',
    indonesianSubtitle: 'Legalitas, keselarasan tata ruang, ketertelusuran, dan dukungan kelembagaan',
    weight: 0.2,
    weightPercent: 20,
    subIndexWeightLabel: '4%',
    accentColor: '#4F46E5',
    accentSoft: '#EEF2FF',
    subIndices: [
      {
        id: 'PR1',
        criterionId: 'policy',
        title: 'Kepatuhan Hukum & Transparansi Izin',
        reference: 'ASC 1.1',
        anchors: [
          {
            score: 1,
            description: 'Beroperasi tanpa dasar hukum yang sah atau izin diperoleh secara tidak resmi.',
          },
          {
            score: 2,
            description: 'Izin utama belum dimiliki, seperti izin operasional atau izin pengambilan air.',
          },
          {
            score: 3,
            description: 'Izin utama lengkap, hanya ada izin pendukung yang kedaluwarsa atau sedang diperpanjang.',
          },
          {
            score: 4,
            description: 'Seluruh izin lengkap dan berlaku, namun penyediaan dokumen ke publik butuh waktu lebih dari sebulan.',
          },
          {
            score: 5,
            description:
              'Seluruh izin daerah maupun nasional lengkap, sah, dan tersedia terbuka bagi publik dalam waktu kurang dari sebulan jika diminta.',
          },
        ],
      },
      {
        id: 'PR2',
        criterionId: 'policy',
        title: 'Keselarasan Perencanaan & Kajian Dampak',
        reference: 'ASC 2.1, 3.1',
        anchors: [
          {
            score: 1,
            description: 'Tidak memiliki kajian dampak dan beroperasi di luar kesesuaian tata ruang wilayah.',
          },
          {
            score: 2,
            description: 'Dokumen kajian dampak sudah kedaluwarsa atau belum lengkap.',
          },
          {
            score: 3,
            description: 'Kajian dampak sudah dibuat tetapi tingkat kedalamannya belum sesuai skala tambak.',
          },
          {
            score: 4,
            description: 'Kajian dampak lengkap dan sesuai ketentuan, namun pembagian informasi ke publik masih terbatas.',
          },
          {
            score: 5,
            description:
              'Kajian lingkungan (B-EIA) dan sosial (p-SIA) disusun tenaga ahli sesuai standar, dibagikan ke instansi berwenang, dan riwayat lahan tervalidasi.',
          },
        ],
      },
      {
        id: 'PR3',
        criterionId: 'policy',
        title: 'Ketertelusuran & Keterkaitan Sertifikasi',
        reference: 'ASC 7.1, 7.2',
        anchors: [
          {
            score: 1,
            description: 'Tidak ada sistem ketertelusuran produk sehingga berisiko salah pelabelan.',
          },
          {
            score: 2,
            description: 'Pencatatan baru sebatas informasi umum di tingkat pemasok.',
          },
          {
            score: 3,
            description: 'Daftar bahan baku tersedia, namun rantai pengawasan (chain of custody) baru sebagian.',
          },
          {
            score: 4,
            description: 'Ketertelusuran terdokumentasi dengan baik dan sebagian besar bahan pakan perikanan tersertifikasi.',
          },
          {
            score: 5,
            description:
              'Seluruh bahan pakan utama terlacak penuh, rantai pasok mengikuti skema kredibel (ISEAL), bahan nabati bersertifikat, dan tambak tersertifikasi.',
          },
        ],
      },
      {
        id: 'PR4',
        criterionId: 'policy',
        title: 'Keselarasan Standar Internasional & Pelaporan',
        reference: 'ASC 2.2, 5.3, 7.5.6',
        anchors: [
          {
            score: 1,
            description: 'Praktik operasional bertentangan dengan konvensi lingkungan/ketenagakerjaan dan tanpa pelaporan.',
          },
          {
            score: 2,
            description: 'Masih terdapat kesenjangan pada satu atau beberapa konvensi serta pelaporan sangat minim.',
          },
          {
            score: 3,
            description: 'Sebagian besar praktik sudah selaras, namun data dilaporkan terlambat atau tidak lengkap.',
          },
          {
            score: 4,
            description: 'Seluruh praktik sudah selaras dengan konvensi internasional, hanya pelaporan belum rutin.',
          },
          {
            score: 5,
            description:
              'Praktik selaras penuh dengan konvensi lahan basah, pestisida, antibiotik WHO, dan ketenagakerjaan ILO, disertai pelaporan data rutin.',
          },
        ],
      },
      {
        id: 'PR5',
        criterionId: 'policy',
        title: 'Dukungan Kelembagaan & Pemerintah',
        anchors: [
          {
            score: 1,
            description: 'Tidak memiliki dukungan kelembagaan dan sepenuhnya bergantung pada satu pihak luar.',
          },
          {
            score: 2,
            description: 'Baru sebatas hubungan informal dengan pemerintah tanpa mandat resmi.',
          },
          {
            score: 3,
            description: 'Sudah terjalin kerja sama operasional dengan dinas kabupaten atau provinsi.',
          },
          {
            score: 4,
            description: 'Memiliki perjanjian atau mandat resmi dengan pemerintah di tingkat provinsi atau nasional.',
          },
          {
            score: 5,
            description:
              'Sudah terintegrasi dalam sistem kelembagaan pemerintah dengan dukungan anggaran atau regulasi.',
          },
        ],
      },
    ],
  },
];

export const ALL_SUB_INDICES = CRITERIA_DATA.flatMap((c) => c.subIndices);
export const TOTAL_QUESTIONS = ALL_SUB_INDICES.length;
