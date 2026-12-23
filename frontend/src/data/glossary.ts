import type { GlossaryEntry } from '../types/assessment';

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  // Standards and Organization
  {
    term: 'ASC',
    category: 'Standards & Organization',
    meaning:
      'Aquaculture Stewardship Council, which publishes the Shrimp Standard (v1.2, April 2022) used as the basis for this index.',
    indonesianHint: 'Standar sertifikasi budidaya perikanan berkelanjutan internasional (Standar Udang v1.2).',
  },
  {
    term: 'ISEAL',
    category: 'Standards & Organization',
    meaning:
      'International alliance setting credibility rules for sustainability standards; “ISEAL member” means a scheme that meets them.',
    indonesianHint: 'Aliansi global penetap aturan kredibilitas lembaga standar keberlanjutan.',
  },
  {
    term: 'MSC',
    category: 'Standards & Organization',
    meaning:
      'Marine Stewardship Council, a certification scheme for sustainable wild-capture fisheries.',
    indonesianHint: 'Sertifikasi untuk perikanan tangkap laut yang berkelanjutan.',
  },
  {
    term: 'FAO',
    category: 'Standards & Organization',
    meaning: 'Food and Agriculture Organization of the United Nations.',
    indonesianHint: 'Organisasi Pangan dan Pertanian Perserikatan Bangsa-Bangsa.',
  },
  {
    term: 'WHO',
    category: 'Standards & Organization',
    meaning:
      'World Health Organization (its lists classify critically important antibiotics and hazardous pesticides).',
    indonesianHint: 'Organisasi Kesehatan Dunia (menetapkan daftar antibiotik kritis & pestisida berbahaya).',
  },
  {
    term: 'ILO',
    category: 'Standards & Organization',
    meaning: 'International Labour Organization (sets international labour conventions).',
    indonesianHint: 'Organisasi Buruh Internasional (konvensi hak dan standar ketenagakerjaan).',
  },
  {
    term: 'IUCN',
    category: 'Standards & Organization',
    meaning:
      'International Union for Conservation of Nature (its categories I-VI classify protected areas).',
    indonesianHint: 'Serikat Konservasi Alam Internasional (klasifikasi kawasan lindung kategori I–VI).',
  },
  {
    term: 'OIE / ICES',
    aliases: ['OIE', 'ICES'],
    category: 'Standards & Organization',
    meaning:
      'World Organisation for Animal Health (now WOAH) / International Council for the Exploration of the Sea; both set guidelines on moving aquatic animals.',
    indonesianHint: 'Pedoman internasional kesehatan hewan dan pemindahan organisme akuatik.',
  },

  // Assessments and Social Terms
  {
    term: 'B-EIA',
    category: 'Assessments & Social Terms',
    meaning:
      'Biodiversity Environmental Impact Assessment: a participatory study of a farm’s effects on local biodiversity and ecosystems, required before building, expanding or certifying a farm.',
    indonesianHint: 'Kajian AMDAL khusus keanekaragaman hayati secara partisipatif sebelum membangun/sertifikasi tambak.',
  },
  {
    term: 'p-SIA',
    category: 'Assessments & Social Terms',
    meaning:
      'Participatory Social Impact Assessment: a study of a farm’s positive and negative effects on neighbouring communities, done with those communities’ input.',
    indonesianHint: 'Kajian dampak sosial partisipatif bersama masyarakat sekitar tambak.',
  },
  {
    term: 'PA',
    category: 'Assessments & Social Terms',
    meaning: 'Protected Area: a legally or otherwise formally conserved geographic space.',
    indonesianHint: 'Kawasan lindung / konservasi yang dilindungi secara hukum.',
  },

  // Production and Feed
  {
    term: 'PL',
    aliases: ['post-larvae'],
    category: 'Production & Feed',
    meaning: 'Post-larvae: juvenile shrimp stocked into grow-out ponds.',
    indonesianHint: 'Benur / pasca-larva udang yang ditebar ke tambak pembesaran.',
  },
  {
    term: 'SPF',
    category: 'Production & Feed',
    meaning: 'Specific Pathogen Free: stock certified free of listed diseases.',
    indonesianHint: 'Benur bersertifikat bebas dari patogen/penyakit tertentu.',
  },
  {
    term: 'SPR',
    category: 'Production & Feed',
    meaning: 'Specific Pathogen Resistant: stock bred to resist listed diseases.',
    indonesianHint: 'Benur hasil pemuliaan yang tahan terhadap penyakit tertentu.',
  },
  {
    term: 'SR',
    aliases: ['survival rate'],
    category: 'Production & Feed',
    meaning: 'Survival rate: the percentage of stocked shrimp that survive to harvest.',
    indonesianHint: 'Tingkat kelangsungan hidup udang dari tebar hingga panen (%).',
  },
  {
    term: 'eFCR',
    aliases: ['FCR'],
    category: 'Production & Feed',
    meaning:
      '(Economic) Feed Conversion Ratio: kilograms of feed used per kilogram of shrimp produced.',
    indonesianHint: 'Rasio konversi pakan: kg pakan yang dibutuhkan untuk menghasilkan 1 kg udang.',
  },
  {
    term: 'FFDR',
    category: 'Production & Feed',
    meaning:
      'Forage Fish Dependency Ratio: kilograms of wild forage fish needed to produce one kilogram of farmed shrimp (lower is better).',
    indonesianHint: 'Ketergantungan pakan pada ikan rucah/liar per kg udang (semakin rendah semakin baik).',
  },
  {
    term: 'PRE',
    aliases: ['protein retention'],
    category: 'Production & Feed',
    meaning: 'Protein Retention Efficiency: the share of dietary protein converted to shrimp protein.',
    indonesianHint: 'Efisiensi retensi protein: porsi protein pakan yang terserap menjadi daging udang.',
  },
  {
    term: 'FIP',
    category: 'Production & Feed',
    meaning:
      'Fishery Improvement Project: a public, reported plan to improve a fishery that is not yet certified.',
    indonesianHint: 'Proyek perbaikan perikanan terbuka menuju standar keberlanjutan.',
  },
  {
    term: 'CED',
    category: 'Production & Feed',
    meaning: 'Cumulative Energy Demand: total energy used per tonne of shrimp, in megajoules.',
    indonesianHint: 'Total kebutuhan energi kumulatif per ton udang (dalam megajoule).',
  },

  // Water and Treatment
  {
    term: 'N / P load',
    aliases: ['N load', 'P load', 'N and P', 'N or P'],
    category: 'Water & Treatment',
    meaning: 'Nitrogen / phosphorus released per tonne of shrimp produced (kg N/t, kg P/t).',
    indonesianHint: 'Beban limbah nitrogen dan fosfor yang dilepas per ton produksi udang.',
  },
  {
    term: 'Salinisation',
    aliases: ['salinisation'],
    category: 'Water & Treatment',
    meaning: 'Rising salt levels in freshwater or soil, which can damage drinking water and crops.',
    indonesianHint: 'Peningkatan kadar garam pada air tawar atau tanah di sekitar tambak.',
  },
  {
    term: 'Specific conductance (µmhos/cm)',
    aliases: ['µmhos/cm'],
    category: 'Water & Treatment',
    meaning: 'A measure of how much dissolved salt is in water; ASC’s freshwater limit is 1,500 µmhos/cm.',
    indonesianHint: 'Ukuran kadar garam terlarut dalam air; batas air tawar ASC adalah 1.500 µmhos/cm.',
  },
  {
    term: 'Chloride (mg/L)',
    aliases: ['chloride'],
    category: 'Water & Treatment',
    meaning: 'A salt indicator; ASC’s freshwater limit is 300 mg/L.',
    indonesianHint: 'Indikator kadar garam klorida; batas air tawar ASC maksimal 300 mg/L.',
  },
  {
    term: 'DO',
    category: 'Water & Treatment',
    meaning: 'Dissolved oxygen in water; the standard limits its daily swing in receiving waters.',
    indonesianHint: 'Oksigen terlarut dalam air; standar membatasi fluktuasi hariannya.',
  },
  {
    term: 'Settleable solids (mL/L)',
    aliases: ['settleable solids'],
    category: 'Water & Treatment',
    meaning: 'The volume of solids that settle out of effluent; ASC’s limit is below 3.3 mL/L.',
    indonesianHint: 'Volume padatan tersuspensi yang mengendap di air buangan (batas ASC < 3,3 mL/L).',
  },
  {
    term: 'Sludge',
    aliases: ['sludge'],
    category: 'Water & Treatment',
    meaning: 'Sediment removed from ponds and canals.',
    indonesianHint: 'Lumpur sedimen limbah dari dasar kolam tambak dan saluran.',
  },
  {
    term: 'Ramsar',
    category: 'Water & Treatment',
    meaning: 'International convention protecting wetlands.',
    indonesianHint: 'Konvensi internasional perlindungan lahan basah dan mangrove.',
  },
  {
    term: 'Rotterdam / Stockholm Conventions',
    aliases: ['Rotterdam/Stockholm'],
    category: 'Water & Treatment',
    meaning: 'International treaties restricting hazardous chemicals and persistent organic pollutants.',
    indonesianHint: 'Perjanjian internasional pembatasan bahan kimia & pestisida berbahaya.',
  },
  {
    term: 'Transgenic',
    aliases: ['transgenic'],
    category: 'Water & Treatment',
    meaning: 'An organism that carries DNA inserted from another species.',
    indonesianHint: 'Organisme hasil rekayasa genetika dengan sisipan DNA spesies lain.',
  },
  {
    term: 'Antibiotics “critically important”',
    aliases: ['critically important', 'Critically important antibiotics'],
    category: 'Water & Treatment',
    meaning: 'Antibiotics the WHO ranks as essential for human medicine; the standard prohibits their use.',
    indonesianHint: 'Antibiotik penting bagi pengobatan manusia menurut WHO (dilarang keras di tambak).',
  },
];

// Build lookup map of exact trigger strings -> GlossaryEntry for inline tooltip highlighting
export const GLOSSARY_MATCH_TERMS: { pattern: string; entry: GlossaryEntry }[] = [];

const inlineTriggers: { token: string; termKey: string }[] = [
  { token: 'B-EIA', termKey: 'B-EIA' },
  { token: 'p-SIA', termKey: 'p-SIA' },
  { token: 'FFDR', termKey: 'FFDR' },
  { token: 'eFCR', termKey: 'eFCR' },
  { token: 'SPF/SPR', termKey: 'SPF' },
  { token: 'SPF', termKey: 'SPF' },
  { token: 'SPR', termKey: 'SPR' },
  { token: 'ISEAL', termKey: 'ISEAL' },
  { token: 'IUCN', termKey: 'IUCN' },
  { token: 'Ramsar', termKey: 'Ramsar' },
  { token: 'Rotterdam/Stockholm', termKey: 'Rotterdam / Stockholm Conventions' },
  { token: 'WHO', termKey: 'WHO' },
  { token: 'ILO', termKey: 'ILO' },
  { token: 'FIP', termKey: 'FIP' },
  { token: 'CED', termKey: 'CED' },
  { token: 'DO', termKey: 'DO' },
  { token: 'µmhos/cm', termKey: 'Specific conductance (µmhos/cm)' },
  { token: 'settleable solids', termKey: 'Settleable solids (mL/L)' },
  { token: 'salinisation', termKey: 'Salinisation' },
  { token: 'sludge', termKey: 'Sludge' },
  { token: 'transgenic', termKey: 'Transgenic' },
  { token: 'post-larvae', termKey: 'PL' },
  { token: 'protein retention', termKey: 'PRE' },
  { token: 'N load', termKey: 'N / P load' },
  { token: 'P load', termKey: 'N / P load' },
  { token: 'chloride', termKey: 'Chloride (mg/L)' },
];

for (const item of inlineTriggers) {
  const entry = GLOSSARY_ENTRIES.find((e) => e.term === item.termKey);
  if (entry) {
    GLOSSARY_MATCH_TERMS.push({ pattern: item.token, entry });
  }
}
