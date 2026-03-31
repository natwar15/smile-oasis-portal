export type Question = {
  id: string;
  section: string;
  translationKey: string;
  multiSelect?: boolean;
  showIf?: (answers: Record<string, string | string[]>) => boolean;
  urgentAlert?: boolean;
  urgentOptionIndex?: number;
};

export const sections = [
  'about',
  'brushing',
  'interdental',
  'diet',
  'gums',
  'sensitivity',
  'dryMouth',
  'tobacco',
  'orthodontics',
  'visits',
] as const;

export const questions: Question[] = [
  // About section
  {
    id: 'age',
    section: 'about',
    translationKey: 'questions.age',
  },
  {
    id: 'forWhom',
    section: 'about',
    translationKey: 'questions.forWhom',
  },
  // Brushing section
  {
    id: 'brushFreq',
    section: 'brushing',
    translationKey: 'questions.brushFreq',
  },
  {
    id: 'brushDuration',
    section: 'brushing',
    translationKey: 'questions.brushDuration',
  },
  {
    id: 'brushType',
    section: 'brushing',
    translationKey: 'questions.brushType',
  },
  // Interdental section
  {
    id: 'interdentalFreq',
    section: 'interdental',
    translationKey: 'questions.interdentalFreq',
  },
  {
    id: 'interdentalType',
    section: 'interdental',
    translationKey: 'questions.interdentalType',
    multiSelect: true,
  },
  // Diet section
  {
    id: 'sugarFreq',
    section: 'diet',
    translationKey: 'questions.sugarFreq',
  },
  {
    id: 'acidDrinks',
    section: 'diet',
    translationKey: 'questions.acidDrinks',
  },
  {
    id: 'snacking',
    section: 'diet',
    translationKey: 'questions.snacking',
  },
  // Gums section
  {
    id: 'gumBleeding',
    section: 'gums',
    translationKey: 'questions.gumBleeding',
  },
  {
    id: 'gumSymptoms',
    section: 'gums',
    translationKey: 'questions.gumSymptoms',
    multiSelect: true,
  },
  // Sensitivity section
  {
    id: 'sensitivity',
    section: 'sensitivity',
    translationKey: 'questions.sensitivity',
  },
  {
    id: 'pain',
    section: 'sensitivity',
    translationKey: 'questions.pain',
    urgentAlert: true,
    urgentOptionIndex: 3,
  },
  // Dry Mouth section
  {
    id: 'dryMouth',
    section: 'dryMouth',
    translationKey: 'questions.dryMouth',
  },
  {
    id: 'medications',
    section: 'dryMouth',
    translationKey: 'questions.medications',
  },
  // Tobacco section
  {
    id: 'tobacco',
    section: 'tobacco',
    translationKey: 'questions.tobacco',
  },
  {
    id: 'alcohol',
    section: 'tobacco',
    translationKey: 'questions.alcohol',
  },
  // Orthodontics section
  {
    id: 'appliances',
    section: 'orthodontics',
    translationKey: 'questions.appliances',
    multiSelect: true,
  },
  {
    id: 'applianceDifficulty',
    section: 'orthodontics',
    translationKey: 'questions.applianceDifficulty',
    showIf: (answers) => {
      const appliancesAnswer = answers['appliances'];
      if (Array.isArray(appliancesAnswer)) {
        return !appliancesAnswer.includes('6');
      }
      return appliancesAnswer !== '6';
    },
  },
  // Visits section
  {
    id: 'lastVisit',
    section: 'visits',
    translationKey: 'questions.lastVisit',
  },
  {
    id: 'dentalAnxiety',
    section: 'visits',
    translationKey: 'questions.dentalAnxiety',
  },
];

export function encodeAnswers(
  answers: Record<string, string | string[]>
): string {
  const json = JSON.stringify(answers);
  return btoa(json);
}

export function decodeAnswers(
  hash: string
): Record<string, string | string[]> {
  const json = atob(hash);
  return JSON.parse(json);
}

export function calculateScore(
  answers: Record<string, string | string[]>
): number {
  let score = 0;

  // brushFreq: "0" (2x daily) = +15, "1"=+8, "2"=+3, "3"=0
  if (answers['brushFreq'] !== undefined) {
    const brushFreq = answers['brushFreq'];
    if (brushFreq === '0') score += 15;
    else if (brushFreq === '1') score += 8;
    else if (brushFreq === '2') score += 3;
    else if (brushFreq === '3') score += 0;
  }

  // brushDuration: "0" (2min) = +10, "1"=+5, "2"=+2, "3"=+3
  if (answers['brushDuration'] !== undefined) {
    const brushDuration = answers['brushDuration'];
    if (brushDuration === '0') score += 10;
    else if (brushDuration === '1') score += 5;
    else if (brushDuration === '2') score += 2;
    else if (brushDuration === '3') score += 3;
  }

  // brushType: "0" (electric) = +5, "1"=+3, "2"=0
  if (answers['brushType'] !== undefined) {
    const brushType = answers['brushType'];
    if (brushType === '0') score += 5;
    else if (brushType === '1') score += 3;
    else if (brushType === '2') score += 0;
  }

  // interdentalFreq: "0" (daily)=+15, "1"=+8, "2"=+3, "3"=0, "4"=0
  if (answers['interdentalFreq'] !== undefined) {
    const interdentalFreq = answers['interdentalFreq'];
    if (interdentalFreq === '0') score += 15;
    else if (interdentalFreq === '1') score += 8;
    else if (interdentalFreq === '2') score += 3;
    else if (interdentalFreq === '3') score += 0;
    else if (interdentalFreq === '4') score += 0;
  }

  // sugarFreq: "0"=+10, "1"=+6, "2"=+3, "3"=0
  if (answers['sugarFreq'] !== undefined) {
    const sugarFreq = answers['sugarFreq'];
    if (sugarFreq === '0') score += 10;
    else if (sugarFreq === '1') score += 6;
    else if (sugarFreq === '2') score += 3;
    else if (sugarFreq === '3') score += 0;
  }

  // snacking: "0"=+5, "1"=0, "2"=+2
  if (answers['snacking'] !== undefined) {
    const snacking = answers['snacking'];
    if (snacking === '0') score += 5;
    else if (snacking === '1') score += 0;
    else if (snacking === '2') score += 2;
  }

  // gumBleeding: "0"=+10, "1"=+5, "2"=0, "3"=+3
  if (answers['gumBleeding'] !== undefined) {
    const gumBleeding = answers['gumBleeding'];
    if (gumBleeding === '0') score += 10;
    else if (gumBleeding === '1') score += 5;
    else if (gumBleeding === '2') score += 0;
    else if (gumBleeding === '3') score += 3;
  }

  // sensitivity: "0"=+5, "1"=+3, "2"=+1, "3"=0
  if (answers['sensitivity'] !== undefined) {
    const sensitivity = answers['sensitivity'];
    if (sensitivity === '0') score += 5;
    else if (sensitivity === '1') score += 3;
    else if (sensitivity === '2') score += 1;
    else if (sensitivity === '3') score += 0;
  }

  // dryMouth: "0"=+5, "1"=+3, "2"=+1, "3"=0
  if (answers['dryMouth'] !== undefined) {
    const dryMouth = answers['dryMouth'];
    if (dryMouth === '0') score += 5;
    else if (dryMouth === '1') score += 3;
    else if (dryMouth === '2') score += 1;
    else if (dryMouth === '3') score += 0;
  }

  // tobacco: "0"=+10, "1"=+7, "2"=+3, "3"=0
  if (answers['tobacco'] !== undefined) {
    const tobacco = answers['tobacco'];
    if (tobacco === '0') score += 10;
    else if (tobacco === '1') score += 7;
    else if (tobacco === '2') score += 3;
    else if (tobacco === '3') score += 0;
  }

  // lastVisit: "0"=+10, "1"=+7, "2"=+3, "3"=0, "4"=0
  if (answers['lastVisit'] !== undefined) {
    const lastVisit = answers['lastVisit'];
    if (lastVisit === '0') score += 10;
    else if (lastVisit === '1') score += 7;
    else if (lastVisit === '2') score += 3;
    else if (lastVisit === '3') score += 0;
    else if (lastVisit === '4') score += 0;
  }

  return Math.min(score, 100);
}
