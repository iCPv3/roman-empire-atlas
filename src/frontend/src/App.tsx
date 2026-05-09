import L from "leaflet";
import { useEffect, useRef, useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

type ProvinceCategory = "italy-core" | "western" | "eastern" | "african";

interface ProvinceMeta {
  id: string;
  name: string;
  category: ProvinceCategory;
  periods: number[];
}

interface City {
  id: string;
  lat: number;
  lng: number;
  name: string;
  periods: number[];
}

interface PeriodData {
  label: string;
  era: string;
  eraClass: string;
  title: string;
  desc: string;
  stats: { pop: string; area: string; gov: string };
  prompt: string;
  cityIds: string[];
}

// ─── Province Metadata (no coords — GeoJSON supplies those) ──────────────────
// Maps GeoJSON feature names → category + period visibility.
// geoNames: array of name strings that the klokantech GeoJSON uses for this province.

interface ProvinceMetaExtended extends ProvinceMeta {
  geoNames: string[];
  // fallback polygon coords for when GeoJSON is unavailable
  fallbackCoords: [number, number][];
}

const PROVINCES: ProvinceMetaExtended[] = [
  {
    id: "italia",
    name: "ITALIA",
    category: "italy-core",
    periods: [1, 2, 3, 4, 5, 6],
    geoNames: [
      "I",
      "II",
      "III",
      "IV",
      "V",
      "VI",
      "VII",
      "VIII",
      "IX",
      "X",
      "XI",
    ],
    fallbackCoords: [
      [44.5, 7],
      [45.5, 9],
      [46, 11],
      [46.5, 13.5],
      [45.5, 13.8],
      [44, 12.5],
      [43.5, 13.6],
      [42, 14],
      [41, 15.5],
      [40.5, 16.5],
      [40, 18],
      [39, 17],
      [38, 16],
      [37.5, 15.5],
      [38, 13],
      [39, 14.5],
      [40.5, 15],
      [41, 13.5],
      [42, 11.5],
      [43, 10],
      [43.5, 7.5],
      [44, 7],
    ],
  },
  {
    id: "sicilia",
    name: "SICILIA",
    category: "italy-core",
    periods: [2, 3, 4, 5, 6],
    geoNames: ["Sicilia"],
    fallbackCoords: [
      [38.3, 13],
      [38, 12.5],
      [37.5, 12.8],
      [36.8, 14.5],
      [37, 15.3],
      [37.5, 15.5],
      [38.2, 15.6],
      [38.3, 13],
    ],
  },
  {
    id: "sardinia",
    name: "SARDINIA ET CORSICA",
    category: "italy-core",
    periods: [2, 3, 4, 5, 6],
    geoNames: ["Sardinia et Corsica"],
    fallbackCoords: [
      [41.2, 8.2],
      [41, 9.7],
      [39.8, 9.8],
      [39, 9],
      [38.9, 8.4],
      [40, 8.1],
      [41.2, 8.2],
    ],
  },
  {
    id: "hispania_tarraconensis",
    name: "TARRACONENSIS",
    category: "western",
    periods: [2, 3, 4, 5, 6],
    geoNames: ["Tarraconensis"],
    fallbackCoords: [
      [43.5, -8],
      [43.5, -1.5],
      [42.5, 0.5],
      [42, 3],
      [41, 3.3],
      [40, 2],
      [39.5, 0],
      [38.5, -1],
      [37.5, -1.5],
      [36.5, -2],
      [37, -5],
      [38.5, -7],
      [39.5, -7.5],
      [41, -8.5],
      [43.5, -8],
    ],
  },
  {
    id: "hispania_baetica",
    name: "BAETICA",
    category: "western",
    periods: [2, 3, 4, 5, 6],
    geoNames: ["Baetica"],
    fallbackCoords: [
      [37.5, -1.5],
      [36.5, -2],
      [36, -5],
      [35.5, -7],
      [37, -7.5],
      [38, -6],
      [38.5, -4.5],
      [39, -2.5],
      [38, -1.5],
      [37.5, -1.5],
    ],
  },
  {
    id: "lusitania",
    name: "LUSITANIA",
    category: "western",
    periods: [3, 4, 5, 6],
    geoNames: ["Lusitania"],
    fallbackCoords: [
      [42, -8.8],
      [43.5, -8],
      [41, -8.5],
      [39.5, -7.5],
      [38.5, -7],
      [37, -7.5],
      [36.5, -8.5],
      [37.5, -9.5],
      [38.5, -9.5],
      [40, -9],
      [42, -8.8],
    ],
  },
  {
    id: "gallia_narbonensis",
    name: "NARBONENSIS",
    category: "western",
    periods: [3, 4, 5, 6],
    geoNames: ["Narbonensis"],
    fallbackCoords: [
      [43.5, 3],
      [43, 5],
      [43.5, 7],
      [44.5, 7],
      [43.5, 7.5],
      [43, 5.5],
      [42.5, 3],
      [43.5, 3],
    ],
  },
  {
    id: "gallia_lugdunensis",
    name: "LUGDUNENSIS",
    category: "western",
    periods: [3, 4, 5, 6],
    geoNames: ["Lugdunensis"],
    fallbackCoords: [
      [48.5, -3],
      [47.5, -4.5],
      [46, -2],
      [44, -1],
      [43, -1.5],
      [43.5, 3],
      [47, 5],
      [48.5, 4],
      [49.5, 2],
      [48.5, -3],
    ],
  },
  {
    id: "gallia_belgica",
    name: "BELGICA",
    category: "western",
    periods: [3, 4, 5, 6],
    geoNames: ["Belgica"],
    fallbackCoords: [
      [49.5, 2],
      [48.5, 4],
      [47, 5],
      [48.5, 8],
      [50, 7],
      [51, 4],
      [51.5, 2.5],
      [50.5, 1.5],
      [49.5, 2],
    ],
  },
  {
    id: "gallia_aquitania",
    name: "AQUITANIA",
    category: "western",
    periods: [3, 4, 5, 6],
    geoNames: ["Aquitania"],
    fallbackCoords: [
      [44, -1],
      [46, -2],
      [47.5, -4.5],
      [45, -4],
      [43, -2],
      [42.5, 0],
      [43, -1.5],
      [44, -1],
    ],
  },
  {
    id: "britannia",
    name: "BRITANNIA",
    category: "western",
    periods: [4, 5, 6],
    geoNames: ["Britannia"],
    fallbackCoords: [
      [51, -5],
      [51.5, -3],
      [52.5, -1],
      [53.5, -0.5],
      [55, -1.5],
      [56, -3.5],
      [55.5, -5.5],
      [54, -5],
      [53, -4.5],
      [52, -5],
      [51, -5],
    ],
  },
  {
    id: "raetia",
    name: "RAETIA",
    category: "western",
    periods: [4, 5, 6],
    geoNames: ["Raetia"],
    fallbackCoords: [
      [46.5, 7],
      [46, 11],
      [47.5, 13],
      [48, 12],
      [48.5, 10],
      [48, 8],
      [47, 7.5],
      [46.5, 7],
    ],
  },
  {
    id: "noricum",
    name: "NORICUM",
    category: "western",
    periods: [4, 5, 6],
    geoNames: ["Noricum"],
    fallbackCoords: [
      [46, 11],
      [47.5, 13],
      [48, 15],
      [48, 13],
      [47.5, 15],
      [46.5, 15],
      [46, 13.5],
      [46, 11],
    ],
  },
  {
    id: "pannonia_superior",
    name: "PANNONIA SUP.",
    category: "western",
    periods: [4, 5, 6],
    geoNames: ["Pannonia Superior"],
    fallbackCoords: [
      [46.5, 13.5],
      [46, 16],
      [46.5, 18],
      [47, 19],
      [47.5, 17],
      [48, 15],
      [47.5, 13],
      [46.5, 13.5],
    ],
  },
  {
    id: "pannonia_inferior",
    name: "PANNONIA INF.",
    category: "western",
    periods: [4, 5, 6],
    geoNames: ["Pannonia Inferior"],
    fallbackCoords: [
      [46, 16],
      [45.5, 19],
      [45, 20],
      [44.5, 20],
      [44, 19],
      [44.5, 18],
      [45, 17],
      [46.5, 18],
      [46, 16],
    ],
  },
  {
    id: "dalmatia",
    name: "DALMATIA",
    category: "western",
    periods: [3, 4, 5, 6],
    geoNames: ["Dalmatia"],
    fallbackCoords: [
      [44.5, 13.8],
      [45.5, 13.8],
      [45.5, 18],
      [44, 18],
      [43, 17],
      [42.5, 19],
      [41.5, 19.5],
      [41, 17],
      [42, 17],
      [43, 15.5],
      [43.5, 13.6],
      [44.5, 13.8],
    ],
  },
  {
    id: "moesia_superior",
    name: "MOESIA SUP.",
    category: "eastern",
    periods: [4, 5, 6],
    geoNames: ["Moesia Superior"],
    fallbackCoords: [
      [44.5, 20],
      [45, 22],
      [44, 24],
      [43, 24],
      [43, 22],
      [44, 21],
      [44.5, 20],
    ],
  },
  {
    id: "moesia_inferior",
    name: "MOESIA INF.",
    category: "eastern",
    periods: [4, 5, 6, 7],
    geoNames: ["Moesia Inferior"],
    fallbackCoords: [
      [44, 24],
      [45.5, 28.5],
      [44, 29],
      [43.5, 29],
      [42.5, 28],
      [42.5, 26],
      [43, 25],
      [44, 24],
    ],
  },
  {
    id: "dacia",
    name: "DACIA",
    category: "eastern",
    periods: [4, 5],
    geoNames: ["Dacia"],
    fallbackCoords: [
      [46, 20],
      [46, 25],
      [45, 27],
      [43.5, 29],
      [44, 29],
      [45.5, 28.5],
      [45.5, 25],
      [46.5, 25],
      [47, 23],
      [47, 21],
      [46, 20],
    ],
  },
  {
    id: "thracia",
    name: "THRACIA",
    category: "eastern",
    periods: [4, 5, 6, 7],
    geoNames: ["Thracia"],
    fallbackCoords: [
      [42.5, 26],
      [42, 28],
      [41, 28.5],
      [41.5, 26.5],
      [42, 26],
      [42.5, 26],
    ],
  },
  {
    id: "macedonia",
    name: "MACEDONIA",
    category: "eastern",
    periods: [2, 3, 4, 5, 6, 7],
    geoNames: ["Macedonia"],
    fallbackCoords: [
      [41, 21],
      [42, 22],
      [42.5, 26],
      [41.5, 26.5],
      [41, 28.5],
      [40, 26],
      [40.5, 23],
      [41, 21],
    ],
  },
  {
    id: "achaea",
    name: "ACHAIA",
    category: "eastern",
    periods: [2, 3, 4, 5, 6, 7],
    geoNames: ["Achaia"],
    fallbackCoords: [
      [40, 22],
      [40, 26],
      [40.5, 23],
      [38.5, 23.5],
      [37.5, 21.5],
      [36.5, 23],
      [37, 25],
      [38, 26.5],
      [39, 26.5],
      [40, 26],
      [40, 22],
    ],
  },
  {
    id: "asia",
    name: "PROVINCIA ASIA",
    category: "eastern",
    periods: [2, 3, 4, 5, 6, 7],
    geoNames: ["Asia"],
    fallbackCoords: [
      [39, 26.5],
      [40, 28.5],
      [41, 29],
      [41.5, 28],
      [42, 30],
      [40, 33],
      [39, 29],
      [38, 27],
      [39, 26.5],
    ],
  },
  {
    id: "bithynia_pontus",
    name: "BITHYNIA ET PONTUS",
    category: "eastern",
    periods: [3, 4, 5, 6, 7],
    geoNames: ["Bithynia et Pontus"],
    fallbackCoords: [
      [40, 28.5],
      [41, 29],
      [41, 31],
      [42, 33],
      [42, 36],
      [41, 37],
      [40, 35],
      [40, 33],
      [42, 30],
      [41.5, 28],
      [40, 28.5],
    ],
  },
  {
    id: "galatia",
    name: "GALATIA",
    category: "eastern",
    periods: [3, 4, 5, 6, 7],
    geoNames: ["Galatia et Cappadocia"],
    fallbackCoords: [
      [38, 30],
      [40, 33],
      [40, 35],
      [39, 38],
      [38, 38],
      [37, 36.5],
      [37, 34],
      [38, 32],
      [38, 30],
    ],
  },
  {
    id: "cappadocia",
    name: "CAPPADOCIA",
    category: "eastern",
    periods: [4, 5, 6, 7],
    geoNames: [], // combined with Galatia in GeoJSON
    fallbackCoords: [
      [38, 35],
      [40, 35],
      [41, 37],
      [41.5, 40],
      [40.5, 42],
      [39, 40],
      [38, 38],
      [38, 35],
    ],
  },
  {
    id: "cilicia",
    name: "CILICIA",
    category: "eastern",
    periods: [3, 4, 5, 6, 7],
    geoNames: ["Cilicia"],
    fallbackCoords: [
      [37, 35],
      [38, 35],
      [38, 38],
      [37, 37],
      [36.5, 36],
      [36, 34],
      [36, 33],
      [37, 35],
    ],
  },
  {
    id: "syria",
    name: "SYRIA",
    category: "eastern",
    periods: [3, 4, 5, 6, 7],
    geoNames: ["Syria"],
    fallbackCoords: [
      [36.5, 36],
      [37, 40.5],
      [36, 41],
      [35, 40],
      [33.5, 36.5],
      [34, 36],
      [34.5, 35.5],
      [36.5, 36],
    ],
  },
  {
    id: "judaea",
    name: "IUDAEA",
    category: "eastern",
    periods: [3, 4, 5, 6, 7],
    geoNames: ["Iudaea"],
    fallbackCoords: [
      [33.5, 34.5],
      [33.5, 36.5],
      [32.5, 35.5],
      [31.5, 34.5],
      [31, 35],
      [31, 34],
      [32, 34],
      [33.5, 34.5],
    ],
  },
  {
    id: "arabia_petraea",
    name: "ARABIA",
    category: "eastern",
    periods: [4],
    geoNames: ["Arabia"],
    fallbackCoords: [
      [30, 37],
      [31, 37],
      [31, 35],
      [29, 34.8],
      [27, 34],
      [29, 35.5],
      [30, 37],
    ],
  },
  {
    id: "mesopotamia",
    name: "ARM. MESOPOTAMIA",
    category: "eastern",
    periods: [4],
    geoNames: ["Armenia Mesopotamia"],
    fallbackCoords: [
      [37.5, 42],
      [39, 44],
      [37, 46],
      [35, 46],
      [33, 44.5],
      [33, 42],
      [34, 40.5],
      [35, 40],
      [36, 41],
      [37.5, 42],
    ],
  },
  {
    id: "cyrenaica",
    name: "CRETA ET CYRENE",
    category: "african",
    periods: [2, 3, 4, 5, 6, 7],
    geoNames: ["Creta et Cyrene"],
    fallbackCoords: [
      [31.5, 20],
      [33, 21],
      [32, 22],
      [30, 24],
      [29, 25],
      [27, 24],
      [27, 22],
      [29, 20],
      [31.5, 20],
    ],
  },
  {
    id: "africa_proconsularis",
    name: "AFRICA PROCONS.",
    category: "african",
    periods: [2, 3, 4, 5, 6],
    geoNames: ["Africa Proconsularis"],
    fallbackCoords: [
      [37, 10],
      [36.8, 8.5],
      [34.5, 8],
      [33, 8],
      [33, 11.5],
      [35, 10.5],
      [37, 10],
    ],
  },
  {
    id: "numidia",
    name: "NUMIDIA",
    category: "african",
    periods: [3, 4, 5, 6],
    geoNames: ["Numidia"],
    fallbackCoords: [
      [35, 0],
      [35.5, -2],
      [33, -5],
      [31.5, -2],
      [30.5, 3],
      [30, 8],
      [33, 8],
      [34.5, 8],
      [35, 5],
      [35, 0],
    ],
  },
  {
    id: "mauretania_caesariensis",
    name: "MAURETANIA CAES.",
    category: "african",
    periods: [3, 4, 5, 6],
    geoNames: ["Mauretania Caesariensis"],
    fallbackCoords: [
      [35, -5],
      [36, -5],
      [35, -2],
      [35.5, 0],
      [35, 3],
      [33, 3],
      [31, -2],
      [32, -5],
      [35, -5],
    ],
  },
  {
    id: "mauretania_tingitana",
    name: "MAURETANIA TING.",
    category: "african",
    periods: [3, 4, 5, 6],
    geoNames: ["Mauretania Tingitana"],
    fallbackCoords: [
      [35.5, -6],
      [36, -5],
      [35, -5],
      [32, -5],
      [31, -2],
      [30, -5],
      [31, -8],
      [34, -9],
      [35.8, -6.5],
      [35.5, -6],
    ],
  },
  {
    id: "epirus",
    name: "EPIRUS",
    category: "eastern",
    periods: [2, 3, 4, 5, 6],
    geoNames: ["Epirus"],
    fallbackCoords: [
      [39, 20],
      [40, 21],
      [41, 21],
      [41, 19],
      [40, 18],
      [39, 20],
    ],
  },
  {
    id: "aegyptus",
    name: "AEGYPTUS",
    category: "african",
    periods: [3, 4, 5, 6, 7],
    geoNames: ["Aegyptus"],
    fallbackCoords: [
      [31.5, 25],
      [31.5, 32.5],
      [29, 34.8],
      [27, 34],
      [24.5, 35.5],
      [22, 36.5],
      [22, 32],
      [24, 30],
      [27, 27],
      [29, 25],
      [31.5, 25],
    ],
  },
  {
    id: "cyprus",
    name: "CYPRUS",
    category: "eastern",
    periods: [3, 4, 5, 6, 7],
    geoNames: ["Cyprus"],
    fallbackCoords: [
      [35, 33],
      [35.5, 34.5],
      [35, 34.5],
      [34.5, 33.5],
      [35, 33],
    ],
  },
  {
    id: "lycia",
    name: "LYCIA ET PAMPHYLIA",
    category: "eastern",
    periods: [4, 5, 6, 7],
    geoNames: ["Lycia et Pamphylia"],
    fallbackCoords: [
      [37, 29],
      [37.5, 30],
      [36.5, 32],
      [36, 30],
      [37, 29],
    ],
  },
  {
    id: "germ_inferior",
    name: "GERM. INFERIOR",
    category: "western",
    periods: [4, 5, 6],
    geoNames: ["Germania Inferior"],
    fallbackCoords: [
      [50, 6],
      [51.5, 6],
      [52, 8],
      [51, 8],
      [50, 7],
      [50, 6],
    ],
  },
  {
    id: "germ_superior",
    name: "GERM. SUPERIOR",
    category: "western",
    periods: [4, 5, 6],
    geoNames: ["Germania Superior"],
    fallbackCoords: [
      [47.5, 7.5],
      [48.5, 8],
      [49, 9],
      [48.5, 10],
      [47.5, 9.5],
      [47.5, 7.5],
    ],
  },
  {
    id: "alpes_poeninae",
    name: "ALPES GRAIAE",
    category: "western",
    periods: [4, 5, 6],
    geoNames: ["Alpes Graiae et Poeninae"],
    fallbackCoords: [
      [45.5, 6.5],
      [46.5, 7],
      [46, 7.5],
      [45, 7],
      [45.5, 6.5],
    ],
  },
  {
    id: "alpes_cottiae",
    name: "ALPES COTTIAE",
    category: "western",
    periods: [4, 5, 6],
    geoNames: ["Alpes Cottiae"],
    fallbackCoords: [
      [44.5, 6.5],
      [45.5, 7],
      [45, 7.5],
      [44, 7],
      [44.5, 6.5],
    ],
  },
  {
    id: "alpes_maritimae",
    name: "ALPES MARITIMAE",
    category: "western",
    periods: [4, 5, 6],
    geoNames: ["Alpes Maritimae"],
    fallbackCoords: [
      [43.5, 6.5],
      [44.5, 7],
      [44, 7.5],
      [43.5, 7],
      [43.5, 6.5],
    ],
  },
];

// ─── City Definitions ─────────────────────────────────────────────────────────

const CITIES: City[] = [
  {
    id: "rome",
    lat: 41.9,
    lng: 12.5,
    name: "Rome",
    periods: [0, 1, 2, 3, 4, 5, 6, 7],
  },
  {
    id: "carthage",
    lat: 36.85,
    lng: 10.3,
    name: "Carthage",
    periods: [2, 3, 4, 5],
  },
  {
    id: "athens",
    lat: 37.97,
    lng: 23.73,
    name: "Athens",
    periods: [2, 3, 4, 5, 6],
  },
  {
    id: "jerusalem",
    lat: 31.77,
    lng: 35.23,
    name: "Jerusalem",
    periods: [3, 4, 5, 6, 7],
  },
  {
    id: "alexandria",
    lat: 31.2,
    lng: 29.9,
    name: "Alexandria",
    periods: [3, 4, 5, 6, 7],
  },
  {
    id: "londinium",
    lat: 51.51,
    lng: -0.12,
    name: "Londinium",
    periods: [4, 5, 6],
  },
  {
    id: "constantinople",
    lat: 41.01,
    lng: 28.98,
    name: "Constantinople",
    periods: [4, 5, 6, 7],
  },
  {
    id: "antioch",
    lat: 36.2,
    lng: 36.15,
    name: "Antioch",
    periods: [3, 4, 5, 6, 7],
  },
];

// ─── Period Data ──────────────────────────────────────────────────────────────

const PERIODS: PeriodData[] = [
  {
    label: "753 BC",
    era: "Monarchy",
    eraClass: "era-monarchy",
    title: "Kingdom of Rome (753–509 BC)",
    desc: "Rome is nothing more than a small city-state on the banks of the Tiber River, ruled by kings. In 753 BC, the city itself IS the entire territory — no provinces, no peninsula control. The traditional founding date is based on legend; archaeology confirms a hilltop settlement from roughly this period.",
    stats: {
      pop: "~10,000–30,000",
      area: "~5 sq mi (city only)",
      gov: "Monarchy",
    },
    prompt:
      "If you ruled a small city surrounded by powerful neighbors, what would you need to survive and grow?",
    cityIds: ["rome"],
  },
  {
    label: "350 BC",
    era: "Early Republic",
    eraClass: "era-republic",
    title: "Republic Expands in Italy (509–264 BC)",
    desc: "After overthrowing the monarchy (509 BC), Rome establishes a republic and gradually conquers most of the Italian Peninsula through alliances and military campaigns. Sicily has not yet been taken — the First Punic War begins in 264 BC. Roman citizenship is extended to some conquered peoples, building loyalty and manpower.",
    stats: {
      pop: "~1 million (Italy)",
      area: "~50,000 sq mi",
      gov: "Republic",
    },
    prompt:
      "Rome offered some conquered peoples citizenship. Why might this work better than pure military force?",
    cityIds: ["rome"],
  },
  {
    label: "146 BC",
    era: "Punic Wars Era",
    eraClass: "era-republic",
    title: "Rome Defeats Carthage (264–146 BC)",
    desc: "Three wars with Carthage transform Rome from an Italian power into the dominant Mediterranean force. Rome gains Sicily, Sardinia, Corsica, most of Iberia, and destroys Carthage in 146 BC. In the same year, Rome conquers Greece (Macedonia, Achaia). Gaul and Numidia are not yet Roman provinces — Caesar won't cross into Gaul for another century.",
    stats: { pop: "~4 million", area: "~250,000 sq mi", gov: "Republic" },
    prompt:
      "Winning the Punic Wars gave Rome enormous territory. What new challenges might come with controlling so much land?",
    cityIds: ["rome", "carthage", "athens"],
  },
  {
    label: "44 BC",
    era: "Late Republic",
    eraClass: "era-republic",
    title: "Expansion and Crisis (146–27 BC)",
    desc: "Rome conquers the eastern Mediterranean: Anatolia, the Levant, and Egypt. But internal conflict tears the Republic apart—civil wars, political assassinations, and power struggles between generals. Julius Caesar is assassinated in 44 BC.",
    stats: {
      pop: "~20 million",
      area: "~750,000 sq mi",
      gov: "Republic (collapsing)",
    },
    prompt:
      "The Republic's government was designed for a city-state, not an empire. Why might that be a problem?",
    cityIds: [
      "rome",
      "carthage",
      "athens",
      "jerusalem",
      "alexandria",
      "antioch",
    ],
  },
  {
    label: "117 AD",
    era: "Pax Romana",
    eraClass: "era-empire",
    title: "Greatest Extent Under Trajan (27 BC–180 AD)",
    desc: "Augustus establishes the Empire (27 BC). For roughly 200 years, the Pax Romana brings relative peace, expanded trade, and cultural achievement. Under Trajan (117 AD), Rome reaches its maximum size—from Britain to Mesopotamia. Population: an estimated 60–70 million across three continents.",
    stats: {
      pop: "~60–70 million",
      area: "~1.93 million sq mi",
      gov: "Empire (Principate)",
    },
    prompt:
      "The Pax Romana brought prosperity—but who benefited most? Who was left out? Can peace and inequality coexist?",
    cityIds: [
      "rome",
      "carthage",
      "athens",
      "jerusalem",
      "alexandria",
      "londinium",
      "constantinople",
      "antioch",
    ],
  },
  {
    label: "270 AD",
    era: "Crisis",
    eraClass: "era-decline",
    title: "Crisis of the Third Century (180–284 AD)",
    desc: "After Marcus Aurelius (d. 180 AD), the empire enters military anarchy and economic collapse. Over 25 emperors in 50 years. Inflation spirals as emperors debase coinage. Mesopotamia and Arabia Petraea are lost to Persia. The Gallic Empire (260–274 AD) briefly splits off the western provinces, but Aurelian reconquers them by 274 AD. Dacia is on the verge of abandonment.",
    stats: {
      pop: "~50 million (declining)",
      area: "~1.7 million sq mi",
      gov: "Military anarchy",
    },
    prompt:
      "What happens to a society when leadership is unstable and the economy collapses? Where do we see this pattern today?",
    cityIds: ["rome", "athens", "alexandria", "antioch"],
  },
  {
    label: "350 AD",
    era: "Division",
    eraClass: "era-decline",
    title: "Divided Empire (284–395 AD)",
    desc: "Diocletian splits the empire into East and West (284 AD). Constantine legalizes Christianity (313 AD) and founds Constantinople (330 AD). Dacia, Mesopotamia, and Arabia have been permanently lost. The empire is increasingly divided: a prosperous East and a weakening West under constant military pressure.",
    stats: {
      pop: "~45 million",
      area: "~1.5 million sq mi",
      gov: "Divided Empire (East/West)",
    },
    prompt:
      "Why might splitting the empire help with governing? What might it cost in the long run?",
    cityIds: ["rome", "constantinople", "alexandria", "jerusalem", "antioch"],
  },
  {
    label: "476 AD",
    era: "Fall of the West",
    eraClass: "era-decline",
    title: "End of the Western Empire (395–476 AD)",
    desc: "Germanic groups overrun western provinces. Visigoths sack Rome (410 AD), Vandals sack Rome (455 AD). In 476 AD, the last Western emperor is deposed. The Western Roman Empire ends—but the Eastern (Byzantine) Empire survives for nearly 1,000 more years.",
    stats: {
      pop: "~25–30 million (East)",
      area: "~650,000 sq mi (East)",
      gov: "West: collapsed / East: Byzantine Empire",
    },
    prompt:
      "The Western Empire fell, but the Eastern survived 1,000 more years. What does this tell us about why empires fall—and persist?",
    cityIds: ["constantinople", "alexandria", "jerusalem", "antioch"],
  },
];

// ─── Color & Style Helpers ────────────────────────────────────────────────────

const CATEGORY_STYLES: Record<
  ProvinceCategory,
  { fillColor: string; fillOpacity: number; color: string; weight: number }
> = {
  "italy-core": {
    fillColor: "#8B0000",
    fillOpacity: 0.65,
    color: "#cc0000",
    weight: 2,
  },
  western: {
    fillColor: "#c0392b",
    fillOpacity: 0.55,
    color: "#e74c3c",
    weight: 1.5,
  },
  eastern: {
    fillColor: "#8B6914",
    fillOpacity: 0.55,
    color: "#d4af37",
    weight: 1.5,
  },
  african: {
    fillColor: "#6B238E",
    fillOpacity: 0.55,
    color: "#9b59b6",
    weight: 1.5,
  },
};

const DEFAULT_STYLE = {
  fillColor: "#666666",
  fillOpacity: 0.3,
  color: "#888888",
  weight: 1,
};

// Compute centroid from a flat array of [lng, lat] GeoJSON coordinate rings
function getGeoJsonCentroid(
  geometry: GeoJSON.Geometry,
): [number, number] | null {
  let lats: number[] = [];
  let lngs: number[] = [];

  function collectCoords(coords: number[][] | number[][][] | number[][][][]) {
    if (typeof coords[0][0] === "number") {
      for (const c of coords as number[][]) {
        lngs.push(c[0]);
        lats.push(c[1]);
      }
    } else if (typeof coords[0][0][0] === "number") {
      for (const ring of coords as number[][][]) {
        collectCoords(ring);
      }
    } else {
      for (const poly of coords as number[][][][]) {
        collectCoords(poly);
      }
    }
  }

  if (geometry.type === "Polygon") {
    collectCoords(geometry.coordinates);
  } else if (geometry.type === "MultiPolygon") {
    collectCoords(geometry.coordinates);
  } else {
    return null;
  }

  if (!lats.length) return null;
  const lat = lats.reduce((a, b) => a + b, 0) / lats.length;
  const lng = lngs.reduce((a, b) => a + b, 0) / lngs.length;
  return [lat, lng];
}

function getFallbackCentroid(coords: [number, number][]): [number, number] {
  const lat = coords.reduce((s, c) => s + c[0], 0) / coords.length;
  const lng = coords.reduce((s, c) => s + c[1], 0) / coords.length;
  return [lat, lng];
}

// ─── Icon Factories ───────────────────────────────────────────────────────────

function makeCityIcon(): L.DivIcon {
  return L.divIcon({
    html: `<div style="width:10px;height:10px;background:#f4d03f;border:2px solid #fff;border-radius:50%;box-shadow:0 0 8px rgba(244,208,63,0.7)"></div>`,
    iconSize: [10, 10],
    iconAnchor: [5, 5],
    className: "",
  });
}

function makeProvinceLabel(name: string): L.DivIcon {
  return L.divIcon({
    html: `<span class="province-label">${name}</span>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    className: "",
  });
}

// ─── GeoJSON name → province id lookup ───────────────────────────────────────

function buildGeoNameLookup(): Map<string, ProvinceMetaExtended> {
  const map = new Map<string, ProvinceMetaExtended>();
  for (const prov of PROVINCES) {
    for (const geoName of prov.geoNames) {
      map.set(geoName.toLowerCase(), prov);
    }
  }
  return map;
}

const GEO_NAME_LOOKUP = buildGeoNameLookup();

function findProvinceByGeoName(name: string): ProvinceMetaExtended | undefined {
  const lower = name.toLowerCase().trim();
  // Exact match first
  if (GEO_NAME_LOOKUP.has(lower)) return GEO_NAME_LOOKUP.get(lower);
  // Partial match
  for (const [key, prov] of GEO_NAME_LOOKUP.entries()) {
    if (lower.includes(key) || key.includes(lower)) return prov;
  }
  return undefined;
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function App() {
  const [currentPeriod, setCurrentPeriod] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [geoJsonData, setGeoJsonData] =
    useState<GeoJSON.FeatureCollection | null>(null);
  const [geoLoadError, setGeoLoadError] = useState(false);
  const [geoLoading, setGeoLoading] = useState(true);

  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const geoLayersRef = useRef<L.Layer[]>([]);
  const labelMarkersRef = useRef<L.Marker[]>([]);
  const cityMarkersRef = useRef<L.Marker[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Fetch GeoJSON once on mount (10-second timeout, with CDN fallback) ───
  useEffect(() => {
    let cancelled = false;

    async function fetchWithTimeout(
      url: string,
      timeoutMs: number,
    ): Promise<GeoJSON.FeatureCollection> {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const r = await fetch(url, { signal: controller.signal });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<GeoJSON.FeatureCollection>;
      } finally {
        clearTimeout(timeoutId);
      }
    }

    const GEOJSON_SOURCES = [
      "https://raw.githubusercontent.com/klokantech/roman-empire/master/data/provinces.geojson",
      "https://cdn.jsdelivr.net/gh/klokantech/roman-empire@master/data/provinces.geojson",
    ];

    (async () => {
      for (const url of GEOJSON_SOURCES) {
        try {
          const data = await fetchWithTimeout(url, 10000);
          if (!cancelled) {
            setGeoJsonData(data);
            setGeoLoading(false);
          }
          return;
        } catch (err) {
          const name = (err as Error).name;
          if (name === "AbortError") {
            console.warn(`GeoJSON timed out (10s): ${url}`);
          } else {
            console.warn(`GeoJSON fetch failed (${url}):`, err);
          }
        }
      }
      // All sources failed — fall back to hardcoded polygons
      if (!cancelled) {
        console.warn("All GeoJSON sources failed, using fallback polygons");
        setGeoLoadError(true);
        setGeoLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // ── Map initialisation (once) ─────────────────────────────────────────────
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [38, 16],
      zoom: 4,
      minZoom: 3,
      maxZoom: 7,
      zoomControl: true,
    });

    const osmFallback = L.tileLayer(
      "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
        noWrap: true,
      },
    );

    const cartoLayer = L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png",
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
        subdomains: "abcd",
        maxZoom: 19,
        noWrap: true,
      },
    );

    let usingFallback = false;
    cartoLayer.on("tileerror", () => {
      if (!usingFallback) {
        usingFallback = true;
        console.warn("CartoDB tiles failed, switching to OSM fallback");
        map.removeLayer(cartoLayer);
        osmFallback.addTo(map);
      }
    });

    cartoLayer.addTo(map);

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // ── Redraw overlays when period or GeoJSON data changes ───────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map || geoLoading) return;

    // Clear previous layers
    for (const layer of geoLayersRef.current) map.removeLayer(layer);
    for (const marker of labelMarkersRef.current) map.removeLayer(marker);
    for (const marker of cityMarkersRef.current) map.removeLayer(marker);
    geoLayersRef.current = [];
    labelMarkersRef.current = [];
    cityMarkersRef.current = [];

    if (geoJsonData && !geoLoadError) {
      // ── GeoJSON path ──────────────────────────────────────────────────────
      // Build a set of geoNames that should be visible for this period
      const visibleGeoNames = new Set<string>();
      for (const prov of PROVINCES) {
        if (prov.periods.includes(currentPeriod)) {
          for (const gn of prov.geoNames) {
            visibleGeoNames.add(gn.toLowerCase());
          }
        }
      }

      for (const feature of geoJsonData.features) {
        const rawName: string =
          (feature.properties as { name?: string })?.name ?? "";
        const prov = findProvinceByGeoName(rawName);

        // Skip if not visible for this period
        if (prov && !prov.periods.includes(currentPeriod)) continue;
        // Skip unknown provinces entirely (not in our PROVINCES array)
        if (!prov) continue;

        const style = CATEGORY_STYLES[prov.category] ?? DEFAULT_STYLE;

        const geoLayer = L.geoJSON(feature, {
          style: () => ({
            fillColor: style.fillColor,
            fillOpacity: style.fillOpacity,
            color: style.color,
            weight: style.weight,
          }),
          interactive: false,
        }).addTo(map);

        geoLayersRef.current.push(geoLayer);

        // Province label at centroid
        if (feature.geometry) {
          const centroid = getGeoJsonCentroid(
            feature.geometry as GeoJSON.Geometry,
          );
          if (centroid) {
            const labelMarker = L.marker(centroid, {
              icon: makeProvinceLabel(prov.name),
              interactive: false,
            }).addTo(map);
            labelMarkersRef.current.push(labelMarker);
          }
        }
      }

      // Also render fallback-only provinces (geoNames: [] but in period)
      for (const prov of PROVINCES) {
        if (!prov.periods.includes(currentPeriod)) continue;
        if (prov.geoNames.length > 0) continue; // handled by GeoJSON loop
        if (!prov.fallbackCoords.length) continue;

        const style = CATEGORY_STYLES[prov.category] ?? DEFAULT_STYLE;
        const poly = L.polygon(prov.fallbackCoords as [number, number][], {
          color: style.color,
          weight: style.weight,
          fillColor: style.fillColor,
          fillOpacity: style.fillOpacity,
        }).addTo(map);
        geoLayersRef.current.push(poly);

        const centroid = getFallbackCentroid(
          prov.fallbackCoords as [number, number][],
        );
        const labelMarker = L.marker(centroid, {
          icon: makeProvinceLabel(prov.name),
          interactive: false,
        }).addTo(map);
        labelMarkersRef.current.push(labelMarker);
      }
    } else {
      // ── Fallback polygon path (GeoJSON failed to load) ────────────────────
      for (const prov of PROVINCES) {
        if (!prov.periods.includes(currentPeriod)) continue;
        if (!prov.fallbackCoords.length) continue;

        const style = CATEGORY_STYLES[prov.category] ?? DEFAULT_STYLE;
        const poly = L.polygon(prov.fallbackCoords as [number, number][], {
          color: style.color,
          weight: style.weight,
          fillColor: style.fillColor,
          fillOpacity: style.fillOpacity,
        }).addTo(map);
        geoLayersRef.current.push(poly);

        const centroid = getFallbackCentroid(
          prov.fallbackCoords as [number, number][],
        );
        const labelMarker = L.marker(centroid, {
          icon: makeProvinceLabel(prov.name),
          interactive: false,
        }).addTo(map);
        labelMarkersRef.current.push(labelMarker);
      }
    }

    // ── City markers ──────────────────────────────────────────────────────
    const cityIcon = makeCityIcon();
    const period = PERIODS[currentPeriod];
    for (const city of CITIES) {
      if (!period.cityIds.includes(city.id)) continue;
      const marker = L.marker([city.lat, city.lng], { icon: cityIcon })
        .bindTooltip(city.name, {
          permanent: true,
          direction: "top",
          offset: [0, -10],
          className: "city-tooltip",
        })
        .addTo(map);
      cityMarkersRef.current.push(marker);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPeriod, geoJsonData, geoLoadError, geoLoading]);

  // ── Playback ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setCurrentPeriod((prev) => {
          if (prev >= 7) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 2500);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying]);

  const period = PERIODS[currentPeriod];

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentPeriod(Number(e.target.value));
  };

  const handlePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (currentPeriod >= 7) setCurrentPeriod(0);
      setIsPlaying(true);
    }
  };

  return (
    <div
      style={{
        fontFamily: "'Segoe UI', Arial, sans-serif",
        background: "#1a1a2e",
        color: "#eee",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <header
        style={{
          background: "linear-gradient(135deg, #2B3E50, #8B0000)",
          padding: "12px 20px",
          textAlign: "center",
          flexShrink: 0,
        }}
      >
        <h1 style={{ fontSize: "1.3em", color: "#fff", margin: 0 }}>
          Roman Empire: Expansion &amp; Decline
        </h1>
        <p style={{ fontSize: "0.78em", opacity: 0.75, margin: "2px 0 0" }}>
          Drag the slider to travel through 1,200 years of Roman history
        </p>
      </header>

      {/* Slider Row */}
      <div
        style={{
          background: "#16213e",
          padding: "10px 20px",
          display: "flex",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap" as const,
          flexShrink: 0,
          borderBottom: "2px solid #2a2a4a",
        }}
      >
        <label
          htmlFor="year-slider"
          style={{ fontSize: "0.82em", fontWeight: 600, whiteSpace: "nowrap" }}
        >
          Year:
        </label>
        <input
          id="year-slider"
          data-ocid="year-slider"
          type="range"
          min={0}
          max={7}
          step={1}
          value={currentPeriod}
          onChange={handleSliderChange}
          style={{
            flex: 1,
            minWidth: 180,
            cursor: "pointer",
            accentColor: "#8B0000",
            height: 6,
          }}
        />
        <div
          style={{
            fontSize: "1.4em",
            fontWeight: 700,
            color: "#f4d03f",
            minWidth: 90,
            textAlign: "center",
          }}
        >
          {period.label}
        </div>
        <button
          data-ocid="play-btn"
          type="button"
          onClick={handlePlay}
          style={{
            padding: "6px 16px",
            background: "#8B0000",
            color: "white",
            border: "none",
            borderRadius: 6,
            cursor: "pointer",
            fontWeight: 600,
            fontSize: "0.82em",
          }}
        >
          {isPlaying ? "⏸ Pause" : "▶ Play"}
        </button>
        {geoLoading && (
          <span
            style={{ fontSize: "0.72em", opacity: 0.65, whiteSpace: "nowrap" }}
          >
            ⏳ Loading historical boundaries…
          </span>
        )}
        {geoLoadError && (
          <span
            style={{
              fontSize: "0.72em",
              color: "#e74c3c",
              whiteSpace: "nowrap",
            }}
          >
            ⚠ Using approximate boundaries
          </span>
        )}
        {!geoLoading && !geoLoadError && (
          <span
            style={{
              fontSize: "0.72em",
              color: "#2ecc71",
              whiteSpace: "nowrap",
            }}
          >
            ✓ Historical GeoJSON loaded
          </span>
        )}
      </div>

      {/* Legend Row */}
      <div
        style={{
          display: "flex",
          gap: 10,
          flexWrap: "wrap" as const,
          padding: "6px 20px",
          background: "#0f1629",
          flexShrink: 0,
        }}
      >
        {[
          { color: "#8B0000", label: "Core Italy" },
          { color: "#c0392b", label: "Western Provinces" },
          { color: "#8B6914", label: "Eastern Provinces" },
          { color: "#6B238E", label: "Africa / Egypt" },
          { color: "#f4d03f", label: "Major City", circle: true },
        ].map((item) => (
          <div
            key={item.label}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              fontSize: "0.7em",
              color: "#aaa",
            }}
          >
            <div
              style={{
                width: 10,
                height: 10,
                background: item.color,
                borderRadius: item.circle ? "50%" : 2,
                flexShrink: 0,
              }}
            />
            {item.label}
          </div>
        ))}
      </div>

      {/* Main area */}
      <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
        {/* Map */}
        <div
          ref={mapContainerRef}
          data-ocid="map-container"
          style={{ flex: 1, minWidth: 0, height: "100%", zIndex: 1 }}
        />

        {/* Sidebar */}
        <aside
          style={{
            width: 310,
            background: "#16213e",
            padding: 14,
            overflowY: "auto" as const,
            flexShrink: 0,
            borderLeft: "2px solid #2a2a4a",
          }}
        >
          <span className={`era-badge ${period.eraClass}`}>{period.era}</span>

          <div className="info-card" style={{ marginTop: 8 }}>
            <h3>{period.title}</h3>
            <p>{period.desc}</p>
            <div className="stat-row">
              <span>Est. Population</span>
              <strong>{period.stats.pop}</strong>
            </div>
            <div className="stat-row">
              <span>Territory</span>
              <strong>{period.stats.area}</strong>
            </div>
            <div className="stat-row">
              <span>Government</span>
              <strong>{period.stats.gov}</strong>
            </div>
          </div>

          <div className="prompt-box" style={{ marginTop: 10 }}>
            <h4>Think About It</h4>
            <p>{period.prompt}</p>
          </div>

          <div className="teacher-note" style={{ marginTop: 10 }}>
            <strong>Teacher Note:</strong> Province boundaries shown are from
            the Digital Atlas of the Roman Empire (DARE) via
            klokantech/roman-empire open data. They reflect approximately 117 AD
            peak-empire extent. Population figures are scholarly estimates. The
            "fall of Rome" (476 AD) refers to the Western Empire; the Eastern
            (Byzantine) Empire continued to 1453 AD. All dates use BC/AD per NYS
            requirements.
          </div>
        </aside>
      </div>
    </div>
  );
}
