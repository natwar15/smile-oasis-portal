import React, { useState } from 'react';
import {
  ArrowLeft,
  Sparkles,
  Heart,
  Apple,
  Zap,
  Droplets,
  Cigarette,
  Wrench,
  Calendar,
  Copy,
  QrCode,
  Printer,
  RotateCcw,
  Check,
  Lock,
  User,
} from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { Textarea } from '../ui/textarea';
import { encodeAnswers } from '../../data/questions';

interface ClinicianModeProps {
  onGenerateAdvice: (encodedData: string, note: string) => void;
  onBack: () => void;
}

interface CareFactor {
  id: string;
  label: string;
  type: 'positive' | 'concern';
}

interface CareCategory {
  id: string;
  title: string;
  icon: React.ReactNode;
  factors: CareFactor[];
}

const AGE_GROUPS = [
  { id: '0', label: 'Under 6' },
  { id: '1', label: '6-12' },
  { id: '2', label: '13-17' },
  { id: '3', label: '18-30' },
  { id: '4', label: '31-50' },
  { id: '5', label: '51-65' },
  { id: '6', label: '65+' },
];

const CARE_CATEGORIES: CareCategory[] = [
  {
    id: 'brushing',
    title: 'Brushing',
    icon: <Sparkles className="w-5 h-5" />,
    factors: [
      {
        id: 'brushMore',
        label: 'Needs to brush more frequently',
        type: 'concern',
      },
      {
        id: 'brushTechnique',
        label: 'Needs to improve brushing technique',
        type: 'concern',
      },
      {
        id: 'switchElectric',
        label: 'Should switch to electric toothbrush',
        type: 'concern',
      },
      {
        id: 'brushGood',
        label: 'Brushing well — reinforce positive habits',
        type: 'positive',
      },
    ],
  },
  {
    id: 'interdental',
    title: 'Interdental',
    icon: <Sparkles className="w-5 h-5" />,
    factors: [
      {
        id: 'startInterdental',
        label: 'Needs to start interdental cleaning',
        type: 'concern',
      },
      {
        id: 'interdentalSize',
        label: 'Needs different interdental brush size',
        type: 'concern',
      },
      {
        id: 'tryWaterFlosser',
        label: 'Should try water flosser',
        type: 'concern',
      },
      {
        id: 'interdentalGood',
        label: 'Good interdental routine — keep it up',
        type: 'positive',
      },
    ],
  },
  {
    id: 'gumHealth',
    title: 'Gum Health',
    icon: <Heart className="w-5 h-5" />,
    factors: [
      { id: 'gingivitis', label: 'Gingivitis — bleeding gums', type: 'concern' },
      {
        id: 'earlyPerio',
        label: 'Early periodontitis signs',
        type: 'concern',
      },
      { id: 'gumRecession', label: 'Gum recession', type: 'concern' },
      {
        id: 'gumsHealthy',
        label: 'Healthy gums — maintain routine',
        type: 'positive',
      },
    ],
  },
  {
    id: 'diet',
    title: 'Diet',
    icon: <Apple className="w-5 h-5" />,
    factors: [
      {
        id: 'reduceSugar',
        label: 'High sugar frequency — reduce snacking',
        type: 'concern',
      },
      {
        id: 'reduceAcid',
        label: 'Acidic drinks — reduce or use straw',
        type: 'concern',
      },
      {
        id: 'dietGood',
        label: 'Good diet habits — reinforce',
        type: 'positive',
      },
    ],
  },
  {
    id: 'sensitivity',
    title: 'Sensitivity',
    icon: <Zap className="w-5 h-5" />,
    factors: [
      {
        id: 'sensitivityPaste',
        label: 'Sensitivity — recommend sensitivity toothpaste',
        type: 'concern',
      },
      {
        id: 'sensitivityInvestigate',
        label: 'Sensitivity — needs clinical investigation',
        type: 'concern',
      },
    ],
  },
  {
    id: 'dryMouth',
    title: 'Dry Mouth',
    icon: <Droplets className="w-5 h-5" />,
    factors: [
      {
        id: 'dryMouthTips',
        label: 'Dry mouth — hydration and saliva tips',
        type: 'concern',
      },
      {
        id: 'dryMouthMeds',
        label: 'Medication-related dry mouth',
        type: 'concern',
      },
    ],
  },
  {
    id: 'tobacco',
    title: 'Tobacco',
    icon: <Cigarette className="w-5 h-5" />,
    factors: [
      {
        id: 'smokerCessation',
        label: 'Smoker — provide cessation info',
        type: 'concern',
      },
      { id: 'vaperInfo', label: 'Vaper — provide oral health info', type: 'concern' },
      {
        id: 'snusCheck',
        label: 'Snus user — check for lesions',
        type: 'concern',
      },
    ],
  },
  {
    id: 'appliances',
    title: 'Appliances',
    icon: <Wrench className="w-5 h-5" />,
    factors: [
      {
        id: 'bracesCare',
        label: 'Braces care guidance needed',
        type: 'concern',
      },
      {
        id: 'alignerCare',
        label: 'Aligner care guidance needed',
        type: 'concern',
      },
      {
        id: 'dentureCare',
        label: 'Denture care guidance needed',
        type: 'concern',
      },
      {
        id: 'implantCare',
        label: 'Implant maintenance guidance',
        type: 'concern',
      },
      {
        id: 'nightguardCare',
        label: 'Nightguard care',
        type: 'concern',
      },
    ],
  },
  {
    id: 'special',
    title: 'Special Needs',
    icon: <User className="w-5 h-5" />,
    factors: [
      {
        id: 'dentalAnxiety',
        label: 'Dental anxiety — reassurance needed',
        type: 'concern',
      },
      {
        id: 'childGuidance',
        label: 'Child — age-appropriate guidance',
        type: 'concern',
      },
      {
        id: 'pregnancyOral',
        label: 'Pregnancy — oral health during pregnancy',
        type: 'concern',
      },
      {
        id: 'elderlyFocus',
        label: 'Elderly — dry mouth & root care focus',
        type: 'concern',
      },
    ],
  },
  {
    id: 'recall',
    title: 'Recall',
    icon: <Calendar className="w-5 h-5" />,
    factors: [
      { id: 'overdueCheckup', label: 'Overdue for check-up', type: 'concern' },
      {
        id: 'recallOnTrack',
        label: 'Regular recall on track',
        type: 'positive',
      },
    ],
  },
];

// Mapping of care factors to answers object structure
const FACTOR_TO_ANSWERS_MAP: Record<string, Partial<Record<string, string | string[]>>> = {
  brushMore: { brushFreq: '2' },
  brushGood: { brushFreq: '0' },
  startInterdental: { interdentalFreq: '3' },
  interdentalGood: { interdentalFreq: '0' },
  gingivitis: { gumBleeding: '2' },
  gumsHealthy: { gumBleeding: '0' },
  reduceSugar: { sugarFreq: '2' },
  reduceAcid: { acidDrinks: '2' },
  dietGood: { sugarFreq: '0' },
  sensitivityPaste: { sensitivity: '1' },
  sensitivityInvestigate: { sensitivity: '3' },
  dryMouthTips: { dryMouth: '2' },
  dryMouthMeds: { medications: '2' },
  smokerCessation: { tobacco: '3' },
  vaperInfo: { tobacco: '2' },
  dentalAnxiety: { dentalAnxiety: '2' },
  childGuidance: { forWhom: '1' },
  overdueCheckup: { lastVisit: '3' },
  recallOnTrack: { lastVisit: '0' },
  bracesCare: { appliances: ['0'] },
  alignerCare: { appliances: ['1'] },
  dentureCare: { appliances: ['3'] },
  implantCare: { appliances: ['4'] },
};

export const ClinicianMode: React.FC<ClinicianModeProps> = ({
  onGenerateAdvice,
  onBack,
}) => {
  const [pinEntered, setPinEntered] = useState(false);
  const [pin, setPin] = useState('');
  const [selectedFactors, setSelectedFactors] = useState<Set<string>>(
    new Set()
  );
  const [ageGroup, setAgeGroup] = useState('3');
  const [customNote, setCustomNote] = useState('');
  const [patientsToday, setPatientsToday] = useState(1);
  const [copied, setCopied] = useState(false);
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);

  const handlePinSubmit = () => {
    if (pin === '2328') {
      setPinEntered(true);
      setPin('');
    } else {
      setPin('');
      alert('Invalid PIN. Please contact your clinic administrator.');
    }
  };

  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 4);
    setPin(value);
  };

  const handleFactorToggle = (factorId: string) => {
    const newSet = new Set(selectedFactors);
    if (newSet.has(factorId)) {
      newSet.delete(factorId);
    } else {
      newSet.add(factorId);
    }
    setSelectedFactors(newSet);
  };

  const handleGenerateQrCode = () => {
    // Build answers object from selected factors
    const answers: Record<string, any> = {
      age: ageGroup,
    };

    selectedFactors.forEach((factorId) => {
      const mapping = FACTOR_TO_ANSWERS_MAP[factorId];
      if (mapping) {
        Object.assign(answers, mapping);
      } else {
        // For unmapped factors, include as flag
        answers[factorId] = '1';
      }
    });

    // Encode answers
    const encoded = encodeAnswers(answers);

    // Build URL with hash-based data encoding
    const base = window.location.origin !== 'null' ? `${window.location.origin}${window.location.pathname}` : window.location.href.split('#')[0];
    const url = `${base}#data=${encoded}`;
    setGeneratedUrl(url);

    // Call callback
    onGenerateAdvice(encoded, customNote);
  };

  const handleCopyLink = async () => {
    if (generatedUrl) {
      try {
        await navigator.clipboard.writeText(generatedUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy:', err);
      }
    }
  };

  const handlePrintQrCard = () => {
    window.print();
  };

  const handleNewPatient = () => {
    setSelectedFactors(new Set());
    setAgeGroup('3');
    setCustomNote('');
    setPatientsToday(patientsToday + 1);
    setGeneratedUrl(null);
  };

  const handleBack = () => {
    if (generatedUrl) {
      setGeneratedUrl(null);
      setSelectedFactors(new Set());
      setAgeGroup('3');
      setCustomNote('');
    } else if (pinEntered) {
      setPinEntered(false);
      setPin('');
    } else {
      onBack();
    }
  };

  // PIN Entry Screen
  if (!pinEntered) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-sm shadow-xl">
          <CardHeader className="text-center pb-6">
            <div className="flex justify-center mb-4">
              <div className="bg-primary/10 p-3 rounded-full">
                <Lock className="w-8 h-8 text-primary" />
              </div>
            </div>
            <CardTitle className="text-2xl">Clinician Access</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Enter PIN
              </label>
              <Input
                type="password"
                value={pin}
                onChange={handlePinChange}
                placeholder="••••"
                maxLength={4}
                className="text-center text-3xl tracking-widest font-bold"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handlePinSubmit();
                  }
                }}
              />
            </div>
            <Button
              onClick={handlePinSubmit}
              className="w-full"
              disabled={pin.length !== 4}
            >
              Enter
            </Button>
            <p className="text-xs text-gray-500 text-center">
              Contact your clinic administrator for the access PIN.
            </p>
            <Button
              variant="ghost"
              onClick={onBack}
              className="w-full"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Generated QR Code Screen
  if (generatedUrl) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <Button
              variant="ghost"
              onClick={handleBack}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <h1 className="text-2xl font-bold text-gray-900">
              Patient Prescription Generated
            </h1>
          </div>

          <Card className="bg-white shadow-xl">
            <CardContent className="p-8">
              <div className="flex flex-col items-center gap-8">
                {/* QR Code */}
                <div className="bg-gray-50 p-6 rounded-lg border-2 border-gray-200">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(
                      generatedUrl
                    )}`}
                    alt="QR Code"
                    className="w-64 h-64"
                  />
                </div>

                {/* Custom Note Display */}
                {customNote && (
                  <div className="w-full bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">
                      Personal Message:
                    </p>
                    <p className="text-gray-700">{customNote}</p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-col gap-3 w-full">
                  <Button
                    onClick={handleCopyLink}
                    variant="outline"
                    className="w-full gap-2"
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
                    onClick={handlePrintQrCard}
                    variant="outline"
                    className="w-full gap-2"
                  >
                    <Printer className="w-4 h-4" />
                    Print QR Card
                  </Button>
                  <Button
                    onClick={handleNewPatient}
                    className="w-full gap-2 bg-primary hover:bg-primary/90"
                  >
                    <RotateCcw className="w-4 h-4" />
                    New Patient
                  </Button>
                </div>

                {/* URL Display */}
                <div className="w-full mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-xs font-medium text-gray-700 mb-2">
                    Prescription URL:
                  </p>
                  <p className="text-xs text-gray-600 break-all font-mono">
                    {generatedUrl}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Print-only stylesheet */}
        <style>{`
          @media print {
            body {
              background: white;
            }
            * {
              background: transparent !important;
              color: black !important;
            }
            .no-print {
              display: none !important;
            }
          }
        `}</style>
      </div>
    );
  }

  // Main Clinician Interface
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={handleBack}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <Badge className="bg-primary/10 text-primary border border-primary/20 text-sm">
              Clinician Mode
            </Badge>
            <Badge variant="outline" className="text-sm">
              Patients today: {patientsToday}
            </Badge>
          </div>
        </div>

        {/* Title Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Patient Self-Care Prescription
          </h1>
          <p className="text-lg text-gray-600">
            Select care factors to generate a personalized advice link
          </p>
        </div>

        {/* Age Group Selector */}
        <Card className="mb-8 bg-white shadow-sm border-0">
          <CardContent className="pt-6">
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-700">
                Patient Age Group
              </label>
              <div className="flex flex-wrap gap-2">
                {AGE_GROUPS.map((group) => (
                  <Button
                    key={group.id}
                    variant={ageGroup === group.id ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setAgeGroup(group.id)}
                    className="rounded-full"
                  >
                    {group.label}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Care Factors Grid */}
        <div className="grid gap-6 mb-8 md:grid-cols-2 lg:grid-cols-3">
          {CARE_CATEGORIES.map((category) => (
            <Card
              key={category.id}
              className="bg-white shadow-sm border-0 hover:shadow-md transition-shadow"
            >
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="text-primary">{category.icon}</div>
                  <CardTitle className="text-lg">{category.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {category.factors.map((factor) => {
                    const isSelected = selectedFactors.has(factor.id);
                    const bgColor =
                      factor.type === 'positive'
                        ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200'
                        : 'bg-amber-50 hover:bg-amber-100 border-amber-200';
                    const selectedColor =
                      factor.type === 'positive'
                        ? 'bg-emerald-500 text-white border-emerald-600'
                        : 'bg-amber-500 text-white border-amber-600';

                    return (
                      <button
                        key={factor.id}
                        onClick={() => handleFactorToggle(factor.id)}
                        className={`w-full text-left px-3 py-2 rounded-md border-2 transition-all text-sm font-medium flex items-center justify-between ${
                          isSelected ? selectedColor : bgColor
                        }`}
                      >
                        <span>{factor.label}</span>
                        {isSelected && <Check className="w-4 h-4 flex-shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Custom Note Section */}
        <Card className="mb-8 bg-white shadow-sm border-0">
          <CardHeader>
            <CardTitle>Personal Message (Optional)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value.slice(0, 200))}
              placeholder="Add a personal message for your patient (optional)"
              className="min-h-24 resize-none"
            />
            <div className="text-xs text-gray-500 text-right">
              {customNote.length}/200 characters
            </div>
          </CardContent>
        </Card>

        {/* Generate Section */}
        <Card className="bg-gradient-to-br from-primary/5 to-primary/10 shadow-sm border-0">
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold text-gray-900">
                  {selectedFactors.size} factor{selectedFactors.size !== 1 ? 's' : ''} selected
                </span>
                <Badge className="bg-primary/20 text-primary border-0">
                  <QrCode className="w-3 h-3 mr-1" />
                  Ready to generate
                </Badge>
              </div>
              <Button
                onClick={handleGenerateQrCode}
                disabled={selectedFactors.size === 0}
                size="lg"
                className="w-full gap-2"
              >
                <QrCode className="w-5 h-5" />
                Generate QR Code
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ClinicianMode;
