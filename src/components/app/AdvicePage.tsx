'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Printer,
  Copy,
  Check,
  Link2,
  AlertTriangle,
  Sparkles,
  Star,
  ArrowLeft,
  Droplets,
  Apple,
  Heart,
  Zap,
  Cigarette,
  Wrench,
  Calendar,
  Shield,
  Lightbulb,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { decodeAnswers, calculateScore } from '../../data/questions';
import { incrementCounter } from '../../utils/counter';
import { submitSession } from '../../utils/supabase';
import { useLanguage } from '../../contexts/LanguageContext';
import { WhatsAppShareButton } from './WhatsAppShareButton';

interface AdvicePageProps {
  encodedData: string;
  onBack: () => void;
  clinicianNote?: string;
  isClinicianGenerated?: boolean;
}

interface AdviceItem {
  type: 'paragraph' | 'tip' | 'warning' | 'steps' | 'list';
  content: string | string[];
  title?: string;
}

interface AdviceSection {
  id: string;
  title: string;
  icon: LucideIcon;
  priority: 'high' | 'medium' | 'low';
  show: boolean;
  items: AdviceItem[];
}

export default function AdvicePage({
  encodedData,
  onBack,
  clinicianNote,
  isClinicianGenerated,
}: AdvicePageProps) {
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [score, setScore] = useState(0);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(['emergency', 'brushing'])
  );
  const [copied, setCopied] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const { lang } = useLanguage();

  useEffect(() => {
    try {
      const decodedAnswers = decodeAnswers(encodedData);
      setAnswers(decodedAnswers);
      const calculatedScore = calculateScore(decodedAnswers);
      setScore(calculatedScore);
      // Increment the global anonymous completion counter
      incrementCounter().catch(() => {});
      // Submit anonymous session data to Supabase
      const startTime = parseInt(sessionStorage.getItem('checkStartTime') || '0', 10) || Date.now();
      submitSession(decodedAnswers, calculatedScore, lang, startTime).catch(() => {});
    } catch (error) {
      console.error('Error decoding answers:', error);
    }
  }, [encodedData]);

  const scoreLevel = useMemo(() => {
    if (score >= 80) return 'excellent';
    if (score >= 60) return 'good';
    if (score >= 40) return 'attention';
    return 'improvement';
  }, [score]);

  const scoreColor = {
    excellent: 'emerald-500',
    good: 'teal-500',
    attention: 'amber-500',
    improvement: 'rose-500',
  }[scoreLevel];

  const scoreLabel = {
    excellent: 'Excellent',
    good: 'Good',
    attention: 'Needs Attention',
    improvement: 'Needs Improvement',
  }[scoreLevel];

  const generateStrengthsAndFocusAreas = () => {
    const strengths: string[] = [];
    const focusAreas: string[] = [];

    if (answers.brushFreq === '0' && answers.brushDuration === '0') {
      strengths.push('Regular brushing routine');
    } else {
      focusAreas.push('Improve brushing habits');
    }

    if (answers.interdentalFreq === '0') {
      strengths.push('Daily interdental cleaning');
    } else if (answers.interdentalFreq === '3' || answers.interdentalFreq === '4') {
      focusAreas.push('Start cleaning between teeth');
    }

    if (answers.gumBleeding === '0') {
      strengths.push('Healthy gums');
    } else {
      focusAreas.push('Address gum health');
    }

    if (answers.dryMouth === '0') {
      strengths.push('Good saliva flow');
    } else {
      focusAreas.push('Manage dry mouth');
    }

    if (answers.tobacco === '0') {
      strengths.push('Smoke-free lifestyle');
    } else if (answers.tobacco !== '1') {
      focusAreas.push('Consider quitting tobacco');
    }

    if (answers.sensitivity === '0') {
      strengths.push('No tooth sensitivity');
    } else {
      focusAreas.push('Address tooth sensitivity');
    }

    return {
      strengths: strengths.slice(0, 3),
      focusAreas: focusAreas.slice(0, 3),
    };
  };

  const generateAdviceSections = (): AdviceSection[] => {
    const sections: AdviceSection[] = [];

    // 1. BRUSHING (always shown)
    const brushingItems: AdviceItem[] = [];
    if (answers.brushFreq === '0' && answers.brushDuration === '0') {
      brushingItems.push({
        type: 'paragraph',
        content:
          "Great work! You're brushing at the recommended frequency and duration. Keep it up!",
      });
      brushingItems.push({
        type: 'tip',
        content:
          "Don't rinse with water after brushing — just spit. This keeps the fluoride working longer on your teeth.",
      });
    }
    if (answers.brushFreq !== '0') {
      brushingItems.push({
        type: 'warning',
        content:
          'Brushing twice daily is the single most important thing you can do for your oral health. Plaque starts reforming within hours of brushing.',
      });
      brushingItems.push({
        type: 'paragraph',
        content:
          'Try linking brushing to existing habits — brush right after breakfast and as part of your bedtime routine.',
      });
    }
    if (answers.brushDuration !== '0') {
      brushingItems.push({
        type: 'paragraph',
        content:
          'Two minutes is the recommended brushing time. Try using a timer, or an electric toothbrush with a built-in timer.',
      });
    }
    brushingItems.push({
      type: 'steps',
      title: 'Proper Brushing Technique',
      content: [
        'Hold your brush at a 45° angle to your gumline',
        "Use small, gentle circular motions — don't scrub",
        'Brush outer surfaces of all teeth first',
        'Then inner surfaces — tilt brush vertically for front teeth',
        'Brush chewing surfaces with back-and-forth strokes',
        'Brush your tongue gently from back to front',
        "Spit out the toothpaste — don't rinse with water!",
      ],
    });
    if (answers.brushType === '1') {
      brushingItems.push({
        type: 'tip',
        content:
          'Consider switching to an electric toothbrush. Research shows they remove more plaque and are easier to use correctly.',
      });
    }
    if (answers.brushType === '0') {
      brushingItems.push({
        type: 'tip',
        content:
          'With your electric toothbrush, let the brush do the work. Just guide it slowly along each tooth surface, spending about 2-3 seconds per tooth.',
      });
    }
    sections.push({
      id: 'brushing',
      title: 'Your Brushing Routine',
      icon: Sparkles,
      priority: 'high',
      show: true,
      items: brushingItems,
    });

    // 2. INTERDENTAL (always shown)
    const interdentalItems: AdviceItem[] = [];
    if (answers.interdentalFreq === '3' || answers.interdentalFreq === '4') {
      interdentalItems.push({
        type: 'warning',
        content:
          'Brushing alone only cleans about 60% of your tooth surfaces. The areas between your teeth are where most cavities and gum disease start.',
      });
      interdentalItems.push({
        type: 'paragraph',
        content:
          'Interdental brushes are the easiest way to start. Choose the right size — it should fit snugly between your teeth without forcing.',
      });
      interdentalItems.push({
        type: 'steps',
        content: [
          'Hold the interdental brush at the gum line between two teeth',
          "Gently push it through — don't force it",
          'Move it back and forth once or twice',
          'Use a fresh section of brush or a new brush for each gap',
          'Work your way around all teeth, top and bottom',
        ],
      });
    }
    if (answers.interdentalFreq === '0') {
      interdentalItems.push({
        type: 'paragraph',
        content:
          'Excellent! Daily interdental cleaning puts you ahead of most people. You\'re protecting the 40% of tooth surfaces that brushing misses.',
      });
    }
    if (answers.interdentalType?.includes('3')) {
      interdentalItems.push({
        type: 'tip',
        content:
          'Toothpicks can damage your gums. Try switching to interdental brushes or floss for safer, more effective cleaning.',
      });
    }
    interdentalItems.push({
      type: 'tip',
      content:
        'If your gums bleed when you first start interdental cleaning, don\'t stop. Bleeding usually reduces within 1-2 weeks of regular cleaning as your gums get healthier.',
    });
    sections.push({
      id: 'interdental',
      title: 'Cleaning Between Your Teeth',
      icon: Sparkles,
      priority: 'high',
      show: true,
      items: interdentalItems,
    });

    // 3. DIET (shown if sugarFreq > "0" OR acidDrinks > "0" OR snacking is "1")
    if (answers.sugarFreq > '0' || answers.acidDrinks > '0' || answers.snacking === '1') {
      const dietItems: AdviceItem[] = [];
      if (answers.sugarFreq === '2' || answers.sugarFreq === '3') {
        dietItems.push({
          type: 'warning',
          content:
            'Every time you eat sugar, your teeth are under acid attack for about 30-40 minutes. Multiple sugar exposures per day dramatically increase cavity risk.',
        });
      }
      if (answers.snacking === '1') {
        dietItems.push({
          type: 'paragraph',
          content:
            'Constant snacking and sipping keeps your mouth acidic all day. Try to limit eating and drinking (except water) to mealtimes.',
        });
      }
      if (answers.acidDrinks === '1' || answers.acidDrinks === '2') {
        dietItems.push({
          type: 'paragraph',
          content:
            'Acidic drinks (juice, fizzy drinks, energy drinks, wine) soften tooth enamel. Wait at least 30 minutes after acidic drinks before brushing. Use a straw to reduce contact with teeth.',
        });
      }
      dietItems.push({
        type: 'list',
        title: 'Tooth-Friendly Food Guide',
        content: [
          'Best choices: Water, cheese, nuts, raw vegetables, sugar-free gum',
          'Moderate: Whole fruits (eat at mealtimes), bread, pasta, milk',
          'Limit frequency: Sweets, chocolate, biscuits, cakes, ice cream',
          'Avoid frequent consumption: Fizzy drinks, energy drinks, fruit juice, dried fruit, sticky sweets',
        ],
      });
      dietItems.push({
        type: 'tip',
        content:
          'Sugar-free chewing gum after meals stimulates saliva, which helps neutralize acids and protect your teeth.',
      });
      sections.push({
        id: 'diet',
        title: 'Diet & Your Teeth',
        icon: Apple,
        priority: 'medium',
        show: true,
        items: dietItems,
      });
    }

    // 4. GUM HEALTH (shown if gumBleeding is NOT "0" OR gumSymptoms includes anything other than "4")
    const gumSymptomArray = answers.gumSymptoms
      ? (typeof answers.gumSymptoms === 'string' ? answers.gumSymptoms.split(',') : answers.gumSymptoms).filter((s: any) => s)
      : [];
    if (
      answers.gumBleeding !== '0' ||
      (gumSymptomArray.length > 0 && !gumSymptomArray.every((s) => s === '4'))
    ) {
      const gumItems: AdviceItem[] = [];
      if (answers.gumBleeding === '2') {
        gumItems.push({
          type: 'warning',
          content:
            'Frequent bleeding gums are a sign of gum inflammation (gingivitis). The good news: gingivitis is reversible with improved cleaning.',
        });
        gumItems.push({
          type: 'paragraph',
          content:
            'The solution is MORE brushing and interdental cleaning, not less. Bleeding should reduce within 2 weeks of thorough daily cleaning.',
        });
      }
      if (
        gumSymptomArray.includes('0') ||
        gumSymptomArray.includes('1') ||
        gumSymptomArray.includes('2')
      ) {
        gumItems.push({
          type: 'paragraph',
          content:
            'The symptoms you\'ve described may indicate gum disease. Early treatment is very effective, so please book a dental appointment to have your gums assessed.',
        });
      }
      if (gumSymptomArray.includes('3')) {
        gumItems.push({
          type: 'warning',
          content:
            'Loose teeth can be a sign of advanced gum disease. Please see your dentist as soon as possible — early intervention can save teeth.',
        });
      }
      gumItems.push({
        type: 'steps',
        title: 'Gum Health Recovery Plan',
        content: [
          'Brush gently but thoroughly along the gumline twice daily',
          'Clean between every tooth daily with interdental brushes or floss',
          'Consider an antibacterial mouthwash (use at a different time from brushing)',
          'Don\'t skip areas that bleed — they need the most attention',
          'Book a professional clean with your dental hygienist',
        ],
      });
      sections.push({
        id: 'gumHealth',
        title: 'Your Gum Health',
        icon: Heart,
        priority: 'high',
        show: true,
        items: gumItems,
      });
    }

    // 5. SENSITIVITY (shown if sensitivity is NOT "0")
    if (answers.sensitivity !== '0') {
      const sensitivityItems: AdviceItem[] = [];
      if (answers.sensitivity === '1') {
        sensitivityItems.push({
          type: 'paragraph',
          content:
            'Occasional sensitivity is common. Try using a sensitivity toothpaste (like Sensodyne or Colgate Sensitive) for at least 2 weeks — it takes time to build up protection.',
        });
        sensitivityItems.push({
          type: 'tip',
          content:
            'Rub a small amount of sensitivity toothpaste directly onto the sensitive area at bedtime. Don\'t rinse — let it work overnight.',
        });
      }
      if (answers.sensitivity === '2' || answers.sensitivity === '3') {
        sensitivityItems.push({
          type: 'warning',
          content:
            'Persistent sensitivity may indicate an underlying issue like tooth decay, a cracked tooth, or gum recession. Please book a dental check-up.',
        });
        sensitivityItems.push({
          type: 'paragraph',
          content:
            'In the meantime, use sensitivity toothpaste, avoid very hot or cold foods, and brush gently with a soft-bristled brush.',
        });
      }
      sensitivityItems.push({
        type: 'list',
        content: [
          'Common causes: Worn enamel, exposed roots, tooth decay, cracked teeth, recent dental work',
          'Avoid whitening toothpaste if you have sensitivity — it can make it worse',
          'Use a soft or medium toothbrush — hard bristles cause more sensitivity',
          'Acidic foods and drinks can worsen sensitivity',
        ],
      });
      sections.push({
        id: 'sensitivity',
        title: 'Managing Tooth Sensitivity',
        icon: Zap,
        priority: 'medium',
        show: true,
        items: sensitivityItems,
      });
    }

    // 6. DRY MOUTH (shown if dryMouth is NOT "0")
    if (answers.dryMouth !== '0') {
      const dryMouthItems: AdviceItem[] = [];
      if (answers.dryMouth === '2' || answers.dryMouth === '3') {
        dryMouthItems.push({
          type: 'warning',
          content:
            'Dry mouth significantly increases your risk of tooth decay. Saliva is your mouth\'s natural defense — it neutralizes acids and helps repair early damage.',
        });
      }
      if (answers.medications === '2') {
        dryMouthItems.push({
          type: 'paragraph',
          content:
            'Many common medications cause dry mouth as a side effect. Talk to your doctor or pharmacist — sometimes adjusting timing or dosage can help. Never stop medication without medical advice.',
        });
      }
      dryMouthItems.push({
        type: 'list',
        content: [
          'Sip water regularly throughout the day',
          'Chew sugar-free gum to stimulate saliva flow',
          'Try saliva substitutes or dry mouth sprays (available from pharmacies)',
          'Avoid caffeine, alcohol, and tobacco — they all worsen dry mouth',
          'Use a humidifier at night if you wake with a dry mouth',
          'Consider high-fluoride toothpaste (ask your dentist about prescription strength)',
        ],
      });
      dryMouthItems.push({
        type: 'tip',
        content:
          'Use a fluoride mouthwash at a DIFFERENT time from brushing — for example after lunch — to give your teeth extra protection.',
      });
      sections.push({
        id: 'dryMouth',
        title: 'Dry Mouth Care',
        icon: Droplets,
        priority: 'medium',
        show: true,
        items: dryMouthItems,
      });
    }

    // 7. TOBACCO (shown if tobacco is NOT "0")
    if (answers.tobacco !== '0') {
      const tobaccoItems: AdviceItem[] = [];
      if (answers.tobacco === '1') {
        tobaccoItems.push({
          type: 'paragraph',
          content:
            'Congratulations on quitting! Your mouth is already healing. Gum health starts improving within weeks, and your oral cancer risk decreases over time.',
        });
      }
      if (answers.tobacco === '2' || answers.tobacco === '3') {
        tobaccoItems.push({
          type: 'paragraph',
          content:
            'We\'re not here to lecture — just to share what tobacco does to your mouth so you can make informed choices.',
        });
        tobaccoItems.push({
          type: 'list',
          content: [
            'Smokers are 6 times more likely to develop gum disease',
            'Tobacco use is the leading risk factor for oral cancer',
            'Smoking delays healing after dental procedures',
            'It causes staining, bad breath, and reduced taste',
            'Vaping and e-cigarettes also affect oral health — the research is still emerging',
          ],
        });
        tobaccoItems.push({
          type: 'tip',
          content:
            'Talk to your dental team or GP about stop-smoking support. NHS stop-smoking services can double your chances of quitting successfully.',
        });
      }
      sections.push({
        id: 'tobacco',
        title: 'Tobacco & Your Mouth',
        icon: Cigarette,
        priority: answers.tobacco === '1' ? 'low' : 'high',
        show: true,
        items: tobaccoItems,
      });
    }

    // 8. APPLIANCE CARE (shown if appliances does NOT include "6" which is "None")
    const appliancesArray = answers.appliances
      ? (typeof answers.appliances === 'string' ? answers.appliances.split(',') : answers.appliances).filter((a: any) => a)
      : [];
    if (appliancesArray.length > 0 && !appliancesArray.every((a) => a === '6')) {
      const applianceItems: AdviceItem[] = [];
      if (appliancesArray.includes('0')) {
        applianceItems.push({
          type: 'paragraph',
          title: 'Fixed Braces Care',
          content: 'Fixed Braces Care',
        });
        applianceItems.push({
          type: 'list',
          content: [
            'Use interdental brushes (TePe or similar) to clean around brackets and wires',
            'An orthodontic toothbrush with a V-cut shape makes brushing easier',
            'Avoid hard and sticky foods that can damage brackets',
            'Rinse with fluoride mouthwash daily',
            'Use orthodontic wax on any brackets causing irritation',
          ],
        });
      }
      if (appliancesArray.includes('1')) {
        applianceItems.push({
          type: 'paragraph',
          title: 'Clear Aligner Care',
          content: 'Clear Aligner Care',
        });
        applianceItems.push({
          type: 'list',
          content: [
            'Remove aligners to eat and drink (except water)',
            'Brush your teeth before reinserting aligners',
            'Clean aligners with lukewarm water and a soft brush — no hot water!',
            'Don\'t drink anything colored or sugary with aligners in',
          ],
        });
      }
      if (appliancesArray.includes('3')) {
        applianceItems.push({
          type: 'paragraph',
          title: 'Denture Care',
          content: 'Denture Care',
        });
        applianceItems.push({
          type: 'list',
          content: [
            'Remove dentures at night to let your gums rest',
            'Brush dentures with denture cleaner (not regular toothpaste)',
            'Brush your remaining teeth and gums even without dentures',
            'Soak dentures overnight in denture solution',
          ],
        });
      }
      if (appliancesArray.includes('4')) {
        applianceItems.push({
          type: 'paragraph',
          title: 'Implant Care',
          content: 'Implant Care',
        });
        applianceItems.push({
          type: 'list',
          content: [
            'Clean around implants with interdental brushes daily',
            'Use a soft toothbrush to avoid scratching the implant surface',
            'Attend regular maintenance appointments — implants need professional care too',
          ],
        });
      }
      sections.push({
        id: 'appliances',
        title: 'Caring for Your Dental Appliances',
        icon: Wrench,
        priority: 'medium',
        show: true,
        items: applianceItems,
      });
    }

    // 9. DENTAL ANXIETY (shown if dentalAnxiety is "2" or "3")
    if (answers.dentalAnxiety === '2' || answers.dentalAnxiety === '3') {
      const anxietyItems: AdviceItem[] = [];
      anxietyItems.push({
        type: 'paragraph',
        content:
          'Dental anxiety is very common — you\'re definitely not alone. Up to 1 in 4 adults feel anxious about dental visits.',
      });
      if (answers.dentalAnxiety === '3') {
        anxietyItems.push({
          type: 'warning',
          content:
            'Avoiding dental care can allow small problems to become bigger, more painful, and more expensive to treat. There are many ways to make visits easier.',
        });
      }
      anxietyItems.push({
        type: 'list',
        content: [
          'Tell your dentist about your anxiety — they can adapt their approach',
          'Agree on a "stop" signal (like raising your hand) so you\'re always in control',
          'Start with a simple check-up appointment — no treatment, just a look',
          'Bring headphones and listen to music or a podcast during treatment',
          'Ask about sedation options if your anxiety is severe',
          'Consider cognitive behavioral therapy (CBT) for dental phobia — it\'s highly effective',
        ],
      });
      anxietyItems.push({
        type: 'tip',
        content:
          'Many clinics now offer "nervous patient" appointments with extra time, a calming environment, and a gentle approach. Don\'t be afraid to ask.',
      });
      sections.push({
        id: 'anxiety',
        title: 'Feeling Nervous About the Dentist?',
        icon: Heart,
        priority: answers.dentalAnxiety === '3' ? 'high' : 'medium',
        show: true,
        items: anxietyItems,
      });
    }

    // 10. VISIT REMINDER (shown if lastVisit is NOT "0")
    if (answers.lastVisit !== '0') {
      const visitItems: AdviceItem[] = [];
      if (answers.lastVisit === '2' || answers.lastVisit === '3' || answers.lastVisit === '4') {
        visitItems.push({
          type: 'warning',
          content:
            'It\'s been a while since your last check-up. Regular visits catch problems early when they\'re simpler and cheaper to treat.',
        });
      }
      visitItems.push({
        type: 'paragraph',
        content:
          'Most adults benefit from a check-up every 6-12 months. Your dentist can recommend the right interval for you based on your risk factors.',
      });
      visitItems.push({
        type: 'tip',
        content:
          'Book your next appointment now while you\'re thinking about it. Many clinics offer online booking.',
      });
      sections.push({
        id: 'visitReminder',
        title: 'Your Next Dental Visit',
        icon: Calendar,
        priority: 'medium',
        show: true,
        items: visitItems,
      });
    }

    // 11. EMERGENCY RED FLAGS (always shown)
    sections.push({
      id: 'emergency',
      title: 'When to Seek Urgent Care',
      icon: AlertTriangle,
      priority: 'high',
      show: true,
      items: [
        {
          type: 'warning',
          content: 'See a dentist urgently if you notice any of these:',
        },
        {
          type: 'list',
          content: [
            'Swelling in your face, mouth, or neck',
            'Persistent bleeding that won\'t stop',
            'A knocked-out permanent tooth — put it in milk and see a dentist within 30 minutes',
            'Severe pain not controlled by over-the-counter painkillers',
            'White or red patches in your mouth that persist for more than 2 weeks',
            'Difficulty opening your mouth or swallowing',
          ],
        },
      ],
    });

    // 12. FLUORIDE GUIDE (always shown)
    sections.push({
      id: 'fluoride',
      title: 'Fluoride — Your Best Defense',
      icon: Shield,
      priority: 'medium',
      show: true,
      items: [
        {
          type: 'paragraph',
          content:
            'Fluoride strengthens tooth enamel and helps repair early decay. Using the right amount is one of the easiest ways to protect your teeth.',
        },
        {
          type: 'list',
          content: [
            'Children under 3: Use a smear of 1000ppm fluoride toothpaste',
            'Children 3-6: Use a pea-sized amount of 1000-1450ppm toothpaste',
            'Adults: Use 1450ppm toothpaste (most standard toothpastes)',
            'Higher risk (frequent decay, dry mouth, braces): Ask about 2800ppm or 5000ppm prescription toothpaste',
            'Spit, don\'t rinse after brushing — rinsing washes away the fluoride',
            'Use fluoride mouthwash at a separate time from brushing (e.g., after lunch)',
          ],
        },
      ],
    });

    return sections.filter((s) => s.show);
  };

  const adviceSections = useMemo(() => generateAdviceSections(), [answers]);
  const { strengths, focusAreas } = useMemo(() => generateStrengthsAndFocusAreas(), [answers]);

  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  const handlePrint = () => {
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
    }, 100);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(advicePageUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const expandAllForPrint = () => {
    const allSectionIds = new Set(adviceSections.map((s) => s.id));
    setExpandedSections(allSectionIds);
  };

  useEffect(() => {
    if (isPrinting) {
      expandAllForPrint();
    }
  }, [isPrinting]);

  const advicePageUrl = (() => {
    const base = window.location.origin !== 'null' ? `${window.location.origin}${window.location.pathname}` : window.location.href.split('#')[0];
    return `${base}#data=${encodedData}`;
  })();
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(advicePageUrl)}`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50">
      {/* Sticky Header */}
      <div className="sticky top-0 z-40 no-print bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-2xl font-bold text-slate-900">Your Personal Oral Health Guide</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyLink}
              className="gap-2 hidden sm:flex"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Link2 className="w-4 h-4" />
                  <span>Copy Link</span>
                </>
              )}
            </Button>
            <WhatsAppShareButton
              encodedData={encodedData}
              className="hidden sm:flex text-sm h-8 px-3"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={handlePrint}
              className="gap-2"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">Print</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Clinician Note */}
        {isClinicianGenerated && clinicianNote && (
          <Card className="bg-blue-50 border-blue-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-blue-900 flex items-center gap-2">
                <Star className="w-5 h-5 text-blue-600" />
                Clinician's Note
              </CardTitle>
            </CardHeader>
            <CardContent className="text-blue-800 text-sm leading-relaxed">
              {clinicianNote}
            </CardContent>
          </Card>
        )}

        {/* Score Summary Card */}
        <Card className="overflow-hidden border-0 shadow-lg bg-white">
          <CardContent className="p-8">
            <div className="grid md:grid-cols-3 gap-8 items-center">
              {/* Score Circle */}
              <div className="flex flex-col items-center justify-center md:col-span-1">
                <div className="relative w-40 h-40 flex items-center justify-center">
                  <svg className="absolute inset-0 w-full h-full" viewBox="0 0 200 200">
                    <circle
                      cx="100"
                      cy="100"
                      r="90"
                      fill="none"
                      stroke="#e2e8f0"
                      strokeWidth="8"
                    />
                    <circle
                      cx="100"
                      cy="100"
                      r="90"
                      fill="none"
                      stroke={
                        scoreColor === 'emerald-500'
                          ? '#10b981'
                          : scoreColor === 'teal-500'
                            ? '#14b8a6'
                            : scoreColor === 'amber-500'
                              ? '#f59e0b'
                              : '#f43f5e'
                      }
                      strokeWidth="8"
                      strokeDasharray={`${(score / 100) * (2 * Math.PI * 90)} ${2 * Math.PI * 90}`}
                      strokeLinecap="round"
                      style={{
                        transform: 'rotate(-90deg)',
                        transformOrigin: '50% 50%',
                      }}
                    />
                  </svg>
                  <div className="text-center">
                    <div className={`text-5xl font-bold text-${scoreColor}`}>{score}</div>
                    <div className="text-sm text-slate-600">out of 100</div>
                  </div>
                </div>
              </div>

              {/* Score Label and Details */}
              <div className="md:col-span-2 space-y-6">
                <div>
                  <h2 className={`text-3xl font-bold text-${scoreColor} mb-2`}>{scoreLabel}</h2>
                  <p className="text-slate-600 leading-relaxed">
                    Based on your answers, this is how we assess your current oral health. The
                    advice below is personalized to help you improve your routine.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-6">
                  {/* Strengths */}
                  <div className="space-y-3">
                    <h3 className="font-semibold text-slate-900 text-sm uppercase tracking-wide">
                      What You're Doing Well
                    </h3>
                    <div className="space-y-2">
                      {strengths.map((strength, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <Check className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                          <span className="text-slate-700 text-sm">{strength}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Focus Areas */}
                  <div className="space-y-3">
                    <h3 className="font-semibold text-slate-900 text-sm uppercase tracking-wide">
                      Areas to Focus On
                    </h3>
                    <div className="space-y-2">
                      {focusAreas.map((area, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                          <span className="text-slate-700 text-sm">{area}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Advice Sections */}
        <div className="space-y-4">
          {adviceSections.map((section) => {
            const isExpanded = isPrinting || expandedSections.has(section.id);
            const IconComponent = section.icon;
            const priorityColors = {
              high: { badge: 'bg-red-100 text-red-800', border: 'border-red-200' },
              medium: { badge: 'bg-amber-100 text-amber-800', border: 'border-amber-200' },
              low: { badge: 'bg-green-100 text-green-800', border: 'border-green-200' },
            };
            const colors = priorityColors[section.priority];

            return (
              <Card
                key={section.id}
                className={`cursor-pointer transition-all hover:shadow-md border-l-4 ${colors.border}`}
                onClick={() => !isPrinting && toggleSection(section.id)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      <IconComponent className="w-6 h-6 text-slate-700 flex-shrink-0" />
                      <h3 className="text-lg font-semibold text-slate-900">{section.title}</h3>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <Badge className={`${colors.badge} border-0`}>
                        {section.priority === 'high'
                          ? 'Important'
                          : section.priority === 'medium'
                            ? 'Recommended'
                            : 'Good to Know'}
                      </Badge>
                      {!isPrinting && (
                        <div className="text-slate-500">
                          {isExpanded ? (
                            <ChevronUp className="w-5 h-5" />
                          ) : (
                            <ChevronDown className="w-5 h-5" />
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </CardHeader>

                {(isExpanded || isPrinting) && (
                  <CardContent className="pt-0 space-y-4">
                    {section.items.map((item, itemIdx) => {
                      if (item.type === 'paragraph') {
                        return (
                          <p key={itemIdx} className="text-slate-700 leading-relaxed text-sm">
                            {item.content}
                          </p>
                        );
                      }

                      if (item.type === 'tip') {
                        return (
                          <div
                            key={itemIdx}
                            className="bg-teal-50 border border-teal-200 rounded-lg p-4 flex gap-3"
                          >
                            <Lightbulb className="w-5 h-5 text-teal-600 flex-shrink-0 mt-0.5" />
                            <p className="text-teal-900 text-sm leading-relaxed">{item.content}</p>
                          </div>
                        );
                      }

                      if (item.type === 'warning') {
                        return (
                          <div
                            key={itemIdx}
                            className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex gap-3"
                          >
                            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                            <p className="text-amber-900 text-sm leading-relaxed">{item.content}</p>
                          </div>
                        );
                      }

                      if (item.type === 'steps') {
                        return (
                          <div key={itemIdx} className="space-y-3">
                            {item.title && (
                              <h4 className="font-semibold text-slate-900 text-sm">{item.title}</h4>
                            )}
                            <ol className="space-y-2">
                              {(item.content as string[]).map((step, stepIdx) => (
                                <li key={stepIdx} className="flex gap-3 text-sm">
                                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 text-slate-700 font-semibold flex-shrink-0 text-xs">
                                    {stepIdx + 1}
                                  </span>
                                  <span className="text-slate-700 leading-relaxed pt-0.5">
                                    {step}
                                  </span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        );
                      }

                      if (item.type === 'list') {
                        return (
                          <div key={itemIdx} className="space-y-3">
                            {item.title && (
                              <h4 className="font-semibold text-slate-900 text-sm">{item.title}</h4>
                            )}
                            <ul className="space-y-2">
                              {(item.content as string[]).map((listItem, listIdx) => (
                                <li key={listIdx} className="flex gap-3 text-sm">
                                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 flex-shrink-0 mt-2" />
                                  <span className="text-slate-700 leading-relaxed">{listItem}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      }

                      return null;
                    })}
                  </CardContent>
                )}
              </Card>
            );
          })}
        </div>

        {/* WhatsApp Share Prompt */}
        <Card className="overflow-hidden border-0 shadow-lg bg-gradient-to-br from-[#f0fdf4] to-[#dcfce7]">
          <CardContent className="p-8">
            <div className="flex flex-col items-center gap-5 text-center">
              <div className="w-14 h-14 rounded-full bg-[#25D366]/10 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="#25D366">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">
                  Know someone who'd find this useful?
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed max-w-sm mx-auto">
                  Share a free oral health check with a friend, partner, or family member.
                  It's anonymous, takes 3 minutes, and gives them their own personalised guide.
                </p>
              </div>
              <WhatsAppShareButton
                encodedData={encodedData}
                className="px-8 py-3 text-base w-full max-w-xs justify-center"
              />
              <p className="text-xs text-slate-400">
                No sign-up · No personal data · Works on any phone
              </p>
            </div>
          </CardContent>
        </Card>

        {/* QR Code and Share Section */}
        <Card className="overflow-hidden border-0 shadow-lg bg-gradient-to-br from-slate-50 to-blue-50">
          <CardHeader>
            <CardTitle>Save Your Personal Advice</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="flex flex-col items-center justify-center gap-3">
                <img
                  src={qrCodeUrl}
                  alt="QR Code for sharing advice"
                  className="w-48 h-48 border-2 border-slate-200 rounded-lg p-2 bg-white"
                />
                <p className="text-sm text-slate-600 text-center">
                  Scan this code anytime to access your personal advice
                </p>
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-slate-900 mb-2">Share Your Results</h3>
                  <p className="text-slate-600 text-sm leading-relaxed mb-4">
                    Use the QR code to quickly access your personalized oral health advice on any
                    device, or copy the link to share with your dentist.
                  </p>
                </div>
                <div className="flex flex-col gap-3">
                  <WhatsAppShareButton
                    encodedData={encodedData}
                    className="w-full justify-center"
                  />
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1 gap-2"
                      onClick={handleCopyLink}
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy Link
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      className="gap-2"
                      onClick={handlePrint}
                    >
                      <Printer className="w-4 h-4" />
                      Print
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer Message */}
        <div className="text-center py-8 text-slate-600 text-sm">
          <p>
            <span className="font-semibold">Come back and retake this check in 3 months</span> to
            track your progress and see how your oral health is improving.
          </p>
        </div>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          .no-print {
            display: none !important;
          }
          body {
            background: white;
          }
          .max-w-4xl {
            max-width: 100%;
          }
          .page-break {
            page-break-after: always;
          }
        }
      `}</style>
    </div>
  );
}

