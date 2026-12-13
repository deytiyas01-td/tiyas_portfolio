import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Award,
  Briefcase,
  Cpu,
  Download,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  Trophy,
  User,
} from 'lucide-react';
import {
  ACHIEVEMENTS_DATA,
  CERTIFICATIONS_DATA,
  EDUCATION_DATA,
  EXPERIENCE_DATA,
  LAB_SCREENS,
  PROFILE_DATA,
  PROJECTS_DATA,
  SKILLS_DATA,
} from '../../data/portfolioData';
import { CV_DOWNLOADS } from '../../config/portfolioLinks';
import { ScreenId } from '../../types/lab';
import { LinkBadge } from './LinkBadge';
import { ContactForm } from './ContactForm';

interface PortfolioRevealProps {
  activeScreen: ScreenId | null;
  visitorName?: string;
  skipAnimation: boolean;
  isLastScreen?: boolean;
  onReturnToLab: () => void;
  onNextDoor: () => void;
  onToggleSkipAnimation: () => void;
}

/**
 * Large 75–85% Holographic Portfolio Reveal Interface.
 * Keeps the dimmed laboratory & central pillar visible behind it.
 */
export function PortfolioReveal({
  activeScreen,
  visitorName = '',
  skipAnimation,
  isLastScreen = false,
  onReturnToLab,
  onNextDoor,
  onToggleSkipAnimation,
}: PortfolioRevealProps) {
  const screen = LAB_SCREENS.find((s) => s.id === activeScreen) ?? null;

  const getIcon = (id: ScreenId) => {
    switch (id) {
      case 'about': return <User className="w-6 h-6" />;
      case 'education': return <GraduationCap className="w-6 h-6" />;
      case 'arsenal': return <Cpu className="w-6 h-6" />;
      case 'projects': return <Layers className="w-6 h-6" />;
      case 'experience': return <Briefcase className="w-6 h-6" />;
      case 'certifications': return <Award className="w-6 h-6" />;
      case 'achievements': return <Trophy className="w-6 h-6" />;
      case 'contact': return <Sparkles className="w-6 h-6" />;
    }
  };

  return (
    <AnimatePresence>
      {screen && (
        <motion.div
          key={screen.id}
          initial={skipAnimation ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={skipAnimation ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: skipAnimation ? 0.05 : 0.3 }}
          className="fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-6 md:p-8 bg-slate-950/35 backdrop-blur-[3px]"
        >
          {/* Panel occupies ~75-85% of visible viewport */}
          <motion.div
            initial={skipAnimation ? { scale: 1, opacity: 1 } : { scale: 0.9, opacity: 0, y: 24 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={skipAnimation ? { opacity: 0 } : { scale: 0.94, opacity: 0, y: 18 }}
            transition={{ duration: skipAnimation ? 0.05 : 0.38, ease: 'easeOut' }}
            className="relative w-[94vw] sm:w-[86vw] lg:w-[82vw] max-w-6xl h-[84vh] sm:h-[82vh] flex flex-col overflow-hidden bg-[#040a16]/90 backdrop-blur-xl border-2"
            style={{
              borderColor: `${screen.accent}bb`,
              boxShadow: `0 0 42px ${screen.accent}33, inset 0 0 32px ${screen.accent}14`,
            }}
          >
            {/* Corner brackets */}
            <span className="absolute top-0 left-0 w-5 h-5 border-t-4 border-l-4 pointer-events-none" style={{ borderColor: screen.secondaryAccent }} />
            <span className="absolute top-0 right-0 w-5 h-5 border-t-4 border-r-4 pointer-events-none" style={{ borderColor: screen.secondaryAccent }} />
            <span className="absolute bottom-0 left-0 w-5 h-5 border-b-4 border-l-4 pointer-events-none" style={{ borderColor: screen.secondaryAccent }} />
            <span className="absolute bottom-0 right-0 w-5 h-5 border-b-4 border-r-4 pointer-events-none" style={{ borderColor: screen.secondaryAccent }} />

            {/* Header Bar */}
            <div
              className="shrink-0 flex flex-wrap items-center justify-between gap-3 px-5 sm:px-8 py-4 border-b"
              style={{
                borderColor: `${screen.accent}44`,
                background: `linear-gradient(90deg, ${screen.accent}20 0%, transparent 65%)`,
              }}
            >
              <div className="flex items-center gap-3.5">
                <div
                  className="p-2.5 border"
                  style={{ borderColor: `${screen.accent}88`, color: screen.accent, background: `${screen.accent}15` }}
                >
                  {getIcon(screen.id)}
                </div>
                <div>
                  <p className="font-mono-tech text-[10px] sm:text-xs tracking-[0.26em] uppercase" style={{ color: screen.secondaryAccent }}>
                    SCREEN {screen.number} // {screen.themeName}
                  </p>
                  <h2 className="font-display text-xl sm:text-3xl font-bold tracking-[0.14em] text-white">
                    {screen.id === 'contact' ? 'INITIATE COMMUNICATION' : screen.title}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onToggleSkipAnimation}
                  className="px-3 py-2 border border-slate-600/80 hover:border-cyan-400/70 bg-slate-900/70 text-[10px] font-mono-tech tracking-wider text-slate-300 uppercase cursor-pointer"
                >
                  {skipAnimation ? 'SKIP ANIM: ON' : 'SKIP ANIMATION'}
                </button>
                <button
                  type="button"
                  onClick={onReturnToLab}
                  className="px-4 py-2 bg-slate-900/80 hover:bg-slate-800 border border-cyan-400/50 text-cyan-100 font-display text-xs tracking-[0.14em] uppercase transition-all cursor-pointer flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  RETURN
                </button>
                <button
                  type="button"
                  onClick={onNextDoor}
                  className="px-5 py-2 bg-gradient-to-r from-cyan-500/30 to-amber-500/30 hover:from-cyan-500/50 hover:to-amber-500/50 border border-amber-300 text-white font-display text-xs font-bold tracking-[0.16em] uppercase transition-all cursor-pointer neon-gold-glow"
                >
                  {isLastScreen ? 'FINAL EXIT DOOR →' : 'NEXT DOOR →'}
                </button>
              </div>
            </div>

            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-y-auto holo-scroll p-5 sm:p-8 select-text">
              {/* SCREEN 01 — ABOUT ME */}
              {screen.id === 'about' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 p-6 border border-cyan-400/35 bg-cyan-950/15 space-y-4">
                      <p className="font-mono-tech text-xs tracking-[0.25em] text-cyan-300 uppercase">
                        IDENTITY RECORD // AUTHORITATIVE CV
                      </p>
                      <h3 className="font-display text-3xl sm:text-4xl font-black tracking-[0.12em] text-white text-glow-cyan">
                        {PROFILE_DATA.name}
                      </h3>
                      <p className="text-sm sm:text-base text-amber-300 font-medium">
                        {PROFILE_DATA.headline}
                      </p>
                      <p className="text-sm sm:text-base text-slate-200 leading-relaxed pt-2">
                        {PROFILE_DATA.summary}
                      </p>

                      {/* Profile External Hyperlinks */}
                      <div className="flex flex-wrap gap-2.5 pt-3">
                        <LinkBadge linkKey="linkedin" accent="#00f0ff" />
                        <LinkBadge linkKey="github" accent="#00f0ff" />
                        <LinkBadge linkKey="portfolio" accent="#f5b942" />
                      </div>
                    </div>

                    <div className="p-6 border border-cyan-500/30 bg-slate-900/60 flex flex-col justify-between gap-5">
                      <div className="space-y-3 text-xs font-mono-tech text-slate-200">
                        <p className="text-cyan-300 tracking-[0.2em] uppercase">CONTACT &amp; LOCATION</p>
                        <div className="flex items-start gap-2.5">
                          <MapPin className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{PROFILE_DATA.location}</span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <Phone className="w-4 h-4 text-amber-300 shrink-0" />
                          <span>{PROFILE_DATA.phoneFormatted}</span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <Mail className="w-4 h-4 text-cyan-300 shrink-0" />
                          <span className="break-all">{PROFILE_DATA.email}</span>
                        </div>
                      </div>

                      {/* Download CV Buttons */}
                      <div className="space-y-2.5 pt-4 border-t border-slate-700/70">
                        <p className="text-[10px] font-mono-tech tracking-[0.2em] text-amber-300 uppercase">
                          RESUME ARCHIVE
                        </p>
                        <a
                          href={CV_DOWNLOADS.pdfPath}
                          download={CV_DOWNLOADS.pdfFilename}
                          className="w-full px-4 py-2.5 bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400 text-cyan-100 font-display text-[11px] tracking-[0.14em] uppercase flex items-center justify-center gap-2"
                        >
                          <Download className="w-4 h-4" />
                          DOWNLOAD CV – PDF
                        </a>
                        <a
                          href={CV_DOWNLOADS.jpgPath}
                          download={CV_DOWNLOADS.jpgFilename}
                          className="w-full px-4 py-2.5 bg-amber-500/15 hover:bg-amber-500/30 border border-amber-400/70 text-amber-200 font-display text-[11px] tracking-[0.14em] uppercase flex items-center justify-center gap-2"
                        >
                          <Download className="w-4 h-4" />
                          DOWNLOAD CV – JPG
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SCREEN 02 — EDUCATION */}
              {screen.id === 'education' && (
                <div className="relative pl-6 sm:pl-10 space-y-6 before:content-[''] before:absolute before:left-2.5 sm:before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-blue-400 before:via-cyan-400 before:to-transparent">
                  {EDUCATION_DATA.map((edu) => (
                    <div
                      key={edu.id}
                      className="relative p-6 border border-blue-400/40 bg-blue-950/20 hover:border-blue-300/70 transition-colors"
                    >
                      <span className="absolute -left-[22px] sm:-left-[30px] top-7 w-3.5 h-3.5 rounded-full bg-blue-400 border-2 border-slate-950 shadow-[0_0_12px_#60a5fa]" />
                      <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                        <div>
                          <span className="inline-block px-2.5 py-0.5 text-[10px] font-mono-tech uppercase tracking-widest border border-blue-400/50 bg-blue-500/15 text-blue-200 mb-2">
                            {edu.duration} · {edu.status}
                          </span>
                          <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                            {edu.level}
                          </h3>
                          <p className="text-sm text-blue-200 mt-1">{edu.institution}</p>
                        </div>
                        <div className="px-4 py-2 border border-amber-400/50 bg-amber-500/10 text-right">
                          <p className="text-[10px] font-mono-tech text-amber-300 uppercase">
                            {edu.scoreLabel}
                          </p>
                          <p className="font-display text-lg font-bold text-white">
                            {edu.scoreValue}
                          </p>
                        </div>
                      </div>
                      <ul className="mt-4 space-y-1.5 text-sm text-slate-300 list-disc list-inside">
                        {edu.highlights.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {/* SCREEN 03 — TECHNICAL ARSENAL (NO invented proficiency percentages!) */}
              {screen.id === 'arsenal' && (
                <div className="space-y-5">
                  <p className="font-mono-tech text-xs text-sky-300/85 tracking-wider uppercase">
                    Categorized skills listed directly from CV — no artificial proficiency percentages.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {SKILLS_DATA.map((mod) => (
                      <div
                        key={mod.id}
                        className="p-5 border border-sky-400/40 bg-sky-950/15 hover:bg-sky-950/25 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-display text-base font-bold tracking-[0.14em] text-white uppercase">
                            {mod.category}
                          </h3>
                          <span className="font-mono-tech text-[10px] px-2 py-0.5 border border-cyan-400/50 text-cyan-300">
                            {mod.code}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {mod.items.map((skill) => (
                            <span
                              key={skill}
                              className="px-3 py-1.5 text-xs font-mono-tech border border-sky-400/35 bg-slate-900/80 text-sky-100 hover:border-cyan-300 transition-colors"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SCREEN 04 — PROJECTS */}
              {screen.id === 'projects' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {PROJECTS_DATA.map((proj) => (
                    <div
                      key={proj.id}
                      className="p-5 border border-purple-400/45 bg-purple-950/15 flex flex-col justify-between gap-4 hover:border-cyan-400/70 transition-colors"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="font-mono-tech text-[11px] text-purple-300 tracking-[0.2em]">
                            PROJECT {proj.index}
                          </span>
                          <span className="font-mono-tech text-[10px] text-cyan-300 uppercase">
                            {proj.domain}
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-bold text-white leading-snug mb-3">
                          {proj.title}
                        </h3>
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {proj.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 text-[10px] font-mono-tech border border-cyan-400/35 bg-cyan-500/10 text-cyan-200"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <ul className="space-y-1.5 text-xs sm:text-sm text-slate-300 list-disc list-inside leading-relaxed">
                          {proj.bullets.map((b, i) => (
                            <li key={i}>{b}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex flex-wrap gap-2.5 pt-3 border-t border-purple-500/25">
                        <LinkBadge linkKey={proj.githubKey} accent="#a855f7" compact />
                        {proj.liveKey && (
                          <LinkBadge linkKey={proj.liveKey} accent="#00f0ff" compact />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* SCREEN 05 — EXPERIENCE */}
              {screen.id === 'experience' && (
                <div className="relative pl-6 sm:pl-10 space-y-6 before:content-[''] before:absolute before:left-2.5 sm:before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-amber-400 before:via-yellow-300/60 before:to-transparent">
                  {EXPERIENCE_DATA.map((exp) => (
                    <div
                      key={exp.id}
                      className="relative p-5 border border-amber-400/40 bg-amber-950/15 hover:border-amber-300/75 transition-colors"
                    >
                      <span className="absolute -left-[22px] sm:-left-[30px] top-7 w-3.5 h-3.5 rounded-full bg-amber-400 border-2 border-slate-950 shadow-[0_0_12px_#fbbf24]" />
                      <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                        <div>
                          <h3 className="font-display text-lg font-bold text-white">
                            {exp.organization}
                          </h3>
                          <p className="text-sm text-amber-300 font-medium">{exp.role}</p>
                        </div>
                        <span className="font-mono-tech text-[11px] px-3 py-1 border border-amber-400/45 bg-amber-500/10 text-amber-200">
                          {exp.duration}
                        </span>
                      </div>
                      <p className="text-sm text-slate-200 leading-relaxed mt-3">{exp.summary}</p>
                      <div className="flex flex-wrap gap-2.5 mt-4">
                        {exp.credentialKeys.map((k) => (
                          <LinkBadge key={k} linkKey={k} accent="#f5b942" compact />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* SCREEN 06 — CERTIFICATIONS (8 certificates only — no research paper here) */}
              {screen.id === 'certifications' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {CERTIFICATIONS_DATA.map((cert) => (
                    <div
                      key={cert.id}
                      className="p-5 border border-blue-200/40 bg-gradient-to-br from-slate-900/90 via-slate-800/45 to-blue-950/35 flex flex-col justify-between gap-4 hover:border-blue-200/80 transition-all"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <span className="font-mono-tech text-[10px] text-blue-300 tracking-widest">
                            CERT {cert.index}
                          </span>
                          <Award className="w-5 h-5 text-blue-200" />
                        </div>
                        <h3 className="font-display text-sm font-bold text-white leading-snug">
                          {cert.title}
                        </h3>
                      </div>
                      <LinkBadge
                        linkKey={cert.linkKey}
                        labelOverride="Credential"
                        accent="#93c5fd"
                        compact
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* SCREEN 07 — ACHIEVEMENTS */}
              {screen.id === 'achievements' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {ACHIEVEMENTS_DATA.map((ach) => (
                    <div
                      key={ach.id}
                      className="p-6 border border-amber-400/50 bg-gradient-to-b from-amber-950/30 to-slate-950/75 flex flex-col justify-between gap-5 text-center neon-gold-glow"
                    >
                      <div className="space-y-3">
                        <div className="w-14 h-14 mx-auto rounded-full border border-amber-300/70 bg-amber-500/15 flex items-center justify-center">
                          <Trophy className="w-7 h-7 text-amber-300" />
                        </div>
                        <span className="inline-block px-2.5 py-0.5 text-[10px] font-mono-tech tracking-widest border border-amber-400/50 text-amber-200">
                          {ach.badge}
                        </span>
                        <h3 className="font-display text-base font-bold text-white">
                          {ach.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                          {ach.detail}
                        </p>
                      </div>
                      {ach.linkKey && (
                        <div className="flex justify-center">
                          <LinkBadge linkKey={ach.linkKey} accent="#fbbf24" compact />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* SCREEN 08 — CONTACT */}
              {screen.id === 'contact' && <ContactForm initialName={visitorName} />}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
