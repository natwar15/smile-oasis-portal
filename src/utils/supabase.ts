import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://cmlwyggitplfhihwytsc.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNtbHd5Z2dpdHBsZmhpaHd5dHNjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ5NjU5NzQsImV4cCI6MjA5MDU0MTk3NH0.x3iTdd38szfbUPNtq69Gm6lnXJC4_blchAxy16K9jv8';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Valid practice IDs
const VALID_PRACTICES = ['bradford', 'ripon', 'leeds'] as const;

/**
 * Extract practice_id from URL search params (?practice=bradford)
 */
export function getPracticeId(): string {
  const params = new URLSearchParams(window.location.search);
  const practice = params.get('practice')?.toLowerCase();
  if (practice && (VALID_PRACTICES as readonly string[]).includes(practice)) {
    return practice;
  }
  return 'unknown';
}

/**
 * Derive risk flags and section scores from questionnaire answers,
 * then insert an anonymous row into oral_health_sessions.
 */
export async function submitSession(
  answers: Record<string, string | string[]>,
  score: number,
  lang: string,
  startTime: number,
): Promise<void> {
  try {
    const practiceId = getPracticeId();

    // Age group mapping
    const ageMap: Record<string, string> = {
      '0': 'under6', '1': '6-12', '2': '13-17',
      '3': '18-30', '4': '31-50', '5': '51-65', '6': 'over65',
    };
    const ageGroup = typeof answers.age === 'string' ? (ageMap[answers.age] || null) : null;

    // Helper to get string answer index
    const idx = (key: string): number => {
      const v = answers[key];
      return typeof v === 'string' ? parseInt(v, 10) : -1;
    };

    // Risk flags
    const flagGumBleeding = idx('gumBleeding') >= 2;       // "Often" or worse
    const flagSeverePain = idx('pain') >= 3;                // "Severe pain"
    const flagSmoker = idx('tobacco') >= 2;                 // "Occasionally" or "Daily"
    const flagOverdueCheckup = idx('lastVisit') >= 3;       // "2+ years" or "don't remember"
    const flagDentalAnxiety = idx('dentalAnxiety') >= 2;    // "Very anxious" or "too scared"
    const flagDryMouth = idx('dryMouth') >= 2;              // "Often" or worse
    const flagNoInterdental = idx('interdentalFreq') >= 3;  // "Never" or "don't know how"
    const flagPoorBrushing = idx('brushFreq') >= 2;         // "Few times a week" or "Rarely"

    // Section scores (simple: option 0 = best, scale to 0-100)
    const sectionScore = (keys: string[]): number | null => {
      let total = 0;
      let count = 0;
      for (const k of keys) {
        const i = idx(k);
        if (i < 0) continue;
        // Normalize: 0 = best (100), higher index = worse
        const maxOpts = 4; // most questions have 4 options
        total += Math.max(0, 100 - (i / (maxOpts - 1)) * 100);
        count++;
      }
      return count > 0 ? Math.round(total / count) : null;
    };

    const sectionBrushingScore = sectionScore(['brushFreq', 'brushDuration', 'brushType']);
    const sectionGumScore = sectionScore(['gumBleeding', 'sensitivity', 'pain']);
    const sectionDietScore = sectionScore(['sugarFreq', 'acidDrinks', 'snacking']);

    // Questions answered count
    const questionsAnswered = Object.keys(answers).length;

    // Time to complete
    const timeToComplete = Math.round((Date.now() - startTime) / 1000);

    const { error } = await supabase.from('oral_health_sessions').insert({
      practice_id: practiceId,
      lang_code: lang,
      score: Math.round(score),
      age_group: ageGroup,
      source: 'patient_self',
      flag_gum_bleeding: flagGumBleeding,
      flag_severe_pain: flagSeverePain,
      flag_smoker: flagSmoker,
      flag_overdue_checkup: flagOverdueCheckup,
      flag_dental_anxiety: flagDentalAnxiety,
      flag_dry_mouth: flagDryMouth,
      flag_no_interdental: flagNoInterdental,
      flag_poor_brushing: flagPoorBrushing,
      section_brushing_score: sectionBrushingScore,
      section_gum_score: sectionGumScore,
      section_diet_score: sectionDietScore,
      questions_answered: questionsAnswered,
      time_to_complete_seconds: timeToComplete,
    });

    if (error) {
      console.error('Supabase insert error:', error.message);
    }
  } catch (err) {
    // Silent fail — don't disrupt user experience
    console.error('Session submit failed:', err);
  }
}
