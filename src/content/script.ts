/** Single source of truth for ALL on-screen text. Do not retype text in scenes: import from here. */

export interface SceneScript {
  id: number; // 1..10
  act: 1 | 2;
  /** Exact scene title as given in the brief (shown in HUD). */
  title: string;
  /** Small spaced-caps line under/above the title (date / source), if any. */
  kicker?: string;
  /** Short keywords / bullets for step 0. */
  bullets: string[];
  /** Full descriptive text, verbatim from the brief (use for body text / reference). */
  summary: string;
  /** Step 1 thesis (headline sentence). */
  thesis: string;
  /** Optional longer thesis detail. */
  thesisDetail?: string;
  /** Quotes WITH their Romanian quotation marks „ ” already included. */
  quotes: string[];
}

export interface ActScript {
  act: 1 | 2;
  work: string; // with „ ”
  author: string;
  workFull: string; // „Titlu” de Autor
}

export const ACTS: Record<1 | 2, ActScript> = {
  1: { act: 1, work: '„Alexandru Lăpușneanul”', author: 'Costache Negruzzi', workFull: '„Alexandru Lăpușneanul” de Costache Negruzzi' },
  2: { act: 2, work: '„Luceafărul”', author: 'Mihai Eminescu', workFull: '„Luceafărul” de Mihai Eminescu' },
};

export const SCRIPT: SceneScript[] = [
  {
    id: 1, act: 1,
    title: 'Curentul literar',
    kicker: '1840 · Dacia literară',
    bullets: [
      'Romantism: inspirația din istoria națională',
      'Antiteza: tiranul crud Lăpușneanul ↔ blânda Doamnă Ruxanda',
      'Realism: construcție riguroasă în 4 capitole',
    ],
    summary: '1840, Dacia literară. Nuvelă istorică pașoptistă ce combină romantismul (inspirația din istoria națională, antiteza dintre tiranul crud Lăpușneanul și blânda Doamnă Ruxanda) cu realismul (construcție riguroasă în 4 capitole).',
    thesis: 'Nuvelă istorică pașoptistă',
    quotes: [],
  },
  {
    id: 2, act: 1,
    title: 'Tema și viziunea despre lume',
    bullets: ['Setea de putere', 'Tirania domnitorului', 'Trădarea boierească'],
    summary: 'Setea de putere, tirania domnitorului și trădarea boierească. Puterea absolută corupe, iar violența și nedreptatea atrag inevitabil pedeapsa într-o lume dură, plină de prefăcătorie.',
    thesis: 'Puterea absolută corupe, iar violența și nedreptatea atrag inevitabil pedeapsa într-o lume dură, plină de prefăcătorie.',
    quotes: [],
  },
  {
    id: 3, act: 1,
    title: 'Secvența 1 – Solia boierilor (Cap. I)',
    bullets: [
      'Patru boieri îi cer să se întoarcă',
      'Norodul nu-l vrea',
      'El răstoarnă jocul puterii prin forță și răzbunare',
    ],
    summary: 'Patru boieri îi cer să se întoarcă spunând că norodul nu-l vrea. El răstoarnă jocul puterii prin forță și răzbunare.',
    thesis: 'El răstoarnă jocul puterii prin forță și răzbunare.',
    quotes: ['„Dacă voi nu mă vreți, eu vă vreu.”'],
  },
  {
    id: 4, act: 1,
    title: 'Secvența 2 – Ospățul și piramida de capete (Cap. III)',
    bullets: [
      'Îi cheamă pe boieri sub pretextul împăcării',
      'Îi ucide pe toți cei 47',
      'Piramida de capete, așezată după rang',
      'Arătată Doamnei Ruxanda ca „leac de frică”',
    ],
    summary: 'Îi cheamă pe boieri sub pretextul împăcării, îi ucide pe toți cei 47 și construiește o piramidă de capete așezată după rang, arătând-o Doamnei Ruxanda ca „leac de frică”. Cruzime rece și putere absolută.',
    thesis: 'Cruzime rece și putere absolută.',
    quotes: ['„leac de frică”'],
  },
  {
    id: 5, act: 1,
    title: 'Caracterizarea lui Lăpușneanul',
    bullets: ['Viclean', 'Hotărât', 'Disimulat', 'Nemilos'],
    summary: 'Viclean, hotărât, disimulat și nemilos.',
    thesis: 'Viclean, hotărât, disimulat și nemilos.',
    quotes: ['„Proști, dar mulți.”', '„De mă voi scula, pre mulți am să popesc și eu.”'],
  },
  {
    id: 6, act: 2,
    title: 'Curentul literar',
    kicker: '1883 · Convorbiri literare',
    bullets: [
      'Antiteza dintre planul terestru și cel cosmic',
      'Elemente fantastice și mitologice',
      'Natura în legătură cu sentimentele',
      'Iubirea imposibilă',
    ],
    summary: '1883, Convorbiri literare. Poem romantic. Antiteza dintre planul terestru și cel cosmic, elemente fantastice și mitologice, natura în legătură cu sentimentele, iubirea imposibilă.',
    thesis: 'Poem romantic',
    quotes: [],
  },
  {
    id: 7, act: 2,
    title: 'Tema și viziunea despre lume',
    bullets: [
      'I. Iubirea Cătălina–Luceafăr',
      'II. Iubirea Cătălin–Cătălina',
      'III. Călătoria cosmică a lui Hyperion',
      'IV. Revenirea la condiția eternă',
    ],
    summary: 'Condiția omului de geniu (Hyperion – cunoaștere absolută, dar condamnat la singurătate). Structură în 4 tablouri: I. Iubirea Cătălina–Luceafăr, II. Iubirea Cătălin–Cătălina, III. Călătoria cosmică a lui Hyperion, IV. Revenirea la condiția eternă.',
    thesis: 'Condiția omului de geniu',
    thesisDetail: 'Hyperion – cunoaștere absolută, dar condamnat la singurătate',
    quotes: [],
  },
  {
    id: 8, act: 2,
    title: 'Secvența 1 – Chemările Cătălinei',
    bullets: [
      'Cele două invocații către Luceafăr',
      'Hyperion devine mai întâi înger',
      'Apoi demon',
    ],
    summary: 'Cele două invocații către Luceafăr; Hyperion se metamorfozează mai întâi într-un înger, apoi într-un demon (natură duală, imposibilitatea apropierii dintre cele două lumi).',
    thesis: 'Natură duală · imposibilitatea apropierii dintre cele două lumi',
    quotes: [],
  },
  {
    id: 9, act: 2,
    title: 'Secvența 2 – Zborul cosmic și dialogul cu Demiurgul',
    bullets: [
      'Călătoria prin Univers',
      'Întâlnirea cu Demiurgul',
      'Hyperion cere dezlegarea de nemurire pentru a iubi',
    ],
    summary: 'Călătoria prin Univers și întâlnirea cu Demiurgul; Hyperion cere dezlegarea de nemurire pentru a iubi, dar Demiurgul refuză pentru a-i păstra esența eternă.',
    thesis: 'Demiurgul refuză pentru a-i păstra esența eternă.',
    quotes: [],
  },
  {
    id: 10, act: 2,
    title: 'Caracterizarea lui Hyperion',
    bullets: ['Superior', 'Nemuritor', 'Capabil de sacrificiu', 'Solitar'],
    summary: 'Geniul romantic – superior, nemuritor, capabil de sacrificiu, dar solitar.',
    thesis: 'Geniul romantic – superior, nemuritor, capabil de sacrificiu, dar solitar.',
    quotes: ['„Tu ești din forma cea dintâi”', '„Ci eu în lumea mea mă simt / Nemuritor și rece.”'],
  },
];
