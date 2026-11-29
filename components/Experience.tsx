"use client";

import { motion } from "framer-motion";
import { BookOpen } from "lucide-react";
import { experience, type CaseStudyId } from "@/lib/data";
import { usePortfolioOverlays } from "./PortfolioProvider";
import { LiveDot, RichMetric, SectionHeading, SpotlightCard } from "./ui";

const BULLET_CASE_STUDY: Record<string, CaseStudyId> = {
  "Catalog Search Pipeline": "meilisearch-catalog",
  "YuSpin Gamification Engine": "yuspin-redlock",
  "Distributed Locking": "yuspin-redlock",
  "Async Messaging & Caching": "yuspin-redlock",
  "Client Architecture Ownership": "rishteyy-scale",
};

export default function Experience() {
  const { openCaseStudy } = usePortfolioOverlays();

  return (
    <section id="experience" className="relative scroll-mt-24 py-28">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading
          index="02"
          eyebrow="Experience"
          title="Shipping backend systems that carry real money and real traffic."
        />

        <div className="relative">
          {/* timeline rail */}
          <div className="absolute bottom-0 left-[7px] top-2 hidden w-px bg-gradient-to-b from-signal/60 via-white/10 to-transparent md:block" />

          <div className="space-y-10">
            {experience.map((job, idx) => (
              <motion.div
                key={job.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ type: "spring", stiffness: 70, damping: 18, delay: idx * 0.05 }}
                className="relative md:pl-12"
              >
                <span className="absolute left-0 top-7 hidden h-[15px] w-[15px] items-center justify-center rounded-full border border-white/15 bg-obsidian md:flex">
                  {job.current ? <LiveDot /> : <span className="h-1.5 w-1.5 rounded-full bg-zinc-600" />}
                </span>

                <SpotlightCard className="p-6 sm:p-8">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-white sm:text-xl">{job.title}</h3>
                      <p className="mt-1 text-zinc-400">{job.company}</p>
                    </div>
                    <span
                      className={`chip self-start ${job.current ? "border-uptime/30 text-uptime" : ""}`}
                    >
                      {job.period}
                    </span>
                  </div>

                  <ul className="mt-6 grid gap-x-8 gap-y-5 md:grid-cols-2">
                    {job.bullets.map((b, i) => {
                      const studyId = BULLET_CASE_STUDY[b.title];
                      return (
                        <motion.li
                          key={b.title}
                          initial={{ opacity: 0, x: -8 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: 0.1 + i * 0.05 }}
                          className="border-l border-white/[0.08] pl-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-mono text-[11px] uppercase tracking-wider text-signal/90">
                              {b.title}
                            </p>
                            {studyId && (
                              <button
                                type="button"
                                onClick={() => openCaseStudy(studyId)}
                                className="inline-flex items-center gap-1 font-mono text-[10px] text-zinc-400 transition hover:text-signal"
                              >
                                <BookOpen className="h-3 w-3" />
                                case study
                              </button>
                            )}
                          </div>
                          <p className="mt-1.5 text-[15px] leading-relaxed text-zinc-400">
                            <RichMetric text={b.body} />
                          </p>
                        </motion.li>
                      );
                    })}
                  </ul>

                  <div className="mt-6 flex flex-wrap gap-1.5 border-t border-white/[0.06] pt-5">
                    {job.stack.map((s) => (
                      <span key={s} className="chip">
                        {s}
                      </span>
                    ))}
                  </div>
                </SpotlightCard>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
