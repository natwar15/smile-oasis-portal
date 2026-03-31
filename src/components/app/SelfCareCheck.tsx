import React, { useState, useCallback, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  SkipForward,
  AlertTriangle,
  Check,
  Home,
  Sparkles,
  FlameKindling,
  Apple,
  Heart,
  Zap,
  Droplets,
  Cigarette,
  Wrench,
  Calendar,
} from 'lucide-react';

import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { Card, CardContent } from '../ui/card';
import { useLanguage } from '../../contexts/LanguageContext';
import { questions, encodeAnswers } from '../../data/questions';
import GooglyFace from './GooglyFace';

interface SelfCareCheckProps {
  onComplete: (encodedData: string) => void;
  onBack: () => void;
}

// Section icons mapping
const sectionIcons: Record<string, React.ReactNode> = {
  about: <Home className="w-4 h-4" />,
  brushing: <Sparkles className="w-4 h-4" />,
  interdental: <FlameKindling className="w-4 h-4" />,
  diet: <Apple className="w-4 h-4" />,
  gums: <Heart className="w-4 h-4" />,
  sensitivity: <Zap className="w-4 h-4" />,
  dryMouth: <Droplets className="w-4 h-4" />,
  tobacco: <Cigarette className="w-4 h-4" />,
  orthodontics: <Wrench className="w-4 h-4" />,
  visits: <Calendar className="w-4 h-4" />,
};

// List of critical questions where skip should not be shown
const criticalQuestions = new Set(['brushFreq', 'interdentalFreq', 'gumBleeding', 'tobacco']);

export const SelfCareCheck: React.FC<SelfCareCheckProps> = ({ onComplete, onBack }) => {
  const { t, tRaw } = useLanguage();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [showUrgent, setShowUrgent] = useState(false);

  // Record start time for session duration tracking
  useState(() => {
    sessionStorage.setItem('checkStartTime', Date.now().toString());
  });

  // Get visible questions (handle showIf conditions)
  const visibleQuestions = useCallback(() => {
    return questions.filter((q) => {
      if (q.showIf) {
        return q.showIf(answers);
      }
      return true;
    });
  }, [answers]);

  // Get current question based on visible questions
  const currentQuestion = visibleQuestions()[currentIndex];

  // Get progress percentage
  const totalVisible = visibleQuestions().length;
  const progressPercent = totalVisible > 0 ? ((currentIndex + 1) / totalVisible) * 100 : 0;

  // Get section title from translations
  const getSectionTitle = (section: string): string => {
    const sectionsArr = tRaw('sections');
    if (Array.isArray(sectionsArr)) {
      const found = sectionsArr.find((s: any) => s.id === section);
      if (found?.title) return found.title;
    }
    return section;
  };

  // Helper to get question options from translations
  const getQuestionOptions = (questionIndex: number): string[] => {
    const opts = tRaw(`questions.${questionIndex}.options`);
    if (Array.isArray(opts)) return opts;
    return [];
  };

  // Get the index of the current question in the full questions array
  const currentQuestionIndex = questions.indexOf(currentQuestion);

  // Get options for current question
  const currentOptions = getQuestionOptions(currentQuestionIndex);

  // Handle answer selection for single-select
  const handleSelectOption = useCallback(
    (optionIndex: number) => {
      if (!currentQuestion) return;

      const newAnswers = { ...answers, [currentQuestion.id]: optionIndex.toString() };
      setAnswers(newAnswers);

      // Check for urgent alert
      if (currentQuestion.urgentAlert && optionIndex === currentQuestion.urgentOptionIndex) {
        setShowUrgent(true);
        return;
      }

      // Auto-advance after delay
      setTimeout(() => {
        advance();
      }, 400);
    },
    [currentQuestion, answers]
  );

  // Handle toggle for multi-select
  const handleToggleOption = useCallback(
    (optionIndex: number) => {
      if (!currentQuestion) return;

      const current = answers[currentQuestion.id];
      let newValue: string[];

      if (Array.isArray(current)) {
        const indexStr = optionIndex.toString();
        if (current.includes(indexStr)) {
          newValue = current.filter((v) => v !== indexStr);
        } else {
          newValue = [...current, indexStr];
        }
      } else {
        newValue = [optionIndex.toString()];
      }

      setAnswers({ ...answers, [currentQuestion.id]: newValue });
    },
    [currentQuestion, answers]
  );

  // Advance to next question
  const advance = useCallback(() => {
    const visible = visibleQuestions();
    if (currentIndex < visible.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowUrgent(false);
    } else {
      // Complete the questionnaire
      const encoded = encodeAnswers(answers);
      onComplete(encoded);
    }
  }, [currentIndex, visibleQuestions, answers, onComplete]);

  // Go back to previous question
  const goBack = useCallback(() => {
    if (currentIndex === 0) {
      onBack();
    } else {
      setCurrentIndex(currentIndex - 1);
      setShowUrgent(false);
    }
  }, [currentIndex, onBack]);

  // Skip current question
  const skipQuestion = useCallback(() => {
    advance();
  }, [advance]);

  // Continue after urgent alert
  const continueAfterUrgent = useCallback(() => {
    setShowUrgent(false);
    advance();
  }, [advance]);

  if (!currentQuestion) {
    return <div className="text-center text-muted-foreground">{t('check.generating')}</div>;
  }

  const isMultiSelect = currentQuestion.multiSelect === true;
  const isFirstQuestion = currentIndex === 0;
  const isCritical = criticalQuestions.has(currentQuestion.id);
  const currentAnswerValue = answers[currentQuestion.id];

  // Running mood for the googly face (0 = worried, 1 = happy)
  // Uses per-answer scoring for immediate visual feedback
  const mood = useMemo(() => {
    const answeredCount = Object.keys(answers).length;
    if (answeredCount === 0) return 0.6; // start with a mild smile

    // Quick per-answer mood: first option is usually "best", last is usually "worst"
    // This gives instant feedback even for non-scored questions like age/forWhom
    let goodAnswers = 0;
    let totalScored = 0;

    for (const [qId, val] of Object.entries(answers)) {
      if (typeof val !== 'string') continue; // skip multi-select for simplicity
      const idx = parseInt(val, 10);
      const q = questions.find((q) => q.id === qId);
      if (!q) continue;

      // Neutral questions (about section) — skip
      if (q.section === 'about') continue;

      totalScored++;
      // For most questions, option 0 = best, higher = worse
      // Map: 0 → 1.0, 1 → 0.7, 2 → 0.4, 3 → 0.15, 4+ → 0.0
      const optionScore = Math.max(0, 1 - idx * 0.3);
      goodAnswers += optionScore;
    }

    if (totalScored === 0) return 0.6;
    // Map average option score (0–1) to mood range (0.15–1.0)
    const avg = goodAnswers / totalScored;
    return 0.15 + avg * 0.85;
  }, [answers]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/80 flex flex-col">
      {/* Top bar */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-border px-4 py-3 flex items-center justify-between">
        <Button
          variant="ghost"
          size="icon"
          onClick={goBack}
          className="h-9 w-9"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>

        <div className="text-center font-serif font-medium text-sm text-muted-foreground">
          Smile Oasis
        </div>

        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          {sectionIcons[currentQuestion.section]}
          <span>{getSectionTitle(currentQuestion.section)}</span>
        </div>
      </div>

      {/* Progress section */}
      <div className="px-4 py-4 border-b border-border">
        <Progress value={progressPercent} className="mb-3" />
        <div className="text-center text-sm text-muted-foreground">
          {t('check.progress')
            .replace('{current}', (currentIndex + 1).toString())
            .replace('{total}', visibleQuestions().length.toString())}
          {' • '}
          <span className="font-medium text-foreground">{getSectionTitle(currentQuestion.section)}</span>
        </div>
      </div>

      {/* Main content area */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        {/* Googly face — persists across questions, reacts to answer quality */}
        <div className="flex justify-center mb-4">
          <GooglyFace mood={mood} className="w-32 h-32 drop-shadow-lg" />
        </div>

        <div
          key={currentIndex}
          className="slide-enter w-full max-w-2xl"
        >
          {/* Urgent alert */}
          {showUrgent && (
            <div className="mb-6 p-4 bg-destructive/10 border border-destructive rounded-lg flex gap-3">
              <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-destructive font-medium">
                  {t('If you\'re in severe pain, please contact your nearest dental clinic immediately. Emergency dental care is available.')}
                </p>
              </div>
            </div>
          )}

          {/* Question title */}
          <h2 className="text-2xl font-serif font-medium text-foreground mb-6 text-center">
            {t(`questions.${currentQuestionIndex}.title`)}
          </h2>

          {/* Options */}
          <div className="space-y-3">
            {currentOptions.map((option, optionIndex) => {
              const isSelected =
                isMultiSelect
                  ? Array.isArray(currentAnswerValue) && currentAnswerValue.includes(optionIndex.toString())
                  : currentAnswerValue === optionIndex.toString();

              return (
                <Card
                  key={optionIndex}
                  className={`cursor-pointer transition-all min-h-[52px] ${
                    isSelected
                      ? 'border-primary bg-primary/5 border-2'
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => {
                    if (isMultiSelect) {
                      handleToggleOption(optionIndex);
                    } else {
                      handleSelectOption(optionIndex);
                    }
                  }}
                >
                  <CardContent className="p-4 flex items-center justify-between">
                    <span className="text-left font-medium text-foreground">{option}</span>
                    {isSelected && (
                      <Check className="h-5 w-5 text-primary flex-shrink-0" />
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Continue button for multi-select */}
          {isMultiSelect && (
            <div className="mt-6 flex justify-center">
              <Button
                onClick={advance}
                disabled={
                  !currentAnswerValue ||
                  (Array.isArray(currentAnswerValue) && currentAnswerValue.length === 0)
                }
                className="px-8"
              >
                {t('common.next')} <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}

          {/* Urgent alert continue button */}
          {showUrgent && (
            <div className="mt-6 flex justify-center">
              <Button
                onClick={continueAfterUrgent}
                className="px-8"
              >
                {t('common.next')} <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom navigation */}
      <div className="sticky bottom-0 z-10 bg-white/80 backdrop-blur-sm border-t border-border px-4 py-4 flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={goBack}
          disabled={isFirstQuestion}
          className="gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('common.back')}
        </Button>

        {!isCritical && (
          <Button
            variant="ghost"
            size="sm"
            onClick={skipQuestion}
            className="text-muted-foreground hover:text-foreground gap-1"
          >
            <SkipForward className="h-3 w-3" />
            {t('common.skip')}
          </Button>
        )}

        <div className="w-12" />
      </div>
    </div>
  );
};

export default SelfCareCheck;
