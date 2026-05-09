import L from "leaflet";
import { useEffect, useRef, useState } from "react";

// ─── Types (placeholder until data/romanHistory.ts is available) ──────────────
// TODO: import { getTerritoriesForYear, getRulerForYear, KNOWN_WORLD_REGIONS, bcAdToAuc, aucToBcAd } from './data/romanHistory'

export interface TerritorialEvent {
  id: string;
  romanName: string;
  geoName?: string;
  status:
    | "Socii"
    | "Foederati"
    | "Client Kingdom"
    | "Military Occupation"
    | "Provincia"
    | "Colonia"
    | "Municipium"
    | "Diocesan Province"
    | "Abandoned"
    | "Known World";
  aucStart: number;
  aucEnd?: number;
  coordinates: [number, number][];
  areaSqKm?: number;
  campaign?: string;
  description?: string;
}

export interface RulerRecord {
  name: string;
  title: string;
  aucStart: number;
  aucEnd: number;
  era: "Kingdom" | "Republic" | "Principate" | "Dominate";
}

export interface KnownWorldRegion {
  id: string;
  romanName: string;
  coordinates: [number, number][];
  description?: string;
}

// ─── AUC helpers ──────────────────────────────────────────────────────────────

function aucToBcAd(auc: number): string {
  const ad = auc - 753;
  if (ad <= 0) return `${754 - auc} BC`;
  return `${ad} AD`;
}

function bcAdToAuc(year: number, era: "BC" | "AD"): number {
  if (era === "BC") return 754 - year;
  return year + 753;
}

// ─── Rulers ───────────────────────────────────────────────────────────────────

const RULERS: RulerRecord[] = [
  { name: "Romulus", title: "Rex", aucStart: 1, aucEnd: 38, era: "Kingdom" },
  {
    name: "Numa Pompilius",
    title: "Rex",
    aucStart: 38,
    aucEnd: 93,
    era: "Kingdom",
  },
  {
    name: "Tullus Hostilius",
    title: "Rex",
    aucStart: 93,
    aucEnd: 114,
    era: "Kingdom",
  },
  {
    name: "Ancus Marcius",
    title: "Rex",
    aucStart: 114,
    aucEnd: 138,
    era: "Kingdom",
  },
  {
    name: "Tarquinius Priscus",
    title: "Rex",
    aucStart: 138,
    aucEnd: 176,
    era: "Kingdom",
  },
  {
    name: "Servius Tullius",
    title: "Rex",
    aucStart: 176,
    aucEnd: 219,
    era: "Kingdom",
  },
  {
    name: "Tarquinius Superbus",
    title: "Rex",
    aucStart: 219,
    aucEnd: 244,
    era: "Kingdom",
  },
  {
    name: "Senate / Consuls",
    title: "Consules",
    aucStart: 245,
    aucEnd: 705,
    era: "Republic",
  },
  {
    name: "Julius Caesar",
    title: "Dictator Perpetuo",
    aucStart: 706,
    aucEnd: 710,
    era: "Republic",
  },
  {
    name: "Mark Antony / Octavian",
    title: "Triumviri",
    aucStart: 710,
    aucEnd: 726,
    era: "Republic",
  },
  {
    name: "Augustus",
    title: "Princeps / Imperator",
    aucStart: 727,
    aucEnd: 767,
    era: "Principate",
  },
  {
    name: "Tiberius",
    title: "Imperator",
    aucStart: 767,
    aucEnd: 790,
    era: "Principate",
  },
  {
    name: "Caligula",
    title: "Imperator",
    aucStart: 790,
    aucEnd: 794,
    era: "Principate",
  },
  {
    name: "Claudius",
    title: "Imperator",
    aucStart: 794,
    aucEnd: 807,
    era: "Principate",
  },
  {
    name: "Nero",
    title: "Imperator",
    aucStart: 807,
    aucEnd: 821,
    era: "Principate",
  },
  {
    name: "Vespasian",
    title: "Imperator",
    aucStart: 822,
    aucEnd: 832,
    era: "Principate",
  },
  {
    name: "Domitian",
    title: "Imperator",
    aucStart: 834,
    aucEnd: 849,
    era: "Principate",
  },
  {
    name: "Nerva",
    title: "Imperator",
    aucStart: 849,
    aucEnd: 851,
    era: "Principate",
  },
  {
    name: "Trajan",
    title: "Imperator / Optimus Princeps",
    aucStart: 851,
    aucEnd: 870,
    era: "Principate",
  },
  {
    name: "Hadrian",
    title: "Imperator",
    aucStart: 870,
    aucEnd: 891,
    era: "Principate",
  },
  {
    name: "Antoninus Pius",
    title: "Imperator",
    aucStart: 891,
    aucEnd: 914,
    era: "Principate",
  },
  {
    name: "Marcus Aurelius",
    title: "Imperator / Philosophus",
    aucStart: 914,
    aucEnd: 933,
    era: "Principate",
  },
  {
    name: "Commodus",
    title: "Imperator",
    aucStart: 933,
    aucEnd: 945,
    era: "Principate",
  },
  {
    name: "Septimius Severus",
    title: "Imperator",
    aucStart: 946,
    aucEnd: 961,
    era: "Principate",
  },
  {
    name: "Crisis Emperors",
    title: "Imperatores (multiple)",
    aucStart: 962,
    aucEnd: 1036,
    era: "Principate",
  },
  {
    name: "Diocletian",
    title: "Dominus et Augustus",
    aucStart: 1037,
    aucEnd: 1057,
    era: "Dominate",
  },
  {
    name: "Constantine I",
    title: "Augustus / Victor",
    aucStart: 1059,
    aucEnd: 1083,
    era: "Dominate",
  },
  {
    name: "Valentinian I / Valens",
    title: "Augusti (East/West)",
    aucStart: 1117,
    aucEnd: 1131,
    era: "Dominate",
  },
  {
    name: "Theodosius I",
    title: "Augustus / Magnus",
    aucStart: 1132,
    aucEnd: 1148,
    era: "Dominate",
  },
  {
    name: "Honorius / Arcadius",
    title: "Augusti (Divided)",
    aucStart: 1148,
    aucEnd: 1175,
    era: "Dominate",
  },
  {
    name: "Valentinian III",
    title: "Augustus (West)",
    aucStart: 1176,
    aucEnd: 1208,
    era: "Dominate",
  },
  {
    name: "Romulus Augustulus",
    title: "Augustus (West, Last)",
    aucStart: 1226,
    aucEnd: 1229,
    era: "Dominate",
  },
];

function getRulerForYear(aucYear: number): RulerRecord {
  for (let i = RULERS.length - 1; i >= 0; i--) {
    const r = RULERS[i];
    if (aucYear >= r.aucStart && aucYear <= r.aucEnd) return r;
  }
  if (aucYear < 245) return RULERS[0];
  if (aucYear < 727)
    return {
      name: "Senate / Consuls",
      title: "Consules",
      aucStart: aucYear,
      aucEnd: aucYear,
      era: "Republic",
    };
  if (aucYear < 1037)
    return {
      name: "Emperor",
      title: "Imperator",
      aucStart: aucYear,
      aucEnd: aucYear,
      era: "Principate",
    };
  return {
    name: "Augustus",
    title: "Dominus",
    aucStart: aucYear,
    aucEnd: aucYear,
    era: "Dominate",
  };
}

// ─── Territory Status color map ───────────────────────────────────────────────

type TerritoryStatus =
  | "Socii"
  | "Foederati"
  | "Client Kingdom"
  | "Military Occupation"
  | "Provincia"
  | "Colonia"
  | "Municipium"
  | "Diocesan Province"
  | "Abandoned"
  | "Known World";

const STATUS_STYLES: Record<
  TerritoryStatus,
  { fillColor: string; fillOpacity: number; color: string; weight: number }
> = {
  Socii: {
    fillColor: "#f5e6a3",
    fillOpacity: 0.6,
    color: "#c8aa30",
    weight: 1.5,
  },
  Foederati: {
    fillColor: "#b8e6b8",
    fillOpacity: 0.6,
    color: "#3a8a3a",
    weight: 1.5,
  },
  "Client Kingdom": {
    fillColor: "#d4b8e6",
    fillOpacity: 0.6,
    color: "#8a3ab8",
    weight: 1.5,
  },
  "Military Occupation": {
    fillColor: "#f5a623",
    fillOpacity: 0.7,
    color: "#c0780a",
    weight: 2,
  },
  Provincia: {
    fillColor: "#c0392b",
    fillOpacity: 0.65,
    color: "#8b0000",
    weight: 1.5,
  },
  Colonia: {
    fillColor: "#8b0000",
    fillOpacity: 0.75,
    color: "#5a0000",
    weight: 2,
  },
  Municipium: {
    fillColor: "#e74c3c",
    fillOpacity: 0.6,
    color: "#c0392b",
    weight: 1,
  },
  "Diocesan Province": {
    fillColor: "#6b0020",
    fillOpacity: 0.7,
    color: "#3a0010",
    weight: 1.5,
  },
  Abandoned: {
    fillColor: "#888888",
    fillOpacity: 0.3,
    color: "#555",
    weight: 1,
  },
  "Known World": {
    fillColor: "#4a6fa5",
    fillOpacity: 0.2,
    color: "#2a4a85",
    weight: 1,
  },
};

// ─── Province data (year-keyed AUC ranges) ────────────────────────────────────

interface Province {
  id: string;
  romanName: string;
  geoNames: string[];
  fallbackCoords: [number, number][];
  aucStart: number;
  aucEnd: number;
  status: TerritoryStatus;
  areaSqKm: number;
  campaign: string;
  description: string;
}

const PROVINCES: Province[] = [
  {
    id: "italia_socii",
    romanName: "ITALIA (Socii)",
    geoNames: [],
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
    ],
    aucStart: 1,
    aucEnd: 664,
    status: "Socii",
    areaSqKm: 301000,
    campaign: "Roman Founding / Italic Wars — Latin League",
    description:
      "Italia as an alliance of Latin and Italic peoples (Socii) before the Social War (89 BC, AUC 664). Rome led but did not directly govern the peninsula.",
  },
  {
    id: "italia",
    romanName: "ITALIA",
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
    ],
    aucStart: 664,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 301000,
    campaign: "Social War — Lex Julia (89 BC) grants Roman citizenship",
    description:
      "The Italian peninsula — heartland of Roman civilization, fully integrated after the Social War. Encompassing the seven Augustan regions plus the Po Valley.",
  },
  {
    id: "sicilia",
    romanName: "SICILIA",
    geoNames: ["Sicilia"],
    fallbackCoords: [
      [38.3, 13],
      [38, 12.5],
      [37.5, 12.8],
      [36.8, 14.5],
      [37, 15.3],
      [37.5, 15.5],
      [38.2, 15.6],
    ],
    aucStart: 508,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 25711,
    campaign: "First Punic War (264–241 BC)",
    description:
      "Rome's first overseas province, seized from Carthage. Granary of the Republic.",
  },
  {
    id: "sardinia",
    romanName: "SARDINIA ET CORSICA",
    geoNames: ["Sardinia et Corsica"],
    fallbackCoords: [
      [41.2, 8.2],
      [41, 9.7],
      [39.8, 9.8],
      [39, 9],
      [38.9, 8.4],
      [40, 8.1],
    ],
    aucStart: 519,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 31257,
    campaign: "Aftermath of First Punic War (238 BC)",
    description:
      "Seized from Carthage. Combined province with Corsica from 227 BC.",
  },
  {
    id: "hispania_tarraconensis",
    romanName: "TARRACONENSIS",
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
    ],
    aucStart: 554,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 324000,
    campaign: "Second Punic War / Hispania Campaigns",
    description:
      "Largest Iberian province spanning northeast and central Hispania.",
  },
  {
    id: "hispania_baetica",
    romanName: "BAETICA",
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
    ],
    aucStart: 554,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 88000,
    campaign: "Hispania Ulterior division (197 BC)",
    description:
      "Fertile southern Hispania along the Baetis (Guadalquivir) River.",
  },
  {
    id: "lusitania",
    romanName: "LUSITANIA",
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
    ],
    aucStart: 657,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 91000,
    campaign: "Lusitanian War (155–139 BC)",
    description:
      "Western Iberian province corresponding roughly to modern Portugal.",
  },
  {
    id: "gallia_narbonensis",
    romanName: "NARBONENSIS",
    geoNames: ["Narbonensis"],
    fallbackCoords: [
      [43.5, 3],
      [43, 5],
      [43.5, 7],
      [44.5, 7],
      [43.5, 7.5],
      [43, 5.5],
      [42.5, 3],
    ],
    aucStart: 629,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 98000,
    campaign: "Southern Gaul Campaigns (125–121 BC)",
    description:
      "Rome's first trans-Alpine province — 'Provincia' par excellence.",
  },
  {
    id: "gallia_militaris",
    romanName: "GALLIA (Occ.)",
    geoNames: [],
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
      [50, 7],
      [51, 4],
      [51.5, 2.5],
      [50.5, 1.5],
      [50, 6],
      [48.5, 8],
      [47, 7.5],
    ],
    aucStart: 695,
    aucEnd: 709,
    status: "Military Occupation",
    areaSqKm: 406000,
    campaign: "Caesar's Gallic Wars (58–50 BC) — active conquest phase",
    description:
      "Transalpine Gaul under active military occupation during Caesar's campaigns (58–44 BC). Formalized as three provinces by Augustus in 27 BC (AUC 726).",
  },
  {
    id: "gallia_lugdunensis",
    romanName: "LUGDUNENSIS",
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
    ],
    aucStart: 709,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 188000,
    campaign: "Caesar's Gallic Wars (58–50 BC)",
    description:
      "Central Gaul centered on Lugdunum (Lyon), capital of the Three Gauls.",
  },
  {
    id: "gallia_belgica",
    romanName: "BELGICA",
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
    ],
    aucStart: 709,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 120000,
    campaign: "Caesar's Gallic Wars (58–50 BC)",
    description:
      "Northern Gaul between the Rhine and Seine. 'The Belgae are the bravest' — Caesar.",
  },
  {
    id: "gallia_aquitania",
    romanName: "AQUITANIA",
    geoNames: ["Aquitania"],
    fallbackCoords: [
      [44, -1],
      [46, -2],
      [47.5, -4.5],
      [45, -4],
      [43, -2],
      [42.5, 0],
      [43, -1.5],
    ],
    aucStart: 709,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 98000,
    campaign: "Caesar's Gallic Wars (58–50 BC)",
    description: "Southwest Gaul from the Garonne to the Pyrenees.",
  },
  {
    id: "britannia_militaris",
    romanName: "BRITANNIA (Occ.)",
    geoNames: [],
    fallbackCoords: [
      [51, -5],
      [51.5, -3],
      [52.5, -1],
      [53.5, -0.5],
      [55, -1.5],
      [55.5, -5.5],
      [54, -5],
      [53, -4.5],
      [52, -5],
    ],
    aucStart: 796,
    aucEnd: 800,
    status: "Military Occupation",
    areaSqKm: 90000,
    campaign: "Claudian Invasion (43–47 AD) — pre-province occupation phase",
    description:
      "Britannia under active military occupation (43–47 AD) before formal organization as a province under Aulus Plautius.",
  },
  {
    id: "britannia",
    romanName: "BRITANNIA",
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
    ],
    aucStart: 800,
    aucEnd: 1170,
    status: "Provincia",
    areaSqKm: 130000,
    campaign: "Claudian Invasion (43 AD)",
    description:
      "Island province north of Gallia. Hadrian's Wall marked the northern limit.",
  },
  {
    id: "raetia",
    romanName: "RAETIA",
    geoNames: ["Raetia"],
    fallbackCoords: [
      [46.5, 7],
      [46, 11],
      [47.5, 13],
      [48, 12],
      [48.5, 10],
      [48, 8],
      [47, 7.5],
    ],
    aucStart: 749,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 48000,
    campaign: "Alpine Campaigns of Augustus (16–15 BC)",
    description:
      "Alpine province protecting the passes between Italia and the Danube.",
  },
  {
    id: "noricum",
    romanName: "NORICUM",
    geoNames: ["Noricum"],
    fallbackCoords: [
      [46, 11],
      [47.5, 13],
      [48, 15],
      [48, 13],
      [47.5, 15],
      [46.5, 15],
      [46, 13.5],
    ],
    aucStart: 749,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 40000,
    campaign: "Alpine Campaigns of Augustus (16–15 BC)",
    description: "Alpine province rich in iron deposits, annexed peacefully.",
  },
  {
    id: "pannonia_superior",
    romanName: "PANNONIA SUP.",
    geoNames: ["Pannonia Superior"],
    fallbackCoords: [
      [46.5, 13.5],
      [46, 16],
      [46.5, 18],
      [47, 19],
      [47.5, 17],
      [48, 15],
      [47.5, 13],
    ],
    aucStart: 762,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 65000,
    campaign: "Pannonian Campaigns (35–9 BC)",
    description:
      "Upper Danube frontier province — key zone between Italia and the Germanic border.",
  },
  {
    id: "pannonia_inferior",
    romanName: "PANNONIA INF.",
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
    ],
    aucStart: 820,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 55000,
    campaign: "Trajan's administrative reorganization",
    description:
      "Lower Pannonia along the middle Danube, site of Aquincum (Budapest).",
  },
  {
    id: "dalmatia",
    romanName: "DALMATIA",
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
    ],
    aucStart: 706,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 106000,
    campaign: "Illyrian Wars (completed under Augustus)",
    description: "Eastern Adriatic coast province — rugged Illyrian territory.",
  },
  {
    id: "moesia_superior",
    romanName: "MOESIA SUP.",
    geoNames: ["Moesia Superior"],
    fallbackCoords: [
      [44.5, 20],
      [45, 22],
      [44, 24],
      [43, 24],
      [43, 22],
      [44, 21],
    ],
    aucStart: 798,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 88000,
    campaign: "Moesian Campaign (formalized 45 AD)",
    description:
      "Upper Danube-Sava region, key province protecting the path to Macedonia.",
  },
  {
    id: "moesia_inferior",
    romanName: "MOESIA INF.",
    geoNames: ["Moesia Inferior"],
    fallbackCoords: [
      [44, 24],
      [45.5, 28.5],
      [44, 29],
      [43.5, 29],
      [42.5, 28],
      [42.5, 26],
      [43, 25],
    ],
    aucStart: 851,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 72000,
    campaign: "Domitian's Dacian-Moesian Wars (86–88 AD)",
    description: "Lower Danube province between the Balkans and the Black Sea.",
  },
  {
    id: "dacia",
    romanName: "DACIA",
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
    ],
    aucStart: 859,
    aucEnd: 1027,
    status: "Provincia",
    areaSqKm: 158000,
    campaign: "Trajan's Dacian Wars (101–102, 105–106 AD)",
    description:
      "Transylvanian gold-rich province won by Trajan. Abandoned by Aurelian ca. 271 AD.",
  },
  {
    id: "dacia_abandoned",
    romanName: "DACIA (Aband.)",
    geoNames: [],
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
    ],
    aucStart: 1024,
    aucEnd: 1229,
    status: "Abandoned",
    areaSqKm: 158000,
    campaign: "Aurelian Evacuation (271 AD) — Dacia abandoned to Visigoths",
    description:
      "Dacia abandoned by Emperor Aurelian ca. 271 AD. Roman legions and civilians withdrawn south of the Danube. Territory yielded to Visigothic and Carpi peoples.",
  },
  {
    id: "thracia_client",
    romanName: "THRACIA (Client)",
    geoNames: [],
    fallbackCoords: [
      [42.5, 26],
      [42, 28],
      [41, 28.5],
      [41.5, 26.5],
      [42, 26],
    ],
    aucStart: 727,
    aucEnd: 799,
    status: "Client Kingdom",
    areaSqKm: 45000,
    campaign: "Thracian client kingdom under Augustus — Odrysian dynasty",
    description:
      "Thracia as a client kingdom under the Odrysian dynasty, aligned with Rome from Augustus. Formally annexed by Claudius in 46 AD (AUC 799).",
  },
  {
    id: "thracia",
    romanName: "THRACIA",
    geoNames: ["Thracia"],
    fallbackCoords: [
      [42.5, 26],
      [42, 28],
      [41, 28.5],
      [41.5, 26.5],
      [42, 26],
    ],
    aucStart: 799,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 45000,
    campaign: "Annexation under Claudius (46 AD)",
    description:
      "Former client kingdom. Key corridor between the Balkans and the Bosphorus.",
  },
  {
    id: "macedonia",
    romanName: "MACEDONIA",
    geoNames: ["Macedonia"],
    fallbackCoords: [
      [41, 21],
      [42, 22],
      [42.5, 26],
      [41.5, 26.5],
      [41, 28.5],
      [40, 26],
      [40.5, 23],
    ],
    aucStart: 607,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 55000,
    campaign: "Third Macedonian War (171–168 BC)",
    description:
      "First Roman province in the Balkans, after defeating Perseus at Pydna (168 BC).",
  },
  {
    id: "achaea",
    romanName: "ACHAIA",
    geoNames: ["Achaia"],
    fallbackCoords: [
      [40, 22],
      [40, 26],
      [38.5, 23.5],
      [37.5, 21.5],
      [36.5, 23],
      [37, 25],
      [38, 26.5],
      [39, 26.5],
    ],
    aucStart: 607,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 50000,
    campaign: "Achaean War — Corinth destroyed (146 BC)",
    description: "Roman province encompassing mainland Greece.",
  },
  {
    id: "asia",
    romanName: "PROVINCIA ASIA",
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
    ],
    aucStart: 621,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 180000,
    campaign: "Bequest of Attalus III of Pergamon (133 BC)",
    description:
      "Wealthiest Roman province — home of Ephesus, Smyrna, and Pergamon.",
  },
  {
    id: "bithynia_pontus",
    romanName: "BITHYNIA ET PONTUS",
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
    ],
    aucStart: 621,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 95000,
    campaign: "Bithynian Bequest (74 BC) / Pompey's Eastern Settlement",
    description: "Northern Anatolian province along the Black Sea coast.",
  },
  {
    id: "galatia",
    romanName: "GALATIA",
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
    ],
    aucStart: 728,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 78000,
    campaign: "Annexation after Amyntas' death (25 BC)",
    description:
      "Central Anatolian plateau settled by Galatian Celts, made province by Augustus.",
  },
  {
    id: "cappadocia",
    romanName: "CAPPADOCIA",
    geoNames: [],
    fallbackCoords: [
      [38, 35],
      [40, 35],
      [41, 37],
      [41.5, 40],
      [40.5, 42],
      [39, 40],
      [38, 38],
    ],
    aucStart: 790,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 80000,
    campaign: "Annexation by Tiberius (17 AD)",
    description: "Eastern Anatolian province, key buffer against Parthia.",
  },
  {
    id: "cilicia",
    romanName: "CILICIA",
    geoNames: ["Cilicia"],
    fallbackCoords: [
      [37, 35],
      [38, 35],
      [38, 38],
      [37, 37],
      [36.5, 36],
      [36, 34],
      [36, 33],
    ],
    aucStart: 687,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 40000,
    campaign: "Pompey's Cilician Campaign (67 BC)",
    description: "Southern Anatolian coastal province. Cicero governed here.",
  },
  {
    id: "syria",
    romanName: "SYRIA",
    geoNames: ["Syria"],
    fallbackCoords: [
      [36.5, 36],
      [37, 40.5],
      [36, 41],
      [35, 40],
      [33.5, 36.5],
      [34, 36],
      [34.5, 35.5],
    ],
    aucStart: 691,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 185000,
    campaign: "Pompey's Eastern Campaign (66–63 BC)",
    description:
      "Richest eastern province. Antioch served as eastern imperial capital.",
  },
  {
    id: "judaea_client",
    romanName: "IUDAEA (Client)",
    geoNames: [],
    fallbackCoords: [
      [33.5, 34.5],
      [33.5, 36.5],
      [32.5, 35.5],
      [31.5, 34.5],
      [31, 35],
      [31, 34],
      [32, 34],
    ],
    aucStart: 691,
    aucEnd: 759,
    status: "Client Kingdom",
    areaSqKm: 22000,
    campaign: "Pompey's Jerusalem (63 BC) — Herodian client kingdom",
    description:
      "Judaea as a client kingdom under the Hasmonean then Herodian dynasties (63 BC – 6 AD). Herod the Great ruled as rex socius under Augustus.",
  },
  {
    id: "judaea",
    romanName: "IUDAEA",
    geoNames: ["Iudaea"],
    fallbackCoords: [
      [33.5, 34.5],
      [33.5, 36.5],
      [32.5, 35.5],
      [31.5, 34.5],
      [31, 35],
      [31, 34],
      [32, 34],
    ],
    aucStart: 759,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 22000,
    campaign: "Pompey's siege of Jerusalem (63 BC) / Jewish Wars (66–73 AD)",
    description:
      "Contested eastern province, directly administered from 6 AD. Jewish revolts (66–73, 132–135 AD) reshaped it into Syria Palaestina.",
  },
  {
    id: "arabia_petraea",
    romanName: "ARABIA",
    geoNames: ["Arabia"],
    fallbackCoords: [
      [30, 37],
      [31, 37],
      [31, 35],
      [29, 34.8],
      [27, 34],
      [29, 35.5],
    ],
    aucStart: 859,
    aucEnd: 980,
    status: "Provincia",
    areaSqKm: 50000,
    campaign: "Trajan's annexation of the Nabataean Kingdom (106 AD)",
    description:
      "Province encompassing the Nabataean Kingdom — incense and spice trade routes.",
  },
  {
    id: "mesopotamia",
    romanName: "MESOPOTAMIA",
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
    ],
    aucStart: 869,
    aucEnd: 870,
    status: "Provincia",
    areaSqKm: 180000,
    campaign: "Trajan's Parthian Campaign (114–116 AD)",
    description: "Briefly held by Trajan. Abandoned by Hadrian in 117 AD.",
  },
  {
    id: "cyrenaica",
    romanName: "CRETA ET CYRENE",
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
    ],
    aucStart: 700,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 85000,
    campaign: "Cyrene bequest (74 BC) / Crete subjugated (67 BC)",
    description:
      "Combined Libyan-Cretan province. Cyrene — intellectual capital of Greek Africa.",
  },
  {
    id: "africa_proconsularis",
    romanName: "AFRICA PROCONS.",
    geoNames: ["Africa Proconsularis"],
    fallbackCoords: [
      [37, 10],
      [36.8, 8.5],
      [34.5, 8],
      [33, 8],
      [33, 11.5],
      [35, 10.5],
    ],
    aucStart: 607,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 120000,
    campaign: "Third Punic War — Destruction of Carthage (146 BC)",
    description:
      "Established on the ruins of Carthage. Supplied a third of Rome's grain.",
  },
  {
    id: "numidia_client",
    romanName: "NUMIDIA (Client)",
    geoNames: [],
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
    ],
    aucStart: 607,
    aucEnd: 649,
    status: "Client Kingdom",
    areaSqKm: 200000,
    campaign: "Numidia allied after Third Punic War — client kingdom",
    description:
      "Numidia as a client kingdom after Carthage's destruction (146 BC). Massinissa and his successors ruled as rex socius until Jugurtha's war forced full annexation.",
  },
  {
    id: "numidia",
    romanName: "NUMIDIA",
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
    ],
    aucStart: 649,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 200000,
    campaign: "Jugurthine War (112–105 BC)",
    description:
      "North African province west of Carthage. Won by Marius after the Jugurthine War.",
  },
  {
    id: "mauretania_caesariensis",
    romanName: "MAURETANIA CAES.",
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
    ],
    aucStart: 794,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 260000,
    campaign: "Annexation of Mauretania by Claudius (40–44 AD)",
    description:
      "Eastern half of the former Mauretanian kingdom, capital at Caesarea.",
  },
  {
    id: "mauretania_tingitana",
    romanName: "MAURETANIA TING.",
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
    ],
    aucStart: 794,
    aucEnd: 1170,
    status: "Provincia",
    areaSqKm: 140000,
    campaign: "Annexation of Mauretania by Claudius (40–44 AD)",
    description:
      "Western Mauretania, capital at Tingis (Tangier). Most isolated Roman province.",
  },
  {
    id: "epirus",
    romanName: "EPIRUS",
    geoNames: ["Epirus"],
    fallbackCoords: [
      [39, 20],
      [40, 21],
      [41, 21],
      [41, 19],
      [40, 18],
    ],
    aucStart: 585,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 19000,
    campaign: "Aemilius Paullus' destruction of Epirus (167 BC)",
    description:
      "Northwestern Greek province, site of Caesar's confrontation with Pompey.",
  },
  {
    id: "aegyptus",
    romanName: "AEGYPTUS",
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
    ],
    aucStart: 724,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 1001000,
    campaign: "Battle of Actium — Death of Antony and Cleopatra (31 BC)",
    description:
      "Imperial breadbasket. Augustus treated Egypt as personal property — senators banned without permission.",
  },
  {
    id: "cyprus",
    romanName: "CYPRUS",
    geoNames: ["Cyprus"],
    fallbackCoords: [
      [35, 33],
      [35.5, 34.5],
      [35, 34.5],
      [34.5, 33.5],
    ],
    aucStart: 688,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 9251,
    campaign: "Publius Clodius seizure from Ptolemies (58 BC)",
    description: "Eastern Mediterranean island, copper-producing province.",
  },
  {
    id: "lycia",
    romanName: "LYCIA ET PAMPHYLIA",
    geoNames: ["Lycia et Pamphylia"],
    fallbackCoords: [
      [37, 29],
      [37.5, 30],
      [36.5, 32],
      [36, 30],
    ],
    aucStart: 796,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 28000,
    campaign: "Claudian annexation (43 AD)",
    description:
      "Southern Anatolian coastal province. Home of the Lycian League.",
  },
  {
    id: "germ_inferior",
    romanName: "GERM. INFERIOR",
    geoNames: ["Germania Inferior"],
    fallbackCoords: [
      [50, 6],
      [51.5, 6],
      [52, 8],
      [51, 8],
      [50, 7],
    ],
    aucStart: 757,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 38000,
    campaign: "Rhine Frontier Establishment by Drusus (12 BC)",
    description: "Lower Rhine frontier province guarding the Germanic border.",
  },
  {
    id: "germ_superior",
    romanName: "GERM. SUPERIOR",
    geoNames: ["Germania Superior"],
    fallbackCoords: [
      [47.5, 7.5],
      [48.5, 8],
      [49, 9],
      [48.5, 10],
      [47.5, 9.5],
    ],
    aucStart: 757,
    aucEnd: 1229,
    status: "Provincia",
    areaSqKm: 45000,
    campaign: "Rhine Frontier Establishment by Drusus (12 BC)",
    description:
      "Upper Rhine province from Basilia (Basel) to Mogontiacum (Mainz).",
  },
  // ─── Foederati — Visigoth settlement in Moesia (376 AD, AUC 1129) ──────────
  {
    id: "moesia_foederati",
    romanName: "MOESIA (Foederati)",
    geoNames: [],
    fallbackCoords: [
      [44.5, 20],
      [45, 22],
      [44, 24],
      [43, 24],
      [43, 22],
      [44, 21],
      [44, 24],
      [45.5, 28.5],
      [44, 29],
      [43.5, 29],
      [42.5, 28],
      [42.5, 26],
    ],
    aucStart: 1129,
    aucEnd: 1229,
    status: "Foederati",
    areaSqKm: 130000,
    campaign:
      "Visigoth Foedus (376 AD) — Adrianople 378 AD / Theodosius Treaty",
    description:
      "Visigoths settled in Moesia as Foederati (treaty-bound allies) under Emperor Valens in 376 AD. Led to Battle of Adrianople (378 AD) and Theodosius' foedus granting them land in exchange for military service.",
  },
  // ─── Socii — Etruscan confederation before Latin dominance ────────────────
  {
    id: "etruria_socii",
    romanName: "ETRURIA (Socii)",
    geoNames: [],
    fallbackCoords: [
      [43.5, 10],
      [44, 11],
      [44, 12.5],
      [43, 12],
      [42, 12],
      [41.5, 12],
      [42, 11],
      [42.5, 10.5],
    ],
    aucStart: 245,
    aucEnd: 450,
    status: "Socii",
    areaSqKm: 25000,
    campaign: "Etruscan-Roman Wars / alliance (509–300 BC)",
    description:
      "Etruria as a loose confederation of allied city-states (Socii) with Rome during the early Republic. Etruscan cities progressively lost independence through the 4th–3rd century BC wars.",
  },
  {
    id: "samnium_socii",
    romanName: "SAMNIUM (Socii)",
    geoNames: [],
    fallbackCoords: [
      [41.5, 14],
      [41, 15.5],
      [40.5, 16],
      [40, 15.5],
      [40, 14.5],
      [41, 14],
    ],
    aucStart: 340,
    aucEnd: 664,
    status: "Socii",
    areaSqKm: 14000,
    campaign: "Samnite Wars (343–290 BC) — forced Socii alliance",
    description:
      "Samnium as allied territory (Socii) after the three Samnite Wars. Samnites retained internal governance but provided troops to Rome until the Social War (89 BC).",
  },
];

// ─── Known World Regions (non-Roman) ─────────────────────────────────────────

const KNOWN_WORLD_REGIONS: KnownWorldRegion[] = [
  {
    id: "parthia",
    romanName: "PARTHIA / PERSIA",
    coordinates: [
      [36, 40],
      [38, 44],
      [38, 48],
      [36, 52],
      [32, 56],
      [28, 58],
      [28, 52],
      [30, 44],
      [32, 40],
      [34, 38],
    ],
    description:
      "The Parthian Empire — Rome's great eastern rival. Never conquered.",
  },
  {
    id: "germania",
    romanName: "GERMANIA LIBERA",
    coordinates: [
      [48.5, 10],
      [50, 14],
      [52, 14],
      [54, 12],
      [56, 10],
      [55, 8],
      [53, 8],
      [51.5, 6],
      [50, 7],
      [48.5, 8],
    ],
    description:
      "Free Germanic tribes. Expansion halted after Teutoburg Forest (9 AD).",
  },
  {
    id: "caledonia",
    romanName: "CALEDONIA",
    coordinates: [
      [55, -1.5],
      [56, -3.5],
      [57, -4],
      [58.5, -4],
      [58.5, -2],
      [57, -1.5],
    ],
    description:
      "Scottish highlands — never conquered. Hadrian's Wall was the limit.",
  },
  {
    id: "scythia",
    romanName: "SCYTHIA / SARMATIA",
    coordinates: [
      [46, 32],
      [48, 36],
      [48, 42],
      [46, 48],
      [44, 50],
      [42, 48],
      [44, 42],
      [44, 36],
      [46, 32],
    ],
    description:
      "Pontic steppe nomads — perpetual pressure on the Danube frontier.",
  },
  {
    id: "arabia_felix",
    romanName: "ARABIA FELIX",
    coordinates: [
      [15, 42],
      [12, 44],
      [12, 50],
      [18, 56],
      [24, 56],
      [28, 52],
      [28, 44],
      [22, 40],
    ],
    description:
      "The prosperous Arabian peninsula — incense trade, never conquered.",
  },
];

// ─── Cities ───────────────────────────────────────────────────────────────────

interface CityMarker {
  id: string;
  lat: number;
  lng: number;
  romanName: string;
  aucStart: number;
  aucEnd: number;
  isCapital?: boolean;
}

const CITIES: CityMarker[] = [
  {
    id: "roma",
    lat: 41.9,
    lng: 12.5,
    romanName: "ROMA",
    aucStart: 1,
    aucEnd: 1229,
    isCapital: true,
  },
  {
    id: "carthago",
    lat: 36.85,
    lng: 10.3,
    romanName: "CARTHAGO",
    aucStart: 400,
    aucEnd: 900,
  },
  {
    id: "athenae",
    lat: 37.97,
    lng: 23.73,
    romanName: "ATHENAE",
    aucStart: 500,
    aucEnd: 1229,
  },
  {
    id: "hierosolyma",
    lat: 31.77,
    lng: 35.23,
    romanName: "HIEROSOLYMA",
    aucStart: 691,
    aucEnd: 1229,
  },
  {
    id: "alexandreia",
    lat: 31.2,
    lng: 29.9,
    romanName: "ALEXANDREIA",
    aucStart: 540,
    aucEnd: 1229,
  },
  {
    id: "londinium",
    lat: 51.51,
    lng: -0.12,
    romanName: "LONDINIUM",
    aucStart: 796,
    aucEnd: 1170,
  },
  {
    id: "constantinopolis",
    lat: 41.01,
    lng: 28.98,
    romanName: "CONSTANTINOPOLIS",
    aucStart: 1083,
    aucEnd: 1229,
  },
  {
    id: "antiochia",
    lat: 36.2,
    lng: 36.15,
    romanName: "ANTIOCHIA",
    aucStart: 691,
    aucEnd: 1229,
  },
  {
    id: "lugdunum",
    lat: 45.75,
    lng: 4.85,
    romanName: "LUGDUNUM",
    aucStart: 743,
    aucEnd: 1229,
  },
  {
    id: "aquincum",
    lat: 47.5,
    lng: 19.05,
    romanName: "AQUINCUM",
    aucStart: 780,
    aucEnd: 1200,
  },
];

// ─── Timeline event ticks ─────────────────────────────────────────────────────

const TIMELINE_EVENTS: { auc: number; label: string }[] = [
  { auc: 1, label: "Founding" },
  { auc: 245, label: "Republic" },
  { auc: 490, label: "1st Punic" },
  { auc: 607, label: "Carthage" },
  { auc: 709, label: "Caesar" },
  { auc: 727, label: "Augustus" },
  { auc: 859, label: "Trajan" },
  { auc: 1037, label: "Diocletian" },
  { auc: 1083, label: "Byzantium" },
  { auc: 1229, label: "Fall" },
];

// ─── Helper functions ─────────────────────────────────────────────────────────

function getEraPhase(y: number): string {
  if (y < 245) return "Kingdom";
  if (y < 727) return "Republic";
  if (y < 1037) return "Principate";
  return "Dominate";
}

function getAdminPhase(aucYear: number): string {
  // Kingdom era (AUC 1–244, 753–509 BC)
  if (aucYear < 245) {
    if (aucYear <= 38)
      return "Rex Romulus — Regal Period: Comitia Curiata in session";
    if (aucYear <= 93)
      return "Rex Numa — Regal Period: Pontifical calendar established";
    if (aucYear <= 114)
      return "Rex Tullus — Regal Period: Military expansion / Alba Longa";
    if (aucYear <= 138)
      return "Rex Ancus — Regal Period: Ostia founded / Latin expansion";
    if (aucYear <= 176)
      return "Rex Tarquinius Priscus — Regal Period: Circus Maximus / Cloaca Maxima";
    if (aucYear <= 219)
      return "Rex Servius Tullius — Regal Period: Census / tribal reforms";
    return "Rex Tarquinius Superbus — Regal Period: Tyranny preceding Republic";
  }
  // Republic era (AUC 245–726, 509–27 BC)
  if (aucYear < 727) {
    // Check proximity to province campaigns to label campaigning season
    const nearCampaign = PROVINCES.some(
      (p) => Math.abs(p.aucStart - aucYear) <= 5,
    );
    if (aucYear < 490) {
      // Early Republic — Conflict of the Orders / Latin Wars
      if (aucYear < 300)
        return "Early Republic — Kal. Ian.: Consular Year Opens; Conflict of the Orders";
      return "Middle Republic — Senate in Session; Samnite / Latin Wars";
    }
    if (aucYear < 607) {
      // Punic War era
      return nearCampaign
        ? "Campaigning Season (Militia) — Active Punic / Macedonian War"
        : "Senate in Session (Kal. Ian.) — Consular Year; Punic War era";
    }
    if (aucYear < 664) {
      // Gracchan / post-Carthage
      return nearCampaign
        ? "Campaigning Season — Provincial War or Conquest"
        : "Senate in Session — Consular Year; Post-Carthage Republic";
    }
    if (aucYear < 710) {
      // Late Republic / Civil Wars
      return nearCampaign
        ? "Campaigning Season (Militia) — Caesar's Campaigns / Civil War"
        : "Senate in Session (Kal. Ian.) — Late Republic; Gracchan Reforms era";
    }
    return "Transitional Phase — Triumvirate / End of Republic";
  }
  // Principate (AUC 727–1036, 27 BC–283 AD)
  if (aucYear < 1037) {
    if (aucYear < 780)
      return "Principate — Augustan Settlement; Kal. Ian.: Consular oath to Princeps";
    if (aucYear < 870)
      return "Principate — Imperial Administration; Provincial governors by Imperial rescript";
    if (aucYear < 962)
      return "High Principate — Antonine / Severan; Consilium Principis in session";
    return "Crisis of the Third Century — Successive emperors; Army-nominated Augusti";
  }
  // Dominate (AUC 1037–1229, 284–476 AD)
  if (aucYear < 1060)
    return "Dominate — Diocletian Reforms; Tetrarchy / Sacred Imperial Court";
  if (aucYear < 1117)
    return "Dominate — Constantinian Dynasty; Constantinople administrative center";
  if (aucYear < 1149)
    return "Dominate — Theodosian Division; East/West Augusti";
  return "Dominate — Late Western Empire; Foederati command; Final decline";
}

function getTerritoriesForYear(y: number): Province[] {
  return PROVINCES.filter((p) => y >= p.aucStart && y <= p.aucEnd);
}

function getActiveCampaigns(y: number): string[] {
  const win = 8;
  const seen = new Set<string>();
  const res: string[] = [];
  for (const p of PROVINCES) {
    if (Math.abs(p.aucStart - y) <= win || Math.abs(p.aucEnd - y) <= win) {
      if (p.campaign && !seen.has(p.campaign)) {
        seen.add(p.campaign);
        res.push(p.campaign);
      }
    }
  }
  return res.slice(0, 4);
}

function getGeoJsonCentroid(
  geometry: GeoJSON.Geometry,
): [number, number] | null {
  const lats: number[] = [];
  const lngs: number[] = [];
  function collect(coords: number[][] | number[][][] | number[][][][]) {
    if (typeof coords[0][0] === "number") {
      for (const c of coords as number[][]) {
        lngs.push(c[0]);
        lats.push(c[1]);
      }
    } else if (typeof coords[0][0][0] === "number") {
      for (const ring of coords as number[][][]) collect(ring);
    } else {
      for (const poly of coords as number[][][][]) collect(poly);
    }
  }
  if (geometry.type === "Polygon") collect(geometry.coordinates);
  else if (geometry.type === "MultiPolygon") collect(geometry.coordinates);
  else return null;
  if (!lats.length) return null;
  return [
    lats.reduce((a, b) => a + b, 0) / lats.length,
    lngs.reduce((a, b) => a + b, 0) / lngs.length,
  ];
}

function getCentroid(coords: [number, number][]): [number, number] {
  return [
    coords.reduce((s, c) => s + c[0], 0) / coords.length,
    coords.reduce((s, c) => s + c[1], 0) / coords.length,
  ];
}

function buildGeoLookup(): Map<string, Province> {
  const map = new Map<string, Province>();
  for (const p of PROVINCES)
    for (const gn of p.geoNames) map.set(gn.toLowerCase(), p);
  return map;
}
const GEO_LOOKUP = buildGeoLookup();

function findProvinceByGeoName(name: string): Province | undefined {
  const lower = name.toLowerCase().trim();
  if (GEO_LOOKUP.has(lower)) return GEO_LOOKUP.get(lower);
  for (const [key, prov] of GEO_LOOKUP.entries()) {
    if (lower.includes(key) || key.includes(lower)) return prov;
  }
  return undefined;
}

// ─── Icon factories ───────────────────────────────────────────────────────────

function makeCityIcon(isCapital = false): L.DivIcon {
  const sz = isCapital ? 12 : 8;
  return L.divIcon({
    html: `<div style="width:${sz}px;height:${sz}px;background:${isCapital ? "#f4d03f" : "#f4c842"};border:2px solid #fff;border-radius:50%;box-shadow:0 0 ${isCapital ? 10 : 6}px rgba(244,208,63,0.8)"></div>`,
    iconSize: [sz, sz],
    iconAnchor: [sz / 2, sz / 2],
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

function makeKnownWorldLabel(name: string): L.DivIcon {
  return L.divIcon({
    html: `<span style="color:#8ab4d4;font-size:8px;font-weight:500;letter-spacing:0.06em;text-transform:uppercase;white-space:nowrap;pointer-events:none;text-shadow:0 1px 4px rgba(0,0,0,0.9);transform:translate(-50%,-50%);display:block;opacity:0.7">${name}</span>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    className: "",
  });
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function App() {
  const [selectedAucYear, setSelectedAucYear] = useState(709); // 44 BC — Caesar era default
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(500);
  const [yearInput, setYearInput] = useState("709");
  const [geoJsonData, setGeoJsonData] =
    useState<GeoJSON.FeatureCollection | null>(null);
  const [geoLoadError, setGeoLoadError] = useState(false);
  const [geoLoading, setGeoLoading] = useState(true);
  const [selectedProvince, setSelectedProvince] = useState<Province | null>(
    null,
  );

  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const geoLayersRef = useRef<L.Layer[]>([]);
  const labelMarkersRef = useRef<L.Marker[]>([]);
  const cityMarkersRef = useRef<L.Marker[]>([]);
  const knownWorldLayersRef = useRef<L.Layer[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // GeoJSON fetch (10s timeout, CDN fallback)
  useEffect(() => {
    let cancelled = false;
    async function fetchWithTimeout(
      url: string,
      ms: number,
    ): Promise<GeoJSON.FeatureCollection> {
      const ctrl = new AbortController();
      const tid = setTimeout(() => ctrl.abort(), ms);
      try {
        const r = await fetch(url, { signal: ctrl.signal });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<GeoJSON.FeatureCollection>;
      } finally {
        clearTimeout(tid);
      }
    }
    const SOURCES = [
      "https://raw.githubusercontent.com/klokantech/roman-empire/master/data/provinces.geojson",
      "https://cdn.jsdelivr.net/gh/klokantech/roman-empire@master/data/provinces.geojson",
    ];
    (async () => {
      for (const url of SOURCES) {
        try {
          const data = await fetchWithTimeout(url, 10000);
          if (!cancelled) {
            setGeoJsonData(data);
            setGeoLoading(false);
          }
          return;
        } catch {
          /* try next */
        }
      }
      if (!cancelled) {
        setGeoLoadError(true);
        setGeoLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Map init (once)
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = L.map(mapContainerRef.current, {
      center: [41.9, 12.5],
      zoom: 4,
      minZoom: 2,
      maxZoom: 8,
    });
    const osm = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
      noWrap: true,
    });
    const carto = L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png",
      {
        attribution: '&copy; OSM &copy; <a href="https://carto.com/">CARTO</a>',
        subdomains: "abcd",
        maxZoom: 19,
        noWrap: true,
      },
    );
    let usingFallback = false;
    carto.on("tileerror", () => {
      if (!usingFallback) {
        usingFallback = true;
        map.removeLayer(carto);
        osm.addTo(map);
      }
    });
    carto.addTo(map);
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Redraw on year or GeoJSON change
  useEffect(() => {
    const map = mapRef.current;
    if (!map || geoLoading) return;
    for (const l of geoLayersRef.current) map.removeLayer(l);
    for (const m of labelMarkersRef.current) map.removeLayer(m);
    for (const m of cityMarkersRef.current) map.removeLayer(m);
    for (const l of knownWorldLayersRef.current) map.removeLayer(l);
    geoLayersRef.current = [];
    labelMarkersRef.current = [];
    cityMarkersRef.current = [];
    knownWorldLayersRef.current = [];

    const activeProvinces = getTerritoriesForYear(selectedAucYear);
    const activeIds = new Set(activeProvinces.map((p) => p.id));

    // Known World background polygons (always shown)
    const kwStyle = STATUS_STYLES["Known World"];
    for (const region of KNOWN_WORLD_REGIONS) {
      const poly = L.polygon(region.coordinates, {
        color: kwStyle.color,
        weight: kwStyle.weight,
        fillColor: kwStyle.fillColor,
        fillOpacity: kwStyle.fillOpacity,
        interactive: false,
      }).addTo(map);
      knownWorldLayersRef.current.push(poly);
      const lbl = L.marker(getCentroid(region.coordinates), {
        icon: makeKnownWorldLabel(region.romanName),
        interactive: false,
      }).addTo(map);
      knownWorldLayersRef.current.push(lbl);
    }

    // Province polygons
    const renderedIds = new Set<string>();
    if (geoJsonData && !geoLoadError) {
      for (const feature of geoJsonData.features) {
        const rawName: string =
          (feature.properties as { name?: string })?.name ?? "";
        const prov = findProvinceByGeoName(rawName);
        if (!prov || !activeIds.has(prov.id)) continue;
        renderedIds.add(prov.id);
        const style = STATUS_STYLES[prov.status];
        const geoLayer = L.geoJSON(feature, {
          style: () => ({
            fillColor: style.fillColor,
            fillOpacity: style.fillOpacity,
            color: style.color,
            weight: style.weight,
          }),
          interactive: true,
        })
          .on("click", () => setSelectedProvince(prov))
          .addTo(map);
        geoLayersRef.current.push(geoLayer);
        if (feature.geometry) {
          const c = getGeoJsonCentroid(feature.geometry as GeoJSON.Geometry);
          if (c)
            labelMarkersRef.current.push(
              L.marker(c, {
                icon: makeProvinceLabel(prov.romanName),
                interactive: false,
              }).addTo(map),
            );
        }
      }
    }
    // Fallback polygons for unmatched / GeoJSON-failed provinces
    for (const prov of activeProvinces) {
      if (renderedIds.has(prov.id) || !prov.fallbackCoords.length) continue;
      const style = STATUS_STYLES[prov.status];
      const poly = L.polygon(prov.fallbackCoords, {
        color: style.color,
        weight: style.weight,
        fillColor: style.fillColor,
        fillOpacity: style.fillOpacity,
        interactive: true,
      })
        .on("click", () => setSelectedProvince(prov))
        .addTo(map);
      geoLayersRef.current.push(poly);
      labelMarkersRef.current.push(
        L.marker(getCentroid(prov.fallbackCoords), {
          icon: makeProvinceLabel(prov.romanName),
          interactive: false,
        }).addTo(map),
      );
    }

    // City markers
    for (const city of CITIES) {
      if (selectedAucYear < city.aucStart || selectedAucYear > city.aucEnd)
        continue;
      cityMarkersRef.current.push(
        L.marker([city.lat, city.lng], { icon: makeCityIcon(city.isCapital) })
          .bindTooltip(city.romanName, {
            permanent: true,
            direction: "top",
            offset: [0, -10],
            className: "city-tooltip",
          })
          .addTo(map),
      );
    }
  }, [selectedAucYear, geoJsonData, geoLoadError, geoLoading]);

  // Playback
  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setSelectedAucYear((prev) => {
          if (prev >= 1229) {
            setIsPlaying(false);
            return 1229;
          }
          return prev + 1;
        });
      }, playbackSpeed);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying, playbackSpeed]);

  // Sync year input display
  useEffect(() => {
    setYearInput(String(selectedAucYear));
  }, [selectedAucYear]);

  // Derived values
  const ruler = getRulerForYear(selectedAucYear);
  const eraPhase = getEraPhase(selectedAucYear);
  const bcAdYear = aucToBcAd(selectedAucYear);
  const activeProvinces = getTerritoriesForYear(selectedAucYear);
  const totalArea = activeProvinces.reduce((s, p) => s + p.areaSqKm, 0);
  const activeCampaigns = getActiveCampaigns(selectedAucYear);
  const adminPhase = getAdminPhase(selectedAucYear);

  const handleSlider = (e: React.ChangeEvent<HTMLInputElement>) =>
    setSelectedAucYear(Number(e.target.value));

  const handlePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (selectedAucYear >= 1229) setSelectedAucYear(1);
    setIsPlaying(true);
  };

  const handleYearInput = (e: React.ChangeEvent<HTMLInputElement>) =>
    setYearInput(e.target.value);

  const handleYearInputCommit = (
    e:
      | React.KeyboardEvent<HTMLInputElement>
      | React.FocusEvent<HTMLInputElement>,
  ) => {
    if ("key" in e && e.key !== "Enter") return;
    const raw = yearInput.trim().toUpperCase();
    const bcMatch = raw.match(/^(\d+)\s*BC$/);
    const adMatch = raw.match(/^(\d+)\s*AD$/);
    const aucMatch = raw.match(/^(\d+)$/);
    let auc = 0;
    if (bcMatch) auc = bcAdToAuc(Number.parseInt(bcMatch[1]), "BC");
    else if (adMatch) auc = bcAdToAuc(Number.parseInt(adMatch[1]), "AD");
    else if (aucMatch) auc = Number.parseInt(aucMatch[1]);
    if (auc >= 1 && auc <= 1229) setSelectedAucYear(auc);
    else setYearInput(String(selectedAucYear));
  };

  const legendItems: { status: TerritoryStatus; label: string }[] = [
    { status: "Socii", label: "Socii (Allies)" },
    { status: "Foederati", label: "Foederati" },
    { status: "Client Kingdom", label: "Client Kingdom" },
    { status: "Military Occupation", label: "Military Occ." },
    { status: "Provincia", label: "Provincia" },
    { status: "Colonia", label: "Colonia" },
    { status: "Diocesan Province", label: "Diocesan" },
    { status: "Known World", label: "Known World" },
    { status: "Abandoned", label: "Abandoned" },
  ];

  return (
    <div
      style={{
        background: "#1a1a2e",
        color: "#eee",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <header
        style={{
          background: "linear-gradient(135deg,#1e2d40,#5a0a0a)",
          padding: "8px 16px",
          display: "flex",
          alignItems: "center",
          gap: 12,
          flexShrink: 0,
          borderBottom: "2px solid rgba(139,0,0,0.5)",
        }}
      >
        <div>
          <h1
            style={{
              fontSize: "1.05em",
              color: "#fff",
              margin: 0,
              fontWeight: 700,
              letterSpacing: "0.03em",
            }}
          >
            Roman Empire: Interactive Atlas
          </h1>
          <p style={{ fontSize: "0.67em", opacity: 0.65, margin: 0 }}>
            Year-by-year territorial history · AUC 1–1229 (753 BC – 476 AD)
          </p>
        </div>
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            gap: 8,
            alignItems: "center",
          }}
        >
          {geoLoading && (
            <span style={{ fontSize: "0.67em", opacity: 0.6 }}>
              ⏳ Loading…
            </span>
          )}
          {geoLoadError && (
            <span style={{ fontSize: "0.67em", color: "#e5a840" }}>
              ⚠ Approx.
            </span>
          )}
          {!geoLoading && !geoLoadError && (
            <span style={{ fontSize: "0.67em", color: "#5ec87c" }}>
              ✓ GeoJSON
            </span>
          )}
        </div>
      </header>

      {/* Main layout */}
      <div
        style={{ flex: 1, display: "flex", minHeight: 0, overflow: "hidden" }}
      >
        {/* Left Sidebar */}
        <aside
          style={{
            width: 230,
            background: "#12203a",
            padding: "10px 9px",
            overflowY: "auto",
            flexShrink: 0,
            borderRight: "2px solid #1e2d40",
            display: "flex",
            flexDirection: "column",
            gap: 7,
            fontSize: "0.78em",
          }}
        >
          {/* AUC Year display */}
          <div
            data-ocid="sidebar.year_display"
            style={{
              background: "rgba(139,0,0,0.2)",
              border: "1px solid #8b0000",
              borderRadius: 6,
              padding: "7px 8px",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontSize: "1.55em",
                fontWeight: 700,
                color: "#f4d03f",
                letterSpacing: "0.02em",
              }}
            >
              AUC {selectedAucYear}
            </div>
            <div style={{ fontSize: "0.88em", color: "#e8c86a", marginTop: 1 }}>
              {bcAdYear}
            </div>
            <div style={{ fontSize: "0.7em", color: "#9ba8b8", marginTop: 3 }}>
              Era: <strong style={{ color: "#d4a850" }}>{eraPhase}</strong>
            </div>
          </div>

          {/* Ruler */}
          <div
            style={{
              background: "rgba(255,255,255,0.04)",
              borderLeft: "3px solid #f4d03f",
              borderRadius: 4,
              padding: "5px 7px",
            }}
          >
            <div
              style={{
                fontSize: "0.66em",
                color: "#888",
                marginBottom: 2,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Ruler
            </div>
            <div style={{ fontWeight: 600, color: "#f0e6c0" }}>
              {ruler.name}
            </div>
            <div style={{ fontSize: "0.73em", color: "#9ba8b8", marginTop: 1 }}>
              {ruler.title}
            </div>
          </div>

          {/* Admin Phase */}
          <div
            style={{
              background: "rgba(255,255,255,0.03)",
              borderLeft: "3px solid #4a6fa5",
              borderRadius: 4,
              padding: "4px 7px",
            }}
          >
            <div
              style={{
                fontSize: "0.66em",
                color: "#888",
                marginBottom: 2,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Admin. Phase
            </div>
            <div
              style={{ fontSize: "0.76em", color: "#9ba8b8", lineHeight: 1.3 }}
            >
              {adminPhase}
            </div>
          </div>

          {/* Active Campaigns */}
          {activeCampaigns.length > 0 && (
            <div
              style={{
                background: "rgba(200,80,20,0.1)",
                border: "1px solid rgba(200,80,20,0.3)",
                borderRadius: 4,
                padding: "4px 7px",
              }}
            >
              <div
                style={{
                  fontSize: "0.66em",
                  color: "#c86030",
                  marginBottom: 3,
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                }}
              >
                Active Campaigns
              </div>
              {activeCampaigns.map((c) => (
                <div
                  key={c}
                  style={{
                    fontSize: "0.7em",
                    color: "#c8a880",
                    marginBottom: 2,
                    lineHeight: 1.3,
                  }}
                >
                  • {c}
                </div>
              ))}
            </div>
          )}

          {/* Stats */}
          <div
            style={{
              background: "rgba(255,255,255,0.04)",
              borderRadius: 4,
              padding: "4px 7px",
            }}
          >
            <div
              className="stat-row"
              style={{ borderTop: "none", padding: 0, marginBottom: 3 }}
            >
              <span>Territories</span>
              <strong style={{ color: "#f4d03f" }}>
                {activeProvinces.length}
              </strong>
            </div>
            <div className="stat-row" style={{ paddingTop: 3 }}>
              <span>Area</span>
              <strong style={{ color: "#f4d03f" }}>
                {(totalArea / 1000).toFixed(0)}k km²
              </strong>
            </div>
          </div>

          {/* Play / Pause */}
          <button
            data-ocid="sidebar.play_button"
            type="button"
            onClick={handlePlay}
            style={{
              background: isPlaying ? "#5a0a0a" : "#8b0000",
              color: "white",
              border: `1px solid ${isPlaying ? "#8b0000" : "#c0392b"}`,
              borderRadius: 6,
              padding: "6px 10px",
              cursor: "pointer",
              fontWeight: 700,
              fontSize: "0.83em",
              letterSpacing: "0.03em",
              transition: "background 0.2s",
            }}
          >
            {isPlaying ? "⏸ Pause" : "▶ Play Timeline"}
          </button>

          {/* Speed selector */}
          <div style={{ display: "flex", gap: 3 }}>
            {(
              [
                { label: "Slow", ms: 2000 },
                { label: "Normal", ms: 500 },
                { label: "Fast", ms: 80 },
              ] as const
            ).map(({ label, ms }) => (
              <button
                key={label}
                data-ocid={`sidebar.speed_${label.toLowerCase()}`}
                type="button"
                onClick={() => setPlaybackSpeed(ms)}
                style={{
                  flex: 1,
                  background:
                    playbackSpeed === ms
                      ? "rgba(139,0,0,0.5)"
                      : "rgba(255,255,255,0.06)",
                  color: playbackSpeed === ms ? "#f4d03f" : "#777",
                  border: `1px solid ${playbackSpeed === ms ? "#8b0000" : "rgba(255,255,255,0.1)"}`,
                  borderRadius: 4,
                  padding: "2px 0",
                  cursor: "pointer",
                  fontSize: "0.68em",
                  transition: "all 0.15s",
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Year input */}
          <div>
            <label
              htmlFor="year-input"
              style={{
                fontSize: "0.66em",
                color: "#888",
                display: "block",
                marginBottom: 2,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Jump (AUC / BC / AD)
            </label>
            <input
              id="year-input"
              data-ocid="sidebar.year_input"
              type="text"
              value={yearInput}
              onChange={handleYearInput}
              onKeyDown={handleYearInputCommit}
              onBlur={handleYearInputCommit}
              placeholder="709 or 44 BC or 117 AD"
              style={{
                width: "100%",
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.15)",
                borderRadius: 4,
                color: "#f4d03f",
                padding: "4px 7px",
                fontSize: "0.82em",
                outline: "none",
                boxSizing: "border-box",
              }}
            />
          </div>

          {/* Legend */}
          <div>
            <div
              style={{
                fontSize: "0.66em",
                color: "#888",
                marginBottom: 3,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              Status Legend
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {legendItems.map((item) => (
                <div
                  key={item.status}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    fontSize: "0.73em",
                  }}
                >
                  <div
                    style={{
                      width: 10,
                      height: 10,
                      background: STATUS_STYLES[item.status].fillColor,
                      borderRadius: 2,
                      flexShrink: 0,
                      border: `1px solid ${STATUS_STYLES[item.status].color}`,
                      opacity: STATUS_STYLES[item.status].fillOpacity + 0.2,
                    }}
                  />
                  <span style={{ color: "#9ba8b8" }}>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Map + Timeline column */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            minWidth: 0,
            position: "relative",
          }}
        >
          {/* Leaflet map */}
          <div
            ref={mapContainerRef}
            data-ocid="atlas.map_container"
            style={{ flex: 1, minHeight: 0, zIndex: 1 }}
          />

          {/* Timeline slider */}
          <div
            style={{
              background: "#0f1629",
              borderTop: "2px solid #1e2d40",
              padding: "6px 14px 8px",
              flexShrink: 0,
            }}
          >
            {/* Event tick labels */}
            <div style={{ position: "relative", height: 18, marginBottom: 1 }}>
              {TIMELINE_EVENTS.map((ev) => {
                const pct = ((ev.auc - 1) / (1229 - 1)) * 100;
                const near = Math.abs(selectedAucYear - ev.auc) < 20;
                return (
                  <div
                    key={ev.auc}
                    style={{
                      position: "absolute",
                      left: `${pct}%`,
                      transform: "translateX(-50%)",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      pointerEvents: "none",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.54em",
                        color: near ? "#f4d03f" : "#445",
                        whiteSpace: "nowrap",
                        fontWeight: near ? 700 : 400,
                        lineHeight: 1,
                      }}
                    >
                      {ev.label}
                    </span>
                    <div
                      style={{
                        width: 1,
                        height: 4,
                        background: near ? "#8b0000" : "#334",
                      }}
                    />
                  </div>
                );
              })}
            </div>
            <input
              id="auc-slider"
              data-ocid="timeline.slider"
              type="range"
              min={1}
              max={1229}
              step={1}
              value={selectedAucYear}
              onChange={handleSlider}
              style={{
                width: "100%",
                cursor: "pointer",
                accentColor: "#8b0000",
                height: 6,
              }}
            />
            <div
              style={{
                textAlign: "center",
                marginTop: 3,
                fontSize: "0.72em",
                color: "#9ba8b8",
              }}
            >
              <span style={{ color: "#f4d03f", fontWeight: 700 }}>
                AUC {selectedAucYear}
              </span>
              {" | "}
              <span style={{ color: "#e8c86a" }}>{bcAdYear}</span>
              {" | "}
              <span style={{ color: "#c8a880" }}>{ruler.name}</span>
            </div>
          </div>
        </div>

        {/* Right info panel (opens on territory click) */}
        {selectedProvince && (
          <aside
            data-ocid="infopanel.territory_panel"
            style={{
              width: 250,
              background: "#12203a",
              padding: "10px",
              overflowY: "auto",
              flexShrink: 0,
              borderLeft: "2px solid #1e2d40",
              display: "flex",
              flexDirection: "column",
              gap: 7,
              fontSize: "0.78em",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <h2
                style={{
                  fontSize: "1.05em",
                  color: "#f4d03f",
                  margin: 0,
                  fontWeight: 700,
                  letterSpacing: "0.04em",
                }}
              >
                {selectedProvince.romanName}
              </h2>
              <button
                data-ocid="infopanel.close_button"
                type="button"
                onClick={() => setSelectedProvince(null)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#888",
                  cursor: "pointer",
                  fontSize: "1.15em",
                  lineHeight: 1,
                  padding: 2,
                }}
                aria-label="Close panel"
              >
                ×
              </button>
            </div>
            <div
              style={{
                display: "inline-block",
                background: STATUS_STYLES[selectedProvince.status].fillColor,
                color: "#fff",
                fontSize: "0.7em",
                fontWeight: 700,
                padding: "2px 7px",
                borderRadius: 10,
                letterSpacing: "0.05em",
                alignSelf: "flex-start",
                textShadow: "0 1px 3px rgba(0,0,0,0.6)",
              }}
            >
              {selectedProvince.status.toUpperCase()}
            </div>
            <div
              style={{
                background: "rgba(255,255,255,0.04)",
                borderRadius: 4,
                padding: "5px 7px",
              }}
            >
              <div
                className="stat-row"
                style={{ borderTop: "none", padding: 0, marginBottom: 3 }}
              >
                <span>Area</span>
                <strong style={{ color: "#f4d03f" }}>
                  {selectedProvince.areaSqKm.toLocaleString()} km²
                </strong>
              </div>
              <div className="stat-row" style={{ paddingTop: 3 }}>
                <span>Acquired</span>
                <strong style={{ color: "#f4d03f" }}>
                  AUC {selectedProvince.aucStart} (
                  {aucToBcAd(selectedProvince.aucStart)})
                </strong>
              </div>
              {selectedProvince.aucEnd < 1229 && (
                <div className="stat-row" style={{ paddingTop: 3 }}>
                  <span>Abandoned</span>
                  <strong style={{ color: "#e57c5a" }}>
                    AUC {selectedProvince.aucEnd} (
                    {aucToBcAd(selectedProvince.aucEnd)})
                  </strong>
                </div>
              )}
            </div>
            {selectedProvince.campaign && (
              <div
                style={{
                  background: "rgba(200,80,20,0.1)",
                  border: "1px solid rgba(200,80,20,0.3)",
                  borderRadius: 4,
                  padding: "4px 7px",
                }}
              >
                <div
                  style={{
                    fontSize: "0.66em",
                    color: "#c86030",
                    marginBottom: 2,
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                  }}
                >
                  Campaign
                </div>
                <div
                  style={{
                    fontSize: "0.8em",
                    color: "#c8a880",
                    lineHeight: 1.3,
                  }}
                >
                  {selectedProvince.campaign}
                </div>
              </div>
            )}
            {selectedProvince.description && (
              <div
                style={{ color: "#9ba8b8", lineHeight: 1.4, fontSize: "0.8em" }}
              >
                {selectedProvince.description}
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
