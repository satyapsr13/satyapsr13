"use client";

import { motion } from "framer-motion";
import { GraduationCap } from "lucide-react";
import { education, leetcode, profile, stack } from "@/lib/data";
import { CountUp, LeetcodeIcon, SectionHeading, SpotlightCard } from "./ui";

export default function Stack() {
  return (
    <section id="stack" className="relative scroll-mt-24 py-28">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading index="04" eyebrow="Stack" title="Tools I reach for, no percentage bars." />

        <div className="grid gap-4 lg:grid-cols-5">
          {/* terminal */}
          <motion.div
            className="card overflow-hidden lg:col-span-3"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ type: "spring", stiffness: 70, damping: 18 }}
          >
            <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
              <span className="ml-3 font-mono text-[11px] text-zinc-500">
                {profile.handle}@prod:~$ cat stack.yaml
              </span>
            </div>
            <div className="p-5 font-mono text-[13px] leading-7 sm:p-6">
              {stack.map((g, gi) => (
                <motion.div
                  key={g.group}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.15 + gi * 0.08 }}
                  className="flex flex-wrap items-baseline gap-x-2"
                >
                  <span className="text-signal">{g.group}</span>
                  <span className="text-zinc-600">:</span>
                  <span className="text-zinc-600">[</span>
                  {g.items.map((it, i) => (
                    <span key={it} className="text-zinc-200">
                      {it}
                      {i < g.items.length - 1 && <span className="text-zinc-600">,</span>}
                    </span>
                  ))}
                  <span className="text-zinc-600">]</span>
                </motion.div>
              ))}
              <div className="mt-2 text-zinc-500">
                {profile.handle}@prod:~$ <span className="animate-blink text-signal">▍</span>
              </div>
            </div>
          </motion.div>

          <div className="grid gap-4 lg:col-span-2">
            <SpotlightCard className="p-6">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-mono text-xs text-zinc-400">
                  <LeetcodeIcon className="h-4 w-4 text-amber-400" /> leetcode
                </span>
                <a
                  href={profile.links.leetcode}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-[11px] text-signal hover:underline"
                >
                  profile ↗
                </a>
              </div>
              <p className="mt-4 font-mono text-4xl font-semibold text-white">
                <CountUp to={leetcode.solved} suffix="+" />
              </p>
              <p className="text-sm text-zinc-500">problems solved · graphs, DP, DSA in Java</p>
              <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-white/[0.05]">
                <motion.div
                  className="bg-amber-400/80"
                  initial={{ width: 0 }}
                  whileInView={{ width: `${(leetcode.medium / leetcode.solved) * 100}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                />
                <motion.div
                  className="bg-rose-500/80"
                  initial={{ width: 0 }}
                  whileInView={{ width: `${(leetcode.hard / leetcode.solved) * 100}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.2, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>
              <div className="mt-2 flex gap-4 font-mono text-[11px]">
                <span className="text-amber-300">{leetcode.medium}+ medium</span>
                <span className="text-rose-400">{leetcode.hard}+ hard</span>
              </div>
            </SpotlightCard>

            <SpotlightCard className="p-6">
              <span className="flex items-center gap-2 font-mono text-xs text-zinc-400">
                <GraduationCap className="h-4 w-4 text-signal" /> education
              </span>
              <p className="mt-3 font-semibold text-white">{education.degree}</p>
              <p className="text-sm text-zinc-400">{education.school}</p>
              <div className="mt-3 flex gap-2">
                <span className="chip">{education.period}</span>
                <span className="chip">GPA {education.gpa}</span>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </div>
    </section>
  );
}
