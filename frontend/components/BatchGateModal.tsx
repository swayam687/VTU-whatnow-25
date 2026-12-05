"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  BatchConfig,
  getBatchRegistry,
  matchBatchesByInput,
} from "../lib/batches";
import { IconSearch, IconArrowRight, IconClose, IconShield, IconBolt } from "./Icons";
import { sfx } from "../lib/sfx";

interface BatchGateModalProps {
  isOpen: boolean;
  canClose: boolean;
  currentBatch: BatchConfig | null;
  isObsidian?: boolean;
  onSelectBatch: (batch: BatchConfig, enteredUsn?: string) => void;
  onClose?: () => void;
}

export default function BatchGateModal({
  isOpen,
  canClose,
  currentBatch,
  isObsidian = true,
  onSelectBatch,
  onClose,
}: BatchGateModalProps) {
  const [usnInput, setUsnInput] = useState("");
  const allBatches = useMemo(() => getBatchRegistry(), []);

  useEffect(() => {
    if (isOpen) {
      setUsnInput("");
    }
  }, [isOpen]);

  const matchedBatches = useMemo(() => matchBatchesByInput(usnInput), [usnInput]);

  if (!isOpen) return null;

  const cleanInput = usnInput.trim().toUpperCase().replace(/\s+/g, "");
  const isFullUsn = cleanInput.length >= 8;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (matchedBatches.length === 1) {
      sfx.playMechanicalClick();
      onSelectBatch(matchedBatches[0], isFullUsn ? cleanInput : undefined);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
      <div
        className={`w-full max-w-lg rounded-2xl border p-5 sm:p-6 shadow-2xl transition-all ${
          isObsidian
            ? "bg-[#0c0e12] border-slate-800 text-white"
            : "bg-white border-slate-200 text-slate-900"
        }`}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 mb-2">
              <IconBolt className="w-3 h-3" />
              <span>1RM Unified Campus Portal</span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
              Enter your USN prefix to continue
            </h2>
            <p className="text-xs opacity-65 mt-1 leading-relaxed">
              Type <span className="font-mono font-semibold text-cyan-400">1RM25</span> for
              Seniors (&apos;25 Batch) or{" "}
              <span className="font-mono font-semibold text-emerald-400">1RM26</span> for
              Juniors (&apos;26 Batch), or enter your full USN.
            </p>
          </div>
          {canClose && onClose && (
            <button
              type="button"
              onClick={() => {
                sfx.playMechanicalClick();
                onClose();
              }}
              className="p-1.5 rounded-lg opacity-60 hover:opacity-100 hover:bg-white/5 transition-colors"
              aria-label="Close"
            >
              <IconClose className="w-4 h-4" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <span className="absolute left-3.5 top-3 opacity-45">
              <IconSearch className="w-4 h-4" />
            </span>
            <input
              type="text"
              autoFocus
              value={usnInput}
              onChange={(e) => setUsnInput(e.target.value.toUpperCase())}
              placeholder="Start typing USN (e.g. 1RM, 1RM25, 1RM26CS001)..."
              className={`w-full h-10 pl-10 pr-4 rounded-xl border font-mono text-sm uppercase tracking-wide focus:outline-none focus:ring-2 focus:ring-cyan-500 ${
                isObsidian
                  ? "bg-slate-950 border-slate-800 text-white placeholder-slate-500"
                  : "bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400"
              }`}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider opacity-55">
              <span>
                {cleanInput
                  ? `Matching Batches (${matchedBatches.length})`
                  : "Select Your Batch"}
              </span>
              <span>Isolated DB &amp; Portal</span>
            </div>

            {matchedBatches.length === 0 ? (
              <div
                className={`p-4 rounded-xl border text-center text-xs ${
                  isObsidian
                    ? "bg-slate-950/60 border-slate-800/80 text-slate-400"
                    : "bg-slate-50 border-slate-200 text-slate-500"
                }`}
              >
                No batch found for <span className="font-mono font-bold">{cleanInput}</span>.
                Try <span className="font-mono font-semibold">1RM25</span> or{" "}
                <span className="font-mono font-semibold">1RM26</span>.
                <div className="mt-2">
                  <button
                    type="button"
                    onClick={() => setUsnInput("")}
                    className="text-cyan-400 hover:underline font-medium"
                  >
                    Show all available batches ({allBatches.length})
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2.5">
                {matchedBatches.map((batch) => {
                  const isActive = currentBatch?.prefix === batch.prefix;
                  const isJuniors = batch.role === "juniors";
                  return (
                    <button
                      key={batch.prefix}
                      type="button"
                      onClick={() => {
                        sfx.playMechanicalClick();
                        onSelectBatch(batch, isFullUsn ? cleanInput : undefined);
                      }}
                      className={`group w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                        isActive
                          ? isObsidian
                            ? "bg-cyan-500/10 border-cyan-500/40"
                            : "bg-blue-50 border-blue-300"
                          : isObsidian
                          ? "bg-slate-950/70 border-slate-800 hover:border-slate-600 hover:bg-slate-900/70"
                          : "bg-slate-50/70 border-slate-200 hover:border-slate-300 hover:bg-slate-100/70"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`font-mono font-bold text-xs px-2 py-0.5 rounded-md border ${
                              isJuniors
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                                : "bg-blue-500/10 text-blue-400 border-blue-500/30"
                            }`}
                          >
                            {batch.prefix}
                          </span>
                          <span className="font-bold text-sm">{batch.label}</span>
                          {isActive && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white/10 opacity-80">
                              Active
                            </span>
                          )}
                        </div>
                        <p className="text-xs opacity-65 mt-1 leading-relaxed">
                          {batch.description}
                        </p>
                      </div>
                      <IconArrowRight className="w-4 h-4 shrink-0 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {matchedBatches.length === 1 && (
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl font-semibold text-sm bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              <span>
                Enter {matchedBatches[0].shortLabel} Portal
                {isFullUsn ? ` (${cleanInput})` : ""}
              </span>
              <IconArrowRight className="w-4 h-4" />
            </button>
          )}
        </form>

        <div className="mt-4 pt-3 border-t border-slate-800/40 flex items-center justify-between text-[11px] opacity-55">
          <span className="inline-flex items-center gap-1">
            <IconShield className="w-3.5 h-3.5" />
            Separate backend, admin &amp; faculty portal per batch
          </span>
          <span className="font-mono">1RM25 · 1RM26</span>
        </div>
      </div>
    </div>
  );
}
