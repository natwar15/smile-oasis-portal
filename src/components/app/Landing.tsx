import React, { useEffect, useState } from 'react';
import { Shield, User, Stethoscope, Globe, Lock, Heart, Users } from 'lucide-react';
import { getCounter } from '../../utils/counter';
import { useLanguage } from '../../contexts/LanguageContext';
import { languages } from '../../data/translations';
import GooglyFace from './GooglyFace';

interface LandingProps {
  onNavigate: (page: 'check' | 'clinician') => void;
}

export const Landing: React.FC<LandingProps> = ({ onNavigate }) => {
  const { t, lang, setLang } = useLanguage();
  const [completionCount, setCompletionCount] = useState<number | null>(null);

  useEffect(() => {
    getCounter().then((count) => {
      if (count !== null) setCompletionCount(count);
    });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/20">
      {/* Sticky Header with Glass Effect */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-background/80 border-b border-border/40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-serif tracking-wide text-primary font-semibold">
              {t('landing.title')}
            </h1>
          </div>

          {/* Language Selector */}
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-muted-foreground" />
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="px-3 py-2 rounded-md text-sm bg-secondary text-foreground border border-input focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer transition-all hover:bg-secondary/80"
            >
              {languages.map((language) => (
                <option key={language.code} value={language.code}>
                  {language.nativeName}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-16 items-center min-h-[calc(100vh-200px)]">
          {/* Left Column - 60% width on desktop */}
          <div className="lg:col-span-3 fade-in space-y-8">
            {/* Privacy Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 fade-in">
              <Lock className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                {t('landing.privacyDetails.0')} · {t('landing.privacyDetails.1')}
              </span>
            </div>

            {/* Main Heading */}
            <div className="space-y-4 fade-in" style={{ animationDelay: '80ms' }}>
              <h2 className="text-4xl lg:text-6xl font-serif leading-tight text-foreground tracking-tight">
                {t('landing.subtitle')}
              </h2>
              <p className="text-lg text-muted-foreground max-w-xl leading-relaxed">
                Answer a few quick questions about your oral health habits. Get personalized,
                evidence-based advice you can take home. Completely free, completely anonymous.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4 fade-in" style={{ animationDelay: '160ms' }}>
              {/* Patient Button */}
              <button
                onClick={() => onNavigate('check')}
                className="group relative flex-1 sm:flex-none px-8 py-4 h-auto rounded-lg bg-gradient-to-r from-primary to-primary/90 text-primary-foreground font-semibold text-lg hover:shadow-lg hover:shadow-primary/30 transition-all duration-300 hover:scale-105 active:scale-95 min-h-14 flex flex-col items-center justify-center gap-2"
              >
                <User className="w-5 h-5" />
                <span>{t('landing.patientBtn')}</span>
                <span className="text-xs font-normal text-primary-foreground/80">
                  {t('landing.patientDesc')}
                </span>
              </button>

              {/* Clinician Button */}
              <button
                onClick={() => onNavigate('clinician')}
                className="group relative flex-1 sm:flex-none px-8 py-4 h-auto rounded-lg border-2 border-primary text-primary font-semibold text-lg hover:bg-primary/5 transition-all duration-300 hover:shadow-lg hover:shadow-primary/20 hover:scale-105 active:scale-95 min-h-14 flex flex-col items-center justify-center gap-2 bg-white"
              >
                <Stethoscope className="w-5 h-5" />
                <span>{t('landing.clinicianBtn')}</span>
                <span className="text-xs font-normal text-muted-foreground">
                  {t('landing.clinicianDesc')}
                </span>
              </button>
            </div>
          </div>

          {/* Right Column - 40% width on desktop - Decorative SVG */}
          <div className="lg:col-span-2 flex items-center justify-center fade-in" style={{ animationDelay: '240ms' }}>
            <div className="relative w-full h-full min-h-[400px] flex items-center justify-center">
              <GooglyFace />

              {/* Gradient overlay blur circles */}
              <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-primary/20 to-accent/20 rounded-full blur-3xl" />
              <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-gradient-to-tr from-accent/20 to-primary/20 rounded-full blur-3xl" />
            </div>
          </div>
        </div>

        {/* Trust/Privacy Bar */}
        <div className="mt-20 lg:mt-32 fade-in" style={{ animationDelay: '320ms' }}>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {/* Item 1: Lock + Anonymous */}
            <div className="flex items-center gap-3 p-4 rounded-lg bg-white/50 border border-border/40 hover:bg-white/70 transition-colors">
              <Lock className="w-5 h-5 text-primary flex-shrink-0" />
              <span className="text-sm font-medium text-foreground">
                {t('landing.privacyDetails.0')}
              </span>
            </div>

            {/* Item 2: Shield + No Data Stored */}
            <div className="flex items-center gap-3 p-4 rounded-lg bg-white/50 border border-border/40 hover:bg-white/70 transition-colors">
              <Shield className="w-5 h-5 text-primary flex-shrink-0" />
              <span className="text-sm font-medium text-foreground">
                {t('landing.privacyDetails.1')}
              </span>
            </div>

            {/* Item 3: No Cookies */}
            <div className="flex items-center gap-3 p-4 rounded-lg bg-white/50 border border-border/40 hover:bg-white/70 transition-colors">
              <div className="w-5 h-5 text-primary flex-shrink-0 flex items-center justify-center text-xs font-bold">
                ✓
              </div>
              <span className="text-sm font-medium text-foreground">
                {t('landing.privacyDetails.2')}
              </span>
            </div>

            {/* Item 4: Heart + GDPR Compliant */}
            <div className="flex items-center gap-3 p-4 rounded-lg bg-white/50 border border-border/40 hover:bg-white/70 transition-colors">
              <Heart className="w-5 h-5 text-accent flex-shrink-0" />
              <span className="text-sm font-medium text-foreground">
                {t('landing.privacyDetails.3')}
              </span>
            </div>
          </div>
        </div>

        {/* Completions Counter */}
        {completionCount !== null && completionCount > 0 && (
          <div className="mt-16 fade-in text-center" style={{ animationDelay: '400ms' }}>
            <div className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-primary/5 via-white/60 to-accent/5 border border-primary/15 shadow-sm">
              <Users className="w-5 h-5 text-primary" />
              <span className="text-lg font-serif text-foreground">
                <span className="text-2xl font-bold text-primary">{completionCount.toLocaleString()}</span>
                {' '}self-care checks completed worldwide
              </span>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-20 py-8 border-t border-border/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
          <p>© 2026 {t('landing.title')} · {t('landing.privacy')}: This tool stores nothing.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
