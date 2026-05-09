import { useCallback, useEffect, useRef, useState } from "react";
import "./FastiViewer.css";

/* ─── Types ──────────────────────────────────────────────────────────────────── */
type AnnotationType =
  | "month"
  | "structural"
  | "nundinal"
  | "daytype"
  | "festival"
  | "numeral"
  | "history";

interface Annotation {
  id: string;
  label: string;
  translation: string;
  explanation: string;
  historicalContext: string;
  type: AnnotationType;
  points: string;
}

/* ─── Type Colors ─────────────────────────────────────────────────────────────── */
const TYPE_COLORS: Record<AnnotationType, string> = {
  month: "#8b2e00",
  structural: "#4a1a6b",
  nundinal: "#1a4a1a",
  daytype: "#1a3a5c",
  festival: "#5c3a00",
  numeral: "#2a2a00",
  history: "#3a1a1a",
};

const TYPE_LABELS: Record<AnnotationType, string> = {
  month: "Month",
  structural: "Structure",
  nundinal: "Nundinal",
  daytype: "Day Type",
  festival: "Festival",
  numeral: "Numeral",
  history: "History",
};

/* ─── Full Annotation Data ────────────────────────────────────────────────────── */
const ANNOTATIONS: Annotation[] = [
  /* ── Months ── */
  {
    id: "ian",
    label: "K·IAN — Kalendae Ianuarius",
    translation: "January",
    explanation:
      "January: 29 days. Named for Janus, god of beginnings and doorways, depicted with two faces looking forward and back.",
    historicalContext:
      "Debts were traditionally paid on the Kalends. Janus was the god of transitions, gates, and time — his name gives us January and the word janitor.",
    type: "month",
    points: "5,5 107,5 107,60 5,60",
  },
  {
    id: "feb",
    label: "K·FEB — Kalendae Februarius",
    translation: "February",
    explanation:
      "February: 28 days. From februum (purification). The month of ritual cleansing.",
    historicalContext:
      "Originally the last month of the year before January was added. The name comes from the februa — strips of goatskin used in purification rites.",
    type: "month",
    points: "112,5 219,5 219,60 112,60",
  },
  {
    id: "mar",
    label: "K·MAR — Kalendae Martius",
    translation: "March",
    explanation:
      "March: 31 days. Named for Mars, god of war. The ORIGINAL first month of the Roman year.",
    historicalContext:
      "Before January and February were added by Numa Pompilius (~713 BC), the year began in March. The military campaigning season opened with elaborate rites in March.",
    type: "month",
    points: "224,5 331,5 331,60 224,60",
  },
  {
    id: "apr",
    label: "K·APR — Kalendae Aprilis",
    translation: "April",
    explanation:
      "April: 29 days. Possibly from aperire (to open) — the month flowers open. Sacred to Venus.",
    historicalContext:
      "April was the month of Venus, ancestral goddess of Rome through her son Aeneas. The Parilia (April 21) celebrated Rome's founding by Romulus in 753 BC.",
    type: "month",
    points: "336,5 443,5 443,60 336,60",
  },
  {
    id: "mai",
    label: "K·MAI — Kalendae Maius",
    translation: "May",
    explanation:
      "May: 31 days. Named for Maia, goddess of spring and growth, mother of Mercury.",
    historicalContext:
      "Maia was an ancient Italian earth goddess associated with growth and fertility. May was considered an inauspicious month for marriages.",
    type: "month",
    points: "448,5 555,5 555,60 448,60",
  },
  {
    id: "ivn",
    label: "K·IVN — Kalendae Iunius",
    translation: "June",
    explanation:
      "June: 29 days. Named for Juno, queen of the gods and protector of Rome.",
    historicalContext:
      "Juno was Jupiter's wife and sister, protector of women and marriage. The first half of June was considered unlucky for weddings despite the month's association with Juno.",
    type: "month",
    points: "560,5 667,5 667,60 560,60",
  },
  {
    id: "qvinc",
    label: "K·QVINC — Kalendae Quinctilis",
    translation: "July (Quinctilis)",
    explanation:
      "July: 31 days. Originally the fifth month (quinque = five). Later renamed Julius in honor of Julius Caesar after his assassination in 44 BC.",
    historicalContext:
      "This calendar predates the renaming — it still shows the original Republican name Quinctilis. Julius Caesar was born in this month, and the Senate honored him by renaming it after his death.",
    type: "month",
    points: "672,5 779,5 779,60 672,60",
  },
  {
    id: "sex",
    label: "K·SEX — Kalendae Sextilis",
    translation: "August (Sextilis)",
    explanation:
      "August: 29 days. Originally the sixth month (sex = six). Later renamed Augustus after Emperor Augustus.",
    historicalContext:
      "This calendar shows the pre-imperial name Sextilis. Augustus added a day to make it 31 days equal to Julius — the extra day was taken from February, reducing it from 29 to 28.",
    type: "month",
    points: "784,5 891,5 891,60 784,60",
  },
  {
    id: "sep",
    label: "K·SEP — Kalendae September",
    translation: "September",
    explanation:
      "September: 29 days. From septem (seven) — the seventh month in the original 10-month Roman calendar.",
    historicalContext:
      "September has kept its original ordinal name despite no longer being the seventh month. This is a linguistic fossil of the ancient Roman calendar.",
    type: "month",
    points: "896,5 1003,5 1003,60 896,60",
  },
  {
    id: "oct",
    label: "K·OCT — Kalendae October",
    translation: "October",
    explanation:
      "October: 31 days. From octo (eight) — the eighth month originally.",
    historicalContext:
      "October marked the end of the military campaign season. The Armilustrium on October 19 purified the weapons of the Roman legions before winter storage.",
    type: "month",
    points: "1008,5 1115,5 1115,60 1008,60",
  },
  {
    id: "nov",
    label: "K·NOV — Kalendae November",
    translation: "November",
    explanation:
      "November: 29 days. From novem (nine) — the ninth month originally.",
    historicalContext:
      "November was the month of the Ludi Plebeii (Plebeian Games), lasting from November 4–17, honoring Jupiter and celebrating the power of the common people.",
    type: "month",
    points: "1120,5 1227,5 1227,60 1120,60",
  },
  {
    id: "dec",
    label: "K·DEC — Kalendae December",
    translation: "December",
    explanation:
      "December: 29 days. From decem (ten) — the tenth and final month of the original Roman year.",
    historicalContext:
      "December ended with the Saturnalia (Dec 17–23), the great winter festival where social hierarchies were temporarily abolished and masters served their slaves.",
    type: "month",
    points: "1232,5 1339,5 1339,60 1232,60",
  },
  {
    id: "int",
    label: "K·INT — Mensis Intercalaris",
    translation: "Intercalary Leap Month",
    explanation:
      "The intercalary month: 27–28 days. Inserted every other year by the pontifex maximus to realign the 355-day lunar calendar with the solar year.",
    historicalContext:
      "The insertion timing was sometimes manipulated politically — extending the year kept favored magistrates in office longer, shortening it removed enemies sooner. This corruption was one reason Caesar reformed the calendar.",
    type: "month",
    points: "1344,5 1451,5 1451,60 1344,60",
  },

  /* ── Structural Markers ── */
  {
    id: "kal",
    label: "K — Kalendae",
    translation: "The Kalends: Day 1",
    explanation:
      "The first day of every month. All debts fell due on the Kalends. The word CALENDAR derives from this.",
    historicalContext:
      "Creditors literally called out (calare) the names of debtors on this day. The Kalends was a day of financial reckoning in every Roman month.",
    type: "structural",
    points:
      "5,65 107,65 107,130 5,130 224,65 331,65 331,130 224,130 448,65 555,65 555,130 448,130",
  },
  {
    id: "non",
    label: "NON — Nonae",
    translation: "The Nones: Day 5 or 7",
    explanation:
      "Day 5 in most months, Day 7 in March, May, July, October. A public gathering and market day. Named for being nine days before the Ides.",
    historicalContext:
      "Romans counted inclusively, so 'nine days before the Ides' means what we would call eight days before. The Nones was a secondary reference point for dating letters and legal documents.",
    type: "structural",
    points: "5,160 107,160 107,225 5,225",
  },
  {
    id: "eidvs",
    label: "EIDVS — Idus",
    translation: "The Ides: Day 13 or 15",
    explanation:
      "Day 13 in most months, Day 15 in March, May, July, October. The midpoint of the month. Julius Caesar was assassinated on the Ides of March (March 15, 44 BC).",
    historicalContext:
      "The Ides was sacred to Jupiter and was a day when debts also fell due. The soothsayer's warning 'Beware the Ides of March' from Shakespeare comes from Suetonius's account of omens before Caesar's murder.",
    type: "structural",
    points: "5,340 107,340 107,405 5,405",
  },

  /* ── Nundinal Letters ── */
  {
    id: "nundinal",
    label: "A B C D E F G H — Nundinal Letters",
    translation: "8-Day Market Week Cycle",
    explanation:
      "These letters cycle A through H continuously through the entire year, every day getting the next letter. The day assigned as market day (nundinae) was painted in RED on the original fresco.",
    historicalContext:
      "Markets were held every 8 days (Romans counted inclusively as every 9th day — nundinae from novem dies = nine days). On market days, slaves were given rest and citizens traveled to Rome to sell goods and conduct business. This is the origin of the phrase 'red-letter day.'",
    type: "nundinal",
    points: "5,130 33,130 33,750 5,750",
  },

  /* ── Day Type Codes ── */
  {
    id: "daytype",
    label: "F · N · C · NP · EN — Notae Dierum",
    translation: "Day Type Codes",
    explanation:
      "F = Fastus (lawful, courts open). N = Nefastus (forbidden, religious only). C = Comitialis (assembly day). NP = Nefastus Publicus (major public festival). EN = Endotercisus (split day, morning/evening forbidden, midday lawful).",
    historicalContext:
      "These codes were the legal foundation of Roman civic life. A lawyer could not file a lawsuit on an N day. An assembly could not vote on an F day. The NP designation was reserved for only the most important state festivals. The entire rhythm of Roman government, commerce, and religion was encoded in these two letters.",
    type: "daytype",
    points: "33,130 107,130 107,430 33,430",
  },

  /* ── Festivals ── */
  {
    id: "lupercalia",
    label: "LVPERCALIA",
    translation: "Lupercalia — February 15",
    explanation:
      "NP festival. Priests of the Luperci ran nearly naked through Rome striking women with strips of goat hide (februa) to promote fertility.",
    historicalContext:
      "One of Rome's most ancient festivals, predating the city itself. Mark Antony famously offered Julius Caesar a crown during the Lupercalia of 44 BC, shortly before the Ides of March.",
    type: "festival",
    points: "117,490 219,490 219,540 117,540",
  },
  {
    id: "terminalia",
    label: "TERMINALIA",
    translation: "Terminalia — February 23",
    explanation:
      "Festival of Terminus, god of boundary stones. Romans sacrificed at property boundary markers.",
    historicalContext:
      "Removing or moving a boundary stone was a capital offense under Roman law. Terminus had a shrine within the Temple of Jupiter on the Capitoline Hill.",
    type: "festival",
    points: "117,570 219,570 219,620 117,620",
  },
  {
    id: "agonalia",
    label: "AGONALIA",
    translation: "Agonalia — January 9, March 17, May 21, December 11",
    explanation:
      "The Rex Sacrorum (king of sacred rites) sacrificed a ram. The name may derive from the question asked before sacrifice: agone? (shall I act?)",
    historicalContext:
      "The Rex Sacrorum was a priest who performed the ancient kingly religious functions after Rome abolished the monarchy in 509 BC. He was a living fossil of the royal religion.",
    type: "festival",
    points: "10,200 107,200 107,250 10,250",
  },
  {
    id: "carmentalia",
    label: "CARMENTALIA",
    translation: "Carmentalia — January 11 and 15",
    explanation:
      "Festival of Carmenta, goddess of prophecy and childbirth. Women celebrated with feasting; men were excluded from parts of the rite.",
    historicalContext:
      "Carmenta was said to have invented the Latin alphabet. Her name gives us the word charm. She was especially invoked by mothers at difficult births.",
    type: "festival",
    points: "10,270 107,270 107,320 10,320",
  },
  {
    id: "vestalia",
    label: "VESTALIA",
    translation: "Vestalia — June 9",
    explanation:
      "NP festival. The inner sanctum of Vesta's circular temple — normally forbidden — was opened to Roman matrons for 8 days.",
    historicalContext:
      "The Vestal Virgins tended the eternal flame of Rome. If it went out, terrible disaster would befall Rome. The Vestals served 30-year terms beginning in childhood.",
    type: "festival",
    points: "565,220 667,220 667,270 565,270",
  },
  {
    id: "lemuria",
    label: "LEMURIA",
    translation: "Lemuria — May 9, 11, 13",
    explanation:
      "The paterfamilias rose at midnight, washed hands three times, threw black beans over his shoulder nine times to appease lemures (ancestor spirits), then banged bronze pots to drive them out.",
    historicalContext:
      "Temples were closed during Lemuria — it was inauspicious for marriage. Ovid connects the festival's origin to Romulus appeasing the ghost of the murdered Remus.",
    type: "festival",
    points: "453,220 555,220 555,280 453,280",
  },
  {
    id: "matralia",
    label: "MATRALIA",
    translation: "Matralia — June 11",
    explanation:
      "NP festival of Mater Matuta, goddess of dawn and childbirth. Celebrated exclusively by matrons of the first marriage.",
    historicalContext:
      "In a ritual inversion, women prayed not for their own children but for their sisters' children. A slave woman was driven from the temple with blows — an unusual ritual of deliberate exclusion.",
    type: "festival",
    points: "565,280 667,280 667,330 565,330",
  },
  {
    id: "consualia",
    label: "CONSUALIA",
    translation: "Consualia — August 21 and December 15",
    explanation:
      "Festival of Consus, god of the grain store. Horse and mule races held. The altar of Consus was underground, uncovered only for the festival.",
    historicalContext:
      "Romulus allegedly abducted the Sabine women during the first Consualia. Working animals (horses, mules) were given the day off and garlanded with flowers.",
    type: "festival",
    points: "789,510 891,510 891,560 789,560",
  },
  {
    id: "volcanalia",
    label: "VOLCANALIA",
    translation: "Volcanalia — August 23",
    explanation:
      "Festival of Vulcan, god of fire and the forge. Fish and small animals were thrown into bonfires as substitutes for human life.",
    historicalContext:
      "Fire was an existential threat in the densely packed wooden city of Rome. Vulcan's forge was imagined as the volcanic fires beneath Mount Etna in Sicily.",
    type: "festival",
    points: "789,560 891,560 891,610 789,610",
  },
  {
    id: "saturnalia",
    label: "SATURNALIA",
    translation: "Saturnalia — December 17–23",
    explanation:
      "The great Roman winter festival. Social hierarchies abolished: masters served slaves, gambling was public, gifts were exchanged. Schools and courts closed.",
    historicalContext:
      "Saturn was the god of agriculture and the mythical Golden Age when all were equal. Scholars identify the Saturnalia as a major ancestor of Christmas, Hanukkah gift-giving, and New Year celebrations.",
    type: "festival",
    points: "1237,420 1339,420 1339,480 1237,480",
  },
  {
    id: "parilia",
    label: "PARILIA",
    translation: "Parilia — April 21",
    explanation:
      "Festival of Pales, deity of shepherds and flocks. Shepherds leapt through bonfires for purification. Rome's founding date.",
    historicalContext:
      "April 21, 753 BC is the traditional founding date of Rome by Romulus. Romans counted their city's age from this date using the AUC system (Anno Urbis Conditae).",
    type: "festival",
    points: "341,380 443,380 443,430 341,430",
  },
  {
    id: "neptunalia",
    label: "NEPTUNALIA",
    translation: "Neptunalia — July 23",
    explanation:
      "Festival of Neptune. Romans built huts of branches and drank heavily, possibly a survival from when this was the driest part of summer.",
    historicalContext:
      "Neptune was originally an Italic freshwater deity before being identified with the Greek Poseidon. His festival in the driest month suggests he was originally invoked for fresh water and irrigation.",
    type: "festival",
    points: "677,560 779,560 779,610 677,610",
  },
  {
    id: "armilustrium",
    label: "ARMILUSTRIUM",
    translation: "Armilustrium — October 19",
    explanation:
      "NP festival marking the end of the military campaigning season. The sacred shields (ancilia) and weapons of the Roman army were purified and stored for winter.",
    historicalContext:
      "The ancilia were twelve sacred shields kept in the Temple of Mars, one of which supposedly fell from heaven in the reign of Numa Pompilius.",
    type: "festival",
    points: "1013,460 1115,460 1115,510 1013,510",
  },
  {
    id: "regifugium",
    label: "REGIFUGIUM",
    translation: "Regifugium — February 24",
    explanation:
      "Commemorates the flight of the last Roman king Tarquinius Superbus, expelled in 509 BC, establishing the Republic.",
    historicalContext:
      "Tarquinius Superbus was expelled after his son raped the noblewoman Lucretia, who killed herself. Led by Lucius Junius Brutus, the revolt ended the monarchy and created the Roman Republic.",
    type: "festival",
    points: "117,610 219,610 219,660 117,660",
  },
  {
    id: "equirria",
    label: "EQVIR — Equirria",
    translation: "Equirria — February 27 and March 14",
    explanation:
      "Horse races on the Campus Martius in honor of Mars as the military season approached.",
    historicalContext:
      "The Campus Martius (Field of Mars) was the training ground for Roman soldiers outside the city walls. Horse racing here in late February/early March prepared both horses and riders for the coming military season.",
    type: "festival",
    points: "117,660 219,660 219,710 117,710",
  },
  {
    id: "liberalia",
    label: "LIBERALIA",
    translation: "Liberalia — March 17",
    explanation:
      "Festival of Liber Pater (identified with Bacchus/Dionysus). The traditional day for boys to receive the toga virilis, marking entry into Roman civic life.",
    historicalContext:
      "The ceremony of putting on the adult toga was one of the most important rites of passage for a Roman male. From this day he could vote, marry, and participate fully in Roman civic life.",
    type: "festival",
    points: "229,400 331,400 331,450 229,450",
  },
  {
    id: "floralia",
    label: "FLORALIA",
    translation: "Floralia — April 28 to May 3",
    explanation:
      "Ludi (games) in honor of Flora, goddess of flowers and spring. Known for theatrical performances and festivity.",
    historicalContext:
      "The Floralia was associated with mimes, theatrical performances, and a general atmosphere of festivity. Flowers were scattered everywhere, and participants wore colorful garlands.",
    type: "festival",
    points: "341,680 443,680 443,730 341,730",
  },
  {
    id: "cerealia",
    label: "CEREALIA",
    translation: "Cerealia — April 12–19",
    explanation:
      "Games in honor of Ceres, goddess of grain and agriculture. Foxes with burning torches tied to their tails were released in the Circus Maximus.",
    historicalContext:
      "Ceres gave her name to cereal. The Circus Maximus, Rome's great chariot racing venue, could hold up to 250,000 spectators.",
    type: "festival",
    points: "341,300 443,300 443,360 341,360",
  },
  {
    id: "tubilustrium",
    label: "TVBILV — Tubilustrium",
    translation: "Tubilustrium — March 23 and May 23",
    explanation:
      "Purification of the sacred bronze war-trumpets (tubae) used in religious and military ceremonies.",
    historicalContext:
      "The tubae were not ordinary instruments but sacred objects used to communicate with the gods and signal divine approval for military action. They could only be blown after ritual purification.",
    type: "festival",
    points: "229,580 331,580 331,630 229,630",
  },
  {
    id: "fordicidia",
    label: "FORDICIDIA",
    translation: "Fordicidia — April 15",
    explanation:
      "Sacrifice of pregnant cows (forda = pregnant cow) to Tellus, goddess of the earth, to promote fertility of crops.",
    historicalContext:
      "Tellus (Earth) required the most fertile possible sacrifice to ensure the fertility of the fields. The ashes of the unborn calves were used in purification rites at the Parilia six days later.",
    type: "festival",
    points: "341,360 443,360 443,405 341,405",
  },

  /* ── Bottom Numerals ── */
  {
    id: "num29",
    label: "XXIX — Viginti Novem Dies",
    translation: "29 Days",
    explanation:
      "Twenty-nine days: the standard length for most months in the pre-Julian Roman calendar (January, April, June, August, September, November, December).",
    historicalContext:
      "The pre-Julian Roman year had 355 days total: four months of 31 days, seven months of 29 days, and one month (February) of 28 days. This was a lunar calendar that required periodic intercalation to stay aligned with the solar year.",
    type: "numeral",
    points: "5,755 107,755 107,810 5,810",
  },
  {
    id: "num28",
    label: "XXVIII — Viginti Octo Dies",
    translation: "28 Days",
    explanation:
      "Twenty-eight days: February, the shortest month and the month of purification.",
    historicalContext:
      "February was short because it was the ritual conclusion of the year. When Augustus added a day to Sextilis (August), he took it from February, reducing it from 29 to 28 days.",
    type: "numeral",
    points: "112,755 219,755 219,810 112,810",
  },
  {
    id: "num31",
    label: "XXXI — Triginta Unus Dies",
    translation: "31 Days",
    explanation:
      "Thirty-one days: the longer months (March, May, July, October).",
    historicalContext:
      "The longer 31-day months were associated with Mars (March), early summer (May), the height of summer (July), and the harvest (October) — the most important periods of the agricultural and military year.",
    type: "numeral",
    points: "224,755 331,755 331,810 224,810",
  },
  {
    id: "num29b",
    label: "XXIX — April Days",
    translation: "29 Days (April)",
    explanation: "April: 29 days in the pre-Julian Republican calendar.",
    historicalContext:
      "The pre-Julian Roman year had 355 days total. Most months had 29 days.",
    type: "numeral",
    points: "336,755 443,755 443,810 336,810",
  },
  {
    id: "num31b",
    label: "XXXI — May Days",
    translation: "31 Days (May)",
    explanation: "May: 31 days in the pre-Julian Republican calendar.",
    historicalContext:
      "May was one of the four longer 31-day months, associated with the goddess Maia and the growth of spring.",
    type: "numeral",
    points: "448,755 555,755 555,810 448,810",
  },
  {
    id: "num29c",
    label: "XXIX — June Days",
    translation: "29 Days (June)",
    explanation: "June: 29 days in the pre-Julian Republican calendar.",
    historicalContext:
      "The pre-Julian Roman year had 355 days total. June was one of the standard 29-day months.",
    type: "numeral",
    points: "560,755 667,755 667,810 560,810",
  },
  {
    id: "num31c",
    label: "XXXI — July (Quinctilis) Days",
    translation: "31 Days (Quinctilis/July)",
    explanation:
      "Quinctilis: 31 days. One of the original longer months, later renamed Julius.",
    historicalContext:
      "Quinctilis was renamed Julius after the assassination of Julius Caesar in 44 BC. With 31 days it was already one of the four longer months.",
    type: "numeral",
    points: "672,755 779,755 779,810 672,810",
  },
  {
    id: "num29d",
    label: "XXIX — Sextilis Days",
    translation: "29 Days (Sextilis/August)",
    explanation:
      "Sextilis: originally 29 days. Augustus later extended it to 31 days, taking one from February.",
    historicalContext:
      "This calendar shows the pre-Augustan Sextilis with 29 days. After Augustus renamed the month after himself, he extended it to 31 days so it would equal his adoptive father Julius's month.",
    type: "numeral",
    points: "784,755 891,755 891,810 784,810",
  },
  {
    id: "num29e",
    label: "XXIX — September Days",
    translation: "29 Days (September)",
    explanation: "September: 29 days in the pre-Julian Republican calendar.",
    historicalContext:
      "September kept its ordinal name meaning 'seventh month' despite being the ninth. A linguistic fossil of the original 10-month Roman year.",
    type: "numeral",
    points: "896,755 1003,755 1003,810 896,810",
  },
  {
    id: "num31d",
    label: "XXXI — October Days",
    translation: "31 Days (October)",
    explanation: "October: 31 days, one of the four longer months.",
    historicalContext:
      "October was the final month of the active military season. The Armilustrium on October 19 closed the year's campaigns.",
    type: "numeral",
    points: "1008,755 1115,755 1115,810 1008,810",
  },
  {
    id: "num29f",
    label: "XXIX — November Days",
    translation: "29 Days (November)",
    explanation: "November: 29 days in the pre-Julian Republican calendar.",
    historicalContext:
      "November's ordinal name ('ninth month') is another linguistic fossil of the ancient 10-month calendar.",
    type: "numeral",
    points: "1120,755 1227,755 1227,810 1120,810",
  },
  {
    id: "num29g",
    label: "XXIX — December Days",
    translation: "29 Days (December)",
    explanation: "December: 29 days in the pre-Julian Republican calendar.",
    historicalContext:
      "December ('tenth month') ends the Roman year with the great Saturnalia festival.",
    type: "numeral",
    points: "1232,755 1339,755 1339,810 1232,810",
  },
  {
    id: "num27",
    label: "XXVII — Viginti Septem Dies",
    translation: "27 Days (Intercalary month)",
    explanation:
      "Twenty-seven days: the length of the Mensis Intercalaris (leap month) inserted every other year.",
    historicalContext:
      "The 27-day intercalary month was inserted after February 23 (Terminalia) every other year. The college of pontiffs controlled this insertion, giving them enormous political power over time.",
    type: "numeral",
    points: "1344,755 1451,755 1451,810 1344,810",
  },
];

/* ─── History Content ─────────────────────────────────────────────────────────── */
const HISTORY_CONTENT = `The Fasti Antiates Maiores is the oldest surviving Roman civic calendar — a painted wall fresco, pre-dating Julius Caesar's calendar reforms entirely. It is the only known Roman calendar from the Republic.

Created between 84–55 BC during the late Roman Republic, it was discovered in 1915 at Anzio (ancient Antium), birthplace of emperors Caligula and Nero, in a crypt near the coast of a Roman villa. It now resides at the Palazzo Massimo alle Terme, Rome (Museo Nazionale Romano).

The original measures 1.16m tall × 2.5m wide — a large painted wall panel in red and black, listing all 355 days of the pre-Julian Roman year.

The calendar was posted publicly so that citizens, magistrates, and priests could know which days courts were legally open, which days were religiously forbidden for business, when political assemblies could convene, when market days occurred, and dates of state religious festivals. It governed the entire rhythm of Roman civic, legal, and religious life.

The pre-Julian Roman year had 355 days — a lunar calendar requiring periodic intercalation. Every other year, the pontifices (a college of priests) inserted a 27-day leap month (Mensis Intercalaris) after February 23. This system was frequently manipulated for political ends, which ultimately prompted Julius Caesar to reform the calendar in 46 BC, creating the 365.25-day Julian calendar that is the direct ancestor of our modern Gregorian calendar.`;

/* ─── Legend Table Data ───────────────────────────────────────────────────────── */
const LEGEND_MONTHS = [
  ["K·IAN", "Ianuarius", "January", "29 days"],
  ["K·FEB", "Februarius", "February", "28 days"],
  ["K·MAR", "Martius", "March", "31 days (original 1st month)"],
  ["K·APR", "Aprilis", "April", "29 days"],
  ["K·MAI", "Maius", "May", "31 days"],
  ["K·IVN", "Iunius", "June", "29 days"],
  ["K·QVINC", "Quinctilis", "July (later Julius)", "31 days"],
  ["K·SEX", "Sextilis", "August (later Augustus)", "29 days"],
  ["K·SEP", "September", "September", "29 days"],
  ["K·OCT", "October", "October", "31 days"],
  ["K·NOV", "November", "November", "29 days"],
  ["K·DEC", "December", "December", "29 days"],
  ["K·INT", "Intercalaris", "Leap Month", "27 days (every other year)"],
];

const LEGEND_DAYTYPES = [
  ["F", "Fastus dies", "Lawful day — courts open, legal business permitted"],
  [
    "N",
    "Nefastus dies",
    "Forbidden day — no legal business, religious observance only",
  ],
  [
    "C",
    "Comitialis dies",
    "Assembly day — political assemblies could meet and vote",
  ],
  [
    "NP",
    "Nefastus Publicus",
    "Public festival — all public business suspended",
  ],
  ["EN", "Endotercisus", "Split day — morning/evening nefastus, midday fastus"],
];

const LEGEND_COMBOS = [
  ["BF", "B-letter day + Fastus", "8th nundinal position, courts open"],
  ["CN", "Comitialis + Nefastus", "Assembly forbidden this particular day"],
  ["NP", "Nefastus Publicus", "Full state holiday (most common festival mark)"],
  [
    "QRCF",
    "Quando Rex Comitiavit Fas",
    "Lawful after the king performed rites",
  ],
  ["QSTDF", "Quando Stercus Delatum Fas", "Lawful after ritual refuse removal"],
];

/* ─── Component ───────────────────────────────────────────────────────────────── */
export default function FastiViewer() {
  const [selected, setSelected] = useState<Annotation | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [showLegend, setShowLegend] = useState(false);
  const [scale, setScale] = useState(1.0);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [isPanning, setIsPanning] = useState(false);

  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const panStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  /* ── Keyboard close ── */
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelected(null);
        setShowHistory(false);
        setShowLegend(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  /* ── Mouse wheel zoom ── */
  const handleWheel = useCallback((e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setScale((s) => Math.min(3.0, Math.max(0.5, s + delta)));
  }, []);

  /* ── Pan handlers ── */
  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if ((e.target as SVGElement).closest("[data-zone]")) return;
      setIsPanning(true);
      panStart.current = { x: e.clientX, y: e.clientY, panX, panY };
    },
    [panX, panY],
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!isPanning) return;
      const dx = e.clientX - panStart.current.x;
      const dy = e.clientY - panStart.current.y;
      setPanX(panStart.current.panX + dx);
      setPanY(panStart.current.panY + dy);
    },
    [isPanning],
  );

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);

  /* ── Touch zoom/pan (pinch) ── */
  const touchStart = useRef<{ dist: number; scale: number } | null>(null);
  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        touchStart.current = {
          dist: Math.hypot(dx, dy),
          scale,
        };
      }
    },
    [scale],
  );
  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2 && touchStart.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const ratio = dist / touchStart.current.dist;
      setScale(Math.min(3.0, Math.max(0.5, touchStart.current.scale * ratio)));
    }
  }, []);

  const handleAnnotationClick = useCallback((ann: Annotation) => {
    setSelected((prev) => (prev?.id === ann.id ? null : ann));
  }, []);

  const badgeColor = (type: AnnotationType) => TYPE_COLORS[type];

  return (
    <div className="fasti-root">
      {/* ── Header ── */}
      <header className="fasti-header" data-ocid="fasti.header">
        <div>
          <div className="fasti-header-title">
            Fasti Antiates Maiores — Interactive Roman Calendar
          </div>
          <div className="fasti-header-subtitle">
            Pre-Julian Republican Roman Calendar, c. 84–55 BC &nbsp;|&nbsp;
            Antium (Anzio), Italy
          </div>
        </div>
        <div className="fasti-header-actions">
          <button
            type="button"
            className="fasti-btn"
            onClick={() => setShowHistory(true)}
            data-ocid="fasti.history_button"
            aria-label="Show history"
          >
            History
          </button>
          <button
            type="button"
            className="fasti-btn"
            onClick={() => setShowLegend(true)}
            data-ocid="fasti.legend_button"
            aria-label="Show legend"
          >
            Legend
          </button>
        </div>
      </header>

      {/* ── Main ── */}
      <div className="fasti-main">
        {/* ── Canvas wrapper ── */}
        <div
          ref={containerRef}
          className={`fasti-canvas-wrapper${isPanning ? " grabbing" : ""}`}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          data-ocid="fasti.canvas_target"
          style={{
            paddingRight: selected ? "340px" : "0",
            transition: "padding 0.3s ease",
          }}
        >
          <div
            className="fasti-image-container"
            style={{
              transform: `translate(${panX}px, ${panY}px) scale(${scale})`,
            }}
          >
            {/* Calendar image */}
            <img
              ref={imgRef}
              src="/assets/fasti-antiates.png"
              alt="Fasti Antiates Maiores — Republican Roman Calendar fresco, c. 84–55 BC"
              className="fasti-calendar-img"
              draggable={false}
            />

            {/* SVG Overlay */}
            <svg
              className="fasti-svg-overlay"
              viewBox="0 0 1456 816"
              preserveAspectRatio="xMidYMid meet"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              {ANNOTATIONS.map((ann) => {
                const isSelected = selected?.id === ann.id;
                const isHovered = hovered === ann.id;
                const color = "#c8610a";
                const typeColor = badgeColor(ann.type);

                let fillOpacity = 0;
                let strokeOpacity = 0;
                let strokeWidth = 1.5;

                if (isSelected) {
                  fillOpacity = 0.35;
                  strokeOpacity = 1;
                  strokeWidth = 2.5;
                } else if (isHovered) {
                  fillOpacity = 0.2;
                  strokeOpacity = 0.75;
                }

                // Render as polygon
                return (
                  <polygon
                    key={ann.id}
                    data-zone={ann.id}
                    points={ann.points}
                    fill={color}
                    fillOpacity={fillOpacity}
                    stroke={isSelected ? color : isHovered ? typeColor : color}
                    strokeOpacity={strokeOpacity}
                    strokeWidth={strokeWidth}
                    style={{ cursor: "pointer", transition: "all 0.15s ease" }}
                    onMouseEnter={() => setHovered(ann.id)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAnnotationClick(ann);
                    }}
                    data-ocid={`fasti.zone.${ann.id}`}
                    aria-label={`${ann.label}: ${ann.translation}`}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleAnnotationClick(ann);
                      }
                    }}
                  />
                );
              })}
            </svg>
          </div>
        </div>

        {/* ── Side Panel ── */}
        <aside
          className={`fasti-side-panel${selected ? " open" : ""}`}
          data-ocid="fasti.side_panel"
          aria-live="polite"
        >
          {selected && (
            <>
              <div className="fasti-panel-header">
                <div style={{ flex: 1, minWidth: 0 }}>
                  <span
                    className="fasti-type-badge"
                    style={{
                      background: badgeColor(selected.type),
                      color: "#e8d5b0",
                    }}
                  >
                    {TYPE_LABELS[selected.type]}
                  </span>
                  <div className="fasti-panel-label">{selected.label}</div>
                  <div className="fasti-panel-translation">
                    {selected.translation}
                  </div>
                </div>
                <button
                  type="button"
                  className="fasti-panel-close"
                  onClick={() => setSelected(null)}
                  aria-label="Close panel"
                  data-ocid="fasti.panel.close_button"
                >
                  ×
                </button>
              </div>

              <div className="fasti-panel-body">
                <div className="fasti-section-title">Explanation</div>
                <p className="fasti-explanation">{selected.explanation}</p>

                <div className="fasti-divider" />

                <div className="fasti-section-title">Historical Context</div>
                <p className="fasti-context">{selected.historicalContext}</p>
              </div>
            </>
          )}
        </aside>
      </div>

      {/* ── Zoom Controls ── */}
      <div className="fasti-zoom-controls" data-ocid="fasti.zoom_controls">
        <button
          type="button"
          className="fasti-zoom-btn"
          onClick={() => setScale((s) => Math.min(3.0, s + 0.25))}
          aria-label="Zoom in"
          data-ocid="fasti.zoom_in_button"
        >
          +
        </button>
        <div className="fasti-zoom-label">{Math.round(scale * 100)}%</div>
        <button
          type="button"
          className="fasti-zoom-btn"
          onClick={() => setScale((s) => Math.max(0.5, s - 0.25))}
          aria-label="Zoom out"
          data-ocid="fasti.zoom_out_button"
        >
          −
        </button>
        <button
          type="button"
          className="fasti-zoom-btn"
          style={{ fontSize: "0.7rem", marginTop: "4px" }}
          onClick={() => {
            setScale(1.0);
            setPanX(0);
            setPanY(0);
          }}
          aria-label="Reset zoom"
          data-ocid="fasti.zoom_reset_button"
          title="Reset"
        >
          ↺
        </button>
      </div>

      {/* ── Mini Legend ── */}
      <div className="fasti-mini-legend" data-ocid="fasti.mini_legend">
        <div className="fasti-mini-legend-title">Day Types</div>
        {[
          { code: "F", label: "Lawful (courts open)", color: "#2a5c2a" },
          { code: "N", label: "Forbidden (religious)", color: "#5c1a1a" },
          { code: "C", label: "Assembly day", color: "#1a3a5c" },
          { code: "NP", label: "Public festival", color: "#5c3a00" },
          { code: "EN", label: "Split day", color: "#4a1a6b" },
        ].map((item) => (
          <div key={item.code} className="fasti-mini-legend-row">
            <span
              className="fasti-mini-legend-dot"
              style={{ background: item.color }}
            />
            <strong style={{ color: "#c8610a", minWidth: "24px" }}>
              {item.code}
            </strong>
            <span>{item.label}</span>
          </div>
        ))}
      </div>

      {/* ── Hover hint ── */}
      {!selected && (
        <div className="fasti-hint">
          Click or hover any zone to see translation &amp; historical context
        </div>
      )}

      {/* ── History Modal ── */}
      {showHistory && (
        <div
          className="fasti-modal-overlay"
          onClick={() => setShowHistory(false)}
          onKeyDown={(e) => e.key === "Escape" && setShowHistory(false)}
          data-ocid="fasti.history_modal"
          aria-label="History of the Fasti Antiates Maiores"
          role="presentation"
        >
          <dialog
            open
            className="fasti-modal"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
            aria-modal="true"
            aria-label="History of the Fasti Antiates Maiores"
          >
            <button
              type="button"
              className="fasti-modal-close"
              onClick={() => setShowHistory(false)}
              aria-label="Close history"
              data-ocid="fasti.history_modal.close_button"
            >
              ×
            </button>
            <h2>Fasti Antiates Maiores</h2>
            <div className="fasti-modal-subtitle">
              The Oldest Surviving Roman Calendar
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "16px",
                marginBottom: "20px",
              }}
            >
              {[
                { label: "Created", value: "84–55 BC (Late Republic)" },
                { label: "Discovered", value: "1915, Anzio (Antium), Italy" },
                {
                  label: "Now Held",
                  value: "Palazzo Massimo alle Terme, Rome",
                },
                { label: "Size", value: "1.16m × 2.5m painted wall fresco" },
                { label: "Medium", value: "Red & black paint on plaster" },
                { label: "Calendar Type", value: "Pre-Julian lunar, 355 days" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  style={{
                    background: "rgba(200,97,10,0.07)",
                    border: "1px solid #3a2200",
                    borderRadius: "4px",
                    padding: "10px 12px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "0.6rem",
                      color: "#c8610a",
                      fontWeight: 700,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      marginBottom: "4px",
                    }}
                  >
                    {stat.label}
                  </div>
                  <div style={{ fontSize: "0.82rem", color: "#e8d5b0" }}>
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            {HISTORY_CONTENT.split("\n\n").map((para) => (
              <p key={para.slice(0, 40)}>{para}</p>
            ))}
          </dialog>
        </div>
      )}

      {/* ── Legend Modal ── */}
      {showLegend && (
        <div
          className="fasti-modal-overlay"
          onClick={() => setShowLegend(false)}
          onKeyDown={(e) => e.key === "Escape" && setShowLegend(false)}
          data-ocid="fasti.legend_modal"
          aria-label="Calendar legend and translation key"
          role="presentation"
        >
          <dialog
            open
            className="fasti-modal"
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
            aria-modal="true"
            aria-label="Calendar legend and translation key"
          >
            <button
              type="button"
              className="fasti-modal-close"
              onClick={() => setShowLegend(false)}
              aria-label="Close legend"
              data-ocid="fasti.legend_modal.close_button"
            >
              ×
            </button>
            <h2>Translation Key &amp; Legend</h2>
            <div className="fasti-modal-subtitle">
              Complete guide to all symbols, codes, and abbreviations
            </div>

            <h3>Month Abbreviations</h3>
            <table>
              <thead>
                <tr>
                  <th>Abbreviation</th>
                  <th>Latin Name</th>
                  <th>English</th>
                  <th>Length</th>
                </tr>
              </thead>
              <tbody>
                {LEGEND_MONTHS.map(([abbr, latin, english, days]) => (
                  <tr key={abbr}>
                    <td>{abbr}</td>
                    <td>{latin}</td>
                    <td>{english}</td>
                    <td>{days}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h3>Structural Markers</h3>
            <table>
              <thead>
                <tr>
                  <th>Marker</th>
                  <th>Latin Name</th>
                  <th>Day</th>
                  <th>Meaning</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>K</td>
                  <td>Kalendae</td>
                  <td>Day 1</td>
                  <td>First day; debts due; origin of "calendar"</td>
                </tr>
                <tr>
                  <td>NON</td>
                  <td>Nonae</td>
                  <td>Day 5 or 7</td>
                  <td>Nine days before Ides (inclusive count)</td>
                </tr>
                <tr>
                  <td>EIDVS</td>
                  <td>Idus</td>
                  <td>Day 13 or 15</td>
                  <td>Sacred to Jupiter; "Beware the Ides of March"</td>
                </tr>
              </tbody>
            </table>

            <h3>Nundinal Letters (Market Cycle)</h3>
            <p>
              Letters A through H repeat continuously through the year,
              indicating each day's position in the 8-day market week
              (nundinae). The market day letter was painted in RED — origin of
              "red-letter day."
            </p>

            <h3>Day Type Codes (Notae Dierum)</h3>
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Latin Name</th>
                  <th>Meaning</th>
                </tr>
              </thead>
              <tbody>
                {LEGEND_DAYTYPES.map(([code, latin, meaning]) => (
                  <tr key={code}>
                    <td>{code}</td>
                    <td>{latin}</td>
                    <td>{meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h3>Common Combinations</h3>
            <table>
              <thead>
                <tr>
                  <th>Text</th>
                  <th>Components</th>
                  <th>Meaning</th>
                </tr>
              </thead>
              <tbody>
                {LEGEND_COMBOS.map(([text, comp, meaning]) => (
                  <tr key={text}>
                    <td>{text}</td>
                    <td>{comp}</td>
                    <td>{meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h3>Bottom Row Numerals</h3>
            <table>
              <thead>
                <tr>
                  <th>Roman</th>
                  <th>Arabic</th>
                  <th>Months</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>XXXI</td>
                  <td>31</td>
                  <td>March, May, Quinctilis (July), October</td>
                </tr>
                <tr>
                  <td>XXIX</td>
                  <td>29</td>
                  <td>
                    January, April, June, Sextilis, September, November,
                    December
                  </td>
                </tr>
                <tr>
                  <td>XXVIII</td>
                  <td>28</td>
                  <td>February</td>
                </tr>
                <tr>
                  <td>XXVII</td>
                  <td>27</td>
                  <td>Mensis Intercalaris (leap month, every other year)</td>
                </tr>
              </tbody>
            </table>
          </dialog>
        </div>
      )}
    </div>
  );
}
