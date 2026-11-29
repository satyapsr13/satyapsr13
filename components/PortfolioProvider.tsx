"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { profile, recruiterPitch, type CaseStudyId, type MissionModeId } from "@/src/data/data";
import CaseStudyDrawer from "./CaseStudyDrawer";
import MissionDispatchModal from "./MissionDispatchModal";
import ResumeModal from "./ResumeModal";

type PortfolioOverlaysContextValue = {
  openCaseStudy: (id: CaseStudyId) => void;
  openResume: () => void;
  openMissionDispatch: (
    mode?: MissionModeId,
    preselectedDestination?: string,
    customInitialMessage?: string,
  ) => void;
  copyRecruiterPitch: () => Promise<void>;
  copiedPitch: boolean;
};

const PortfolioOverlaysContext = createContext<PortfolioOverlaysContextValue | null>(null);

export function usePortfolioOverlays() {
  const ctx = useContext(PortfolioOverlaysContext);
  if (!ctx) {
    throw new Error("usePortfolioOverlays must be used inside PortfolioProvider");
  }
  return ctx;
}

export default function PortfolioProvider({ children }: { children: ReactNode }) {
  const [studyId, setStudyId] = useState<CaseStudyId | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [missionOpen, setMissionOpen] = useState(false);
  const [missionMode, setMissionMode] = useState<MissionModeId>("trip");
  const [missionDestination, setMissionDestination] = useState<string | undefined>(undefined);
  const [missionInitialMessage, setMissionInitialMessage] = useState<string | undefined>(undefined);
  const [copiedPitch, setCopiedPitch] = useState(false);

  const openCaseStudy = useCallback((id: CaseStudyId) => {
    setStudyId(id);
  }, []);

  const openResume = useCallback(() => {
    setResumeOpen(true);
  }, []);

  const openMissionDispatch = useCallback(
    (
      mode: MissionModeId = "trip",
      preselectedDestination?: string,
      customInitialMessage?: string,
    ) => {
      setMissionMode(mode);
      setMissionDestination(preselectedDestination);
      setMissionInitialMessage(customInitialMessage);
      setMissionOpen(true);
    },
    [],
  );

  const copyRecruiterPitch = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(recruiterPitch.text);
      setCopiedPitch(true);
      window.setTimeout(() => setCopiedPitch(false), 2400);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  }, []);

  return (
    <PortfolioOverlaysContext.Provider
      value={{
        openCaseStudy,
        openResume,
        openMissionDispatch,
        copyRecruiterPitch,
        copiedPitch,
      }}
    >
      {children}

      <CaseStudyDrawer
        studyId={studyId}
        onClose={() => setStudyId(null)}
        onSelectStudy={(id) => setStudyId(id)}
      />

      <ResumeModal
        open={resumeOpen}
        onClose={() => setResumeOpen(false)}
        onCopyPitch={() => void copyRecruiterPitch()}
        copiedPitch={copiedPitch}
      />

      <MissionDispatchModal
        open={missionOpen}
        onClose={() => setMissionOpen(false)}
        initialMode={missionMode}
        initialDestination={missionDestination}
        initialMessage={missionInitialMessage}
      />

      {/* Global copy confirmation toast */}
      <AnimatePresence>
        {copiedPitch && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className="fixed bottom-5 right-5 z-[60] flex items-center gap-2 rounded-xl border border-uptime/40 bg-panel/95 px-4 py-2.5 font-mono text-xs text-uptime shadow-glow-emerald backdrop-blur-md"
          >
            <Check className="h-4 w-4" />
            <span>Recruiter pitch copied to clipboard</span>
          </motion.div>
        )}
      </AnimatePresence>
    </PortfolioOverlaysContext.Provider>
  );
}
