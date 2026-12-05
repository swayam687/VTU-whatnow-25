"use client";

import React, { useEffect, useState } from "react";
import {
  BatchConfig,
  getActiveBatchConfig,
  getBatchRegistry,
  setActiveBatchPrefix,
} from "../lib/batches";
import { sfx } from "../lib/sfx";

interface BatchSwitcherBarProps {
  onSwitch?: (batch: BatchConfig) => void;
}

export default function BatchSwitcherBar({ onSwitch }: BatchSwitcherBarProps) {
  const batches = getBatchRegistry();
  const [activePrefix, setActivePrefix] = useState<string>("1RM25");

  useEffect(() => {
    const current = getActiveBatchConfig();
    if (current) {
      setActivePrefix(current.prefix);
    }
  }, []);

  const handleSelect = (batch: BatchConfig) => {
    if (batch.prefix === activePrefix) return;
    sfx.playMechanicalClick();
    setActiveBatchPrefix(batch.prefix);
    setActivePrefix(batch.prefix);
    if (onSwitch) {
      onSwitch(batch);
    } else if (typeof window !== "undefined") {
      window.location.reload();
    }
  };

  return (
    <div className="inline-flex items-center p-0.5 rounded-xl border border-slate-700/60 bg-slate-900/70 text-[11px] font-semibold">
      {batches.map((b) => {
        const active = b.prefix === activePrefix;
        const isJuniors = b.role === "juniors";
        return (
          <button
            key={b.prefix}
            type="button"
            onClick={() => handleSelect(b)}
            title={`Switch backend to ${b.label}`}
            className={`px-2 py-1 rounded-lg transition-all font-mono cursor-pointer ${
              active
                ? isJuniors
                  ? "bg-emerald-500 text-slate-950 font-bold shadow-xs"
                  : "bg-cyan-500 text-slate-950 font-bold shadow-xs"
                : "text-slate-400 hover:text-white"
            }`}
          >
            {b.prefix}
          </button>
        );
      })}
    </div>
  );
}
