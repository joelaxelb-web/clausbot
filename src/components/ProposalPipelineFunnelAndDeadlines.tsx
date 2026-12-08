import React, { useState, useEffect, useMemo, useRef } from 'react';
import * as d3 from 'd3';
import {
  Filter,
  Clock,
  BellRing,
  CheckCircle2,
  AlertTriangle,
  CalendarClock,
  Send,
  Award,
  XCircle,
  FileEdit,
  Sparkles,
  X,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import { LegalDocument } from '../types/legal';

export type ProposalPipelineStage =
  | 'Drafting'
  | 'Submitted'
  | 'Shortlisted'
  | 'Won'
  | 'Lost';

export interface ProposalPipelineMetadata {
  proposalId: string;
  stage: ProposalPipelineStage;
  submissionDeadlineIso: string; // ISO string
  estimatedValueBillion: number;
  clientName: string;
  updatedAtLabel: string;
}

export interface DeadlineToastItem {
  id: string;
  proposalId: string;
  proposalTitle: string;
  deadlineIso: string;
  remainingText: string;
  hoursRemaining: number;
  message: string;
  triggeredAt: string;
}

export interface ProposalPipelineFunnelAndDeadlinesProps {
  proposals: LegalDocument[];
  activeProposal: LegalDocument;
  onSelectProposal: (proposalId: string) => void;
  onNotify?: (msg: string) => void;
}

export const PIPELINE_STAGE_CONFIG: Array<{
  stage: ProposalPipelineStage;
  label: string;
  indonesianLabel: string;
  description: string;
  color: string;
  bgLight: string;
  borderLight: string;
  textColor: string;
}> = [
  {
    stage: 'Drafting',
    label: 'Drafting',
    indonesianLabel: 'Penyusunan Draf',
    description: 'Proposal sedang disusun dan direview internal sebelum pengiriman',
    color: '#3B82F6',
    bgLight: 'bg-blue-50',
    borderLight: 'border-blue-300',
    textColor: 'text-blue-900',
  },
  {
    stage: 'Submitted',
    label: 'Submitted',
    indonesianLabel: 'Telah Diajukan',
    description: 'Dokumen penawaran telah dikirim ke Panitia Tender / Klien',
    color: '#1E3A8A',
    bgLight: 'bg-indigo-50',
    borderLight: 'border-indigo-300',
    textColor: 'text-indigo-950',
  },
  {
    stage: 'Shortlisted',
    label: 'Shortlisted',
    indonesianLabel: 'Lolos Evaluasi / Shortlisted',
    description: 'Masuk daftar pendek untuk klarifikasi teknis, PoC, atau negosiasi harga',
    color: '#D97706',
    bgLight: 'bg-amber-50',
    borderLight: 'border-amber-300',
    textColor: 'text-amber-950',
  },
  {
    stage: 'Won',
    label: 'Won',
    indonesianLabel: 'Menang Tender / Disetujui',
    description: 'Ditetapkan sebagai pemenang tender atau mitra kontrak terpilih',
    color: '#16A34A',
    bgLight: 'bg-emerald-50',
    borderLight: 'border-emerald-300',
    textColor: 'text-emerald-950',
  },
  {
    stage: 'Lost',
    label: 'Lost',
    indonesianLabel: 'Tidak Lolos / Lost',
    description: 'Penawaran belum terpilih atau tender ditutup tanpa penunjukan',
    color: '#DC2626',
    bgLight: 'bg-red-50',
    borderLight: 'border-red-300',
    textColor: 'text-red-950',
  },
];

function extractBillionsFromProposal(doc: LegalDocument): number {
  const safeVars = Array.isArray(doc.variables) ? doc.variables : [];
  const safeClauses = Array.isArray(doc.clauses) ? doc.clauses : [];
  const varStr = safeVars.map((v) => v.value || '').join(' ');
  const combined = `${varStr} ${safeClauses
    .map((c) => (Array.isArray(c.content) ? c.content : []).join(' '))
    .join(' ')}`;
  const numericMatch = combined.match(/Rp\.?\s*([\d.]+)/i);
  if (numericMatch) {
    const rawDigits = numericMatch[1].replace(/\./g, '');
    const parsed = parseFloat(rawDigits);
    if (!isNaN(parsed) && parsed > 1_000_000) {
      return Number((parsed / 1_000_000_000).toFixed(2));
    }
  }
  return 4.25;
}

function toLocalDateTimeInputValue(isoString: string): string {
  const d = new Date(isoString);
  if (isNaN(d.getTime())) {
    const fallback = new Date(Date.now() + 12 * 3600 * 1000);
    return toLocalDateTimeInputValue(fallback.toISOString());
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  const yyyy = d.getFullYear();
  const mm = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const hh = pad(d.getHours());
  const min = pad(d.getMinutes());
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
}

function computeDeadlineStatus(deadlineIso: string, nowMs: number) {
  const targetMs = new Date(deadlineIso).getTime();
  if (isNaN(targetMs)) {
    return {
      isExpired: false,
      isWithin24Hours: false,
      remainingMs: 0,
      hoursRemaining: 0,
      minutesRemaining: 0,
      formattedRemaining: 'Belum diatur',
    };
  }
  const diffMs = targetMs - nowMs;
  if (diffMs <= 0) {
    return {
      isExpired: true,
      isWithin24Hours: false,
      remainingMs: 0,
      hoursRemaining: 0,
      minutesRemaining: 0,
      formattedRemaining: 'Batas Waktu Berakhir',
    };
  }
  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  const totalHoursFloat = Number((diffMs / 3600000).toFixed(1));
  const isWithin24Hours = diffMs > 0 && diffMs <= 24 * 60 * 60 * 1000;

  const formattedRemaining =
    days > 0
      ? `${days} hari ${hours} jam ${minutes} mnt`
      : `${hours} jam ${minutes} menit`;

  return {
    isExpired: false,
    isWithin24Hours,
    remainingMs: diffMs,
    hoursRemaining: totalHoursFloat,
    minutesRemaining: totalMinutes,
    formattedRemaining,
  };
}

// Supplemental pipeline records so all 5 funnel stages (Drafting, Submitted, Shortlisted, Won, Lost) are represented
const SUPPLEMENTAL_PIPELINE_ITEMS: Array<{
  id: string;
  title: string;
  clientName: string;
  category: string;
  stage: ProposalPipelineStage;
  valueBillion: number;
  hoursFromNow: number;
}> = [
  {
    id: 'pipe-supp-shortlisted-1',
    title: 'PROPOSAL TENDER JARINGAN FIBER OPTIK & SD-WAN KAWASAN INDUSTRI',
    clientName: 'PT Kawasan Industri Terpadu Nusantara',
    category: 'Procurement Tender (LPSE / BUMN)',
    stage: 'Shortlisted',
    valueBillion: 6.4,
    hoursFromNow: 16, // Within 24h!
  },
  {
    id: 'pipe-supp-won-1',
    title: 'PROPOSAL IMPLEMENTASI DATA WAREHOUSE & ANALITIK KEUANGAN',
    clientName: 'PT Asuransi Jiwa Nasional (Persero)',
    category: 'IT & Managed Services',
    stage: 'Won',
    valueBillion: 5.2,
    hoursFromNow: 120,
  },
  {
    id: 'pipe-supp-won-2',
    title: 'PROPOSAL KEMITRAAN SUPPLY CHAIN & LOGISTIK FARMASI NASIONAL',
    clientName: 'PT BioFarma Logistik Medika',
    category: 'B2B Partnership',
    stage: 'Won',
    valueBillion: 7.8,
    hoursFromNow: 168,
  },
  {
    id: 'pipe-supp-lost-1',
    title: 'PROPOSAL PENGADAAN PERANGKAT HARDWARE SERVER GENERASI IV',
    clientName: 'PT Manufaktur Baja Perkasa',
    category: 'Commercial Offer',
    stage: 'Lost',
    valueBillion: 2.9,
    hoursFromNow: -48,
  },
];

export const ProposalPipelineFunnelAndDeadlines: React.FC<
  ProposalPipelineFunnelAndDeadlinesProps
> = ({ proposals, activeProposal, onSelectProposal, onNotify }) => {
  const STORAGE_KEY = 'klausa_proposal_pipeline_meta_v1';

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [selectedFunnelStageFilter, setSelectedFunnelStageFilter] = useState<
    ProposalPipelineStage | 'ALL'
  >('ALL');

  // Map of proposalId -> { stage, submissionDeadlineIso }
  const [pipelineMetaMap, setPipelineMetaMap] = useState<
    Record<string, { stage: ProposalPipelineStage; submissionDeadlineIso: string }>
  >(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
    const baseNow = Date.now();
    const initialMap: Record<
      string,
      { stage: ProposalPipelineStage; submissionDeadlineIso: string }
    > = {};
    proposals.forEach((p, idx) => {
      const defaultStages: ProposalPipelineStage[] = [
        'Drafting',
        'Submitted',
        'Shortlisted',
        'Won',
      ];
      // First proposal defaults to 14 hours from now (< 24h), second to 48 hours
      const offsetHours = idx === 0 ? 14 : idx === 1 ? 48 : 72;
      initialMap[p.id] = {
        stage: defaultStages[idx % defaultStages.length],
        submissionDeadlineIso: new Date(baseNow + offsetHours * 3600 * 1000).toISOString(),
      };
    });
    SUPPLEMENTAL_PIPELINE_ITEMS.forEach((supp) => {
      initialMap[supp.id] = {
        stage: supp.stage,
        submissionDeadlineIso: new Date(
          baseNow + supp.hoursFromNow * 3600 * 1000
        ).toISOString(),
      };
    });
    return initialMap;
  });

  // Ensure any newly created proposal in `proposals` has metadata
  useEffect(() => {
    setPipelineMetaMap((prev) => {
      let changed = false;
      const next = { ...prev };
      proposals.forEach((p, idx) => {
        if (!next[p.id]) {
          changed = true;
          next[p.id] = {
            stage: idx === 0 ? 'Drafting' : 'Submitted',
            submissionDeadlineIso: new Date(Date.now() + 18 * 3600 * 1000).toISOString(),
          };
        }
      });
      if (changed) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
      }
      return changed ? next : prev;
    });
  }, [proposals]);

  const activeProposalMeta = pipelineMetaMap[activeProposal.id] || {
    stage: 'Drafting' as ProposalPipelineStage,
    submissionDeadlineIso: new Date(Date.now() + 14 * 3600 * 1000).toISOString(),
  };

  // Controlled datetime-local input for setting the active proposal's submission deadline
  const [deadlineInputVal, setDeadlineInputVal] = useState<string>(() =>
    toLocalDateTimeInputValue(activeProposalMeta.submissionDeadlineIso)
  );

  useEffect(() => {
    setDeadlineInputVal(toLocalDateTimeInputValue(activeProposalMeta.submissionDeadlineIso));
  }, [activeProposal.id, activeProposalMeta.submissionDeadlineIso]);

  // Toast notifications specifically for < 24h submission deadlines
  const [deadlineToasts, setDeadlineToasts] = useState<DeadlineToastItem[]>([]);

  // Real-time clock tick every 15 seconds to keep countdowns fresh
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 15000);
    return () => window.clearInterval(timer);
  }, []);

  const triggerDeadlineToastIfWithin24h = (
    proposalId: string,
    proposalTitle: string,
    deadlineIso: string,
    notifyGlobal = true
  ) => {
    const status = computeDeadlineStatus(deadlineIso, Date.now());
    if (status.isWithin24Hours) {
      const msg = `⚠️ Peringatan Batas Waktu Tender (< 24 Jam): "${proposalTitle}" jatuh tempo dalam ${status.formattedRemaining} (${status.hoursRemaining} jam lagi)! Segera finalisasi & submit dokumen.`;
      const newToast: DeadlineToastItem = {
        id: `dl-toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        proposalId,
        proposalTitle,
        deadlineIso,
        remainingText: status.formattedRemaining,
        hoursRemaining: status.hoursRemaining,
        message: msg,
        triggeredAt: new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
      };
      setDeadlineToasts((prev) => [newToast, ...prev.slice(0, 1)]);
      if (notifyGlobal) {
        onNotify?.(msg);
      }
      return true;
    }
    return false;
  };

  // Initial check on mount so any active proposal already within 24 hours surfaces a toast notification banner without spamming global overlay
  const initialCheckDoneRef = useRef(false);
  useEffect(() => {
    if (initialCheckDoneRef.current) return;
    initialCheckDoneRef.current = true;
    const status = computeDeadlineStatus(
      activeProposalMeta.submissionDeadlineIso,
      Date.now()
    );
    if (status.isWithin24Hours) {
      triggerDeadlineToastIfWithin24h(
        activeProposal.id,
        activeProposal.title,
        activeProposalMeta.submissionDeadlineIso,
        false
      );
    }
  }, []);

  // Combine user's real proposals + supplemental pipeline items for a complete 5-stage funnel
  const allPipelineEntries = useMemo(() => {
    const dynamicEntries = proposals.map((p) => {
      const meta = pipelineMetaMap[p.id] || {
        stage: 'Drafting' as ProposalPipelineStage,
        submissionDeadlineIso: new Date(Date.now() + 14 * 3600 * 1000).toISOString(),
      };
      return {
        id: p.id,
        title: p.title,
        clientName: p.partyTwo?.name || 'Panitia Pengadaan / Klien',
        category: p.category,
        stage: meta.stage,
        submissionDeadlineIso: meta.submissionDeadlineIso,
        valueBillion: extractBillionsFromProposal(p),
        isUserProposal: true,
      };
    });

    const suppEntries = SUPPLEMENTAL_PIPELINE_ITEMS.map((s) => {
      const meta = pipelineMetaMap[s.id] || {
        stage: s.stage,
        submissionDeadlineIso: new Date(
          Date.now() + s.hoursFromNow * 3600 * 1000
        ).toISOString(),
      };
      return {
        id: s.id,
        title: s.title,
        clientName: s.clientName,
        category: s.category,
        stage: meta.stage,
        submissionDeadlineIso: meta.submissionDeadlineIso,
        valueBillion: s.valueBillion,
        isUserProposal: false,
      };
    });

    return [...dynamicEntries, ...suppEntries];
  }, [proposals, pipelineMetaMap]);

  // Compute funnel metrics per stage
  const funnelStageSummary = useMemo(() => {
    const totalCount = Math.max(1, allPipelineEntries.length);
    return PIPELINE_STAGE_CONFIG.map((cfg) => {
      const items = allPipelineEntries.filter((e) => e.stage === cfg.stage);
      const count = items.length;
      const totalValueBillion = Number(
        items.reduce((acc, item) => acc + item.valueBillion, 0).toFixed(2)
      );
      const sharePct = Math.round((count / totalCount) * 100);
      return {
        ...cfg,
        count,
        totalValueBillion,
        sharePct,
        items,
      };
    });
  }, [allPipelineEntries]);

  // D3.js Funnel SVG rendering
  const funnelSvgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!funnelSvgRef.current) return;
    const svg = d3.select(funnelSvgRef.current);
    svg.selectAll('*').remove();

    const width = 520;
    const height = 270;
    const stageHeight = 46;
    const gap = 6;

    const maxWidth = 440;
    const minWidth = 170;

    funnelStageSummary.forEach((st, idx) => {
      // Progressive funnel narrowing from top to bottom
      const topRatio = 1 - idx * 0.14;
      const bottomRatio = 1 - (idx + 1) * 0.14;
      const topW = Math.max(minWidth, maxWidth * topRatio);
      const bottomW = Math.max(minWidth - 20, maxWidth * bottomRatio);

      const yTop = 10 + idx * (stageHeight + gap);
      const yBottom = yTop + stageHeight;
      const centerX = width / 2;

      const x1 = centerX - topW / 2;
      const x2 = centerX + topW / 2;
      const x3 = centerX + bottomW / 2;
      const x4 = centerX - bottomW / 2;

      const isSelected =
        selectedFunnelStageFilter === 'ALL' || selectedFunnelStageFilter === st.stage;

      const group = svg
        .append('g')
        .attr('class', 'cursor-pointer')
        .attr('data-testid', `funnel-svg-stage-${st.stage}`)
        .style('opacity', isSelected ? 1 : 0.45)
        .on('click', () => {
          setSelectedFunnelStageFilter((prev) =>
            prev === st.stage ? 'ALL' : st.stage
          );
        });

      const polygonPoints = `${x1},${yTop} ${x2},${yTop} ${x3},${yBottom} ${x4},${yBottom}`;

      group
        .append('polygon')
        .attr('points', polygonPoints)
        .attr('fill', st.color)
        .attr('stroke', '#FFFFFF')
        .attr('stroke-width', 2)
        .attr('rx', 6);

      // Stage Title & Count inside Trapezoid
      group
        .append('text')
        .attr('x', centerX)
        .attr('y', yTop + 19)
        .attr('text-anchor', 'middle')
        .attr('fill', '#FFFFFF')
        .style('font-size', '11.5px')
        .style('font-weight', '700')
        .style('font-family', 'JetBrains Mono, monospace')
        .text(`${st.label.toUpperCase()} (${st.indonesianLabel}) — ${st.count} Proposal`);

      // Value & Percentage share inside Trapezoid
      group
        .append('text')
        .attr('x', centerX)
        .attr('y', yTop + 35)
        .attr('text-anchor', 'middle')
        .attr('fill', '#F8FAFC')
        .style('font-size', '10.5px')
        .style('font-weight', '600')
        .text(`Nilai Pipeline: Rp ${st.totalValueBillion.toFixed(2)} Miliar · Porsi ${st.sharePct}%`);
    });
  }, [funnelStageSummary, selectedFunnelStageFilter]);

  const handleUpdateProposalStage = (
    proposalId: string,
    newStage: ProposalPipelineStage,
    proposalTitle: string
  ) => {
    setPipelineMetaMap((prev) => {
      const existing = prev[proposalId] || {
        stage: 'Drafting',
        submissionDeadlineIso: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
      };
      const updated = {
        ...prev,
        [proposalId]: {
          ...existing,
          stage: newStage,
        },
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });

    onNotify?.(
      `Status pipeline proposal "${proposalTitle}" diperbarui ke tahap "${newStage}".`
    );
  };

  const handleSaveSubmissionDeadline = (
    proposalId: string,
    proposalTitle: string,
    rawInputDateString: string
  ) => {
    const parsedDate = new Date(rawInputDateString);
    if (isNaN(parsedDate.getTime())) {
      onNotify?.('Format tanggal dan waktu batas pengumpulan tender tidak valid.');
      return;
    }

    const isoStr = parsedDate.toISOString();
    setPipelineMetaMap((prev) => {
      const existing = prev[proposalId] || {
        stage: 'Drafting' as ProposalPipelineStage,
        submissionDeadlineIso: isoStr,
      };
      const updated = {
        ...prev,
        [proposalId]: {
          ...existing,
          submissionDeadlineIso: isoStr,
        },
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });

    setNowMs(Date.now());
    const triggered24h = triggerDeadlineToastIfWithin24h(
      proposalId,
      proposalTitle,
      isoStr
    );

    if (!triggered24h) {
      const status = computeDeadlineStatus(isoStr, Date.now());
      onNotify?.(
        `Batas waktu pengumpulan (Submission Deadline) untuk "${proposalTitle}" berhasil disimpan (${status.formattedRemaining}).`
      );
    }
  };

  const handleSetQuickDeadlineHoursFromNow = (hoursFromNow: number) => {
    const targetDate = new Date(Date.now() + hoursFromNow * 3600 * 1000);
    const localInputStr = toLocalDateTimeInputValue(targetDate.toISOString());
    setDeadlineInputVal(localInputStr);
    handleSaveSubmissionDeadline(
      activeProposal.id,
      activeProposal.title,
      localInputStr
    );
  };

  const activeDeadlineStatus = computeDeadlineStatus(
    activeProposalMeta.submissionDeadlineIso,
    nowMs
  );

  const urgentProposalsUnder24h = allPipelineEntries.filter((entry) => {
    if (entry.stage === 'Won' || entry.stage === 'Lost') return false;
    return computeDeadlineStatus(entry.submissionDeadlineIso, nowMs).isWithin24Hours;
  });

  const filteredPipelineItems = allPipelineEntries.filter(
    (item) =>
      selectedFunnelStageFilter === 'ALL' || item.stage === selectedFunnelStageFilter
  );

  return (
    <section
      id="proposal-pipeline-funnel-and-deadlines-section"
      data-testid="proposal-pipeline-funnel-and-deadlines-section"
      className="bg-white border border-[#D6D0C4] rounded-xl shadow-xs overflow-hidden"
    >
      {/* URGENT DEADLINE TOAST NOTIFICATIONS (< 24 HOURS) */}
      {deadlineToasts.length > 0 && (
        <div
          data-testid="proposal-deadline-toast-container"
          className="no-print px-5 pt-4 bg-[#18181B] border-b border-amber-400/40 space-y-2"
        >
          {deadlineToasts.map((toast) => (
            <div
              key={toast.id}
              role="alert"
              data-testid="proposal-deadline-toast-notification"
              className="p-3.5 rounded-xl bg-[#18181B] text-white border-2 border-amber-400 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="p-2 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-300 shrink-0 mt-0.5">
                  <BellRing className="w-4 h-4 animate-bounce" />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-code font-bold uppercase tracking-wider bg-amber-400 text-[#18181B]">
                      DEADLINE TENDER &lt; 24 JAM
                    </span>
                    <span className="text-[10px] font-code text-slate-400">
                      Notifikasi Toast · {toast.triggeredAt}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-white truncate">
                    {toast.proposalTitle}
                  </div>
                  <p className="text-[11.5px] text-amber-200 leading-snug">
                    Batas waktu submit kurang dari 24 jam! Sisa waktu aktif:{' '}
                    <strong className="underline">{toast.remainingText}</strong> (
                    {toast.hoursRemaining} jam lagi).
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onSelectProposal(toast.proposalId);
                    setDeadlineToasts((prev) =>
                      prev.filter((t) => t.id !== toast.id)
                    );
                  }}
                  className="px-2.5 py-1.5 rounded text-[10.5px] font-semibold bg-amber-400 text-[#18181B] hover:bg-amber-300 cursor-pointer"
                >
                  Buka &amp; Finalisasi Proposal
                </button>
                <button
                  type="button"
                  data-testid="dismiss-deadline-toast-btn"
                  onClick={() =>
                    setDeadlineToasts((prev) => prev.filter((t) => t.id !== toast.id))
                  }
                  className="px-2.5 py-1.5 rounded text-[10.5px] font-medium text-slate-300 hover:text-white bg-white/10 cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* HEADER BAR */}
      <div className="px-5 py-4 bg-gradient-to-r from-[#18181B] via-[#1E3A8A] to-[#1E293B] text-white flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-code font-bold uppercase tracking-wider bg-blue-400/20 text-blue-200 border border-blue-300/30 mb-1">
            <Filter className="w-3 h-3 text-amber-300" />
            <span>PROPOSAL PIPELINE FUNNEL &amp; TENDER SUBMISSION DEADLINE ALERT</span>
          </div>
          <h2 className="text-base sm:text-lg font-legal font-bold tracking-tight text-white">
            Visualisasi Proposal Pipeline Funnel (Drafting → Submitted → Shortlisted → Won / Lost) &amp; Pengingat Batas Waktu (&lt; 24 Jam)
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Pantau tahapan setiap proposal aktif di dalam <strong>Pipeline Funnel</strong> dan atur <strong>Submission Deadline</strong> tender dengan peringatan otomatis (Toast Notification) saat tenggat kurang dari 24 jam.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="px-3 py-1.5 rounded-md bg-amber-400/20 border border-amber-300/40 text-xs text-amber-200 font-code flex items-center gap-1.5">
            <BellRing className="w-3.5 h-3.5 text-amber-300" />
            <span>
              <strong>{urgentProposalsUnder24h.length} Proposal</strong> Deadline &lt; 24 Jam
            </span>
          </div>
        </div>
      </div>

      <div className="p-5 space-y-6">
        {/* TOP ROW: SUBMISSION DEADLINE SETTER FOR ACTIVE TENDER PROPOSAL + <24H ALERT TRIGGER */}
        <div
          id="tender-submission-deadline-manager"
          data-testid="tender-submission-deadline-manager"
          className={`p-4 rounded-xl border-2 transition-colors ${
            activeDeadlineStatus.isWithin24Hours
              ? 'bg-amber-50/70 border-amber-400'
              : activeDeadlineStatus.isExpired
              ? 'bg-red-50/70 border-red-300'
              : 'bg-[#EFF6FF]/60 border-[#93C5FD]'
          }`}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[10.5px] font-code font-bold uppercase bg-[#18181B] text-white">
                  <CalendarClock className="w-3.5 h-3.5 text-amber-300" />
                  <span>PENGATURAN BATAS WAKTU SUBMIT TENDER (SUBMISSION DEADLINE)</span>
                </span>
                <span
                  data-testid="active-proposal-current-stage-badge"
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[10.5px] font-code font-bold bg-[#1E3A8A] text-white"
                >
                  Tahap Saat Ini: {activeProposalMeta.stage}
                </span>
                {activeDeadlineStatus.isWithin24Hours && (
                  <span
                    data-testid="deadline-within-24h-badge"
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[10.5px] font-code font-bold bg-amber-500 text-[#18181B] animate-pulse"
                  >
                    <AlertTriangle className="w-3 h-3" />
                    <span>URGENT: KURANG DARI 24 JAM ({activeDeadlineStatus.formattedRemaining})</span>
                  </span>
                )}
              </div>

              <div className="text-sm font-legal font-bold text-[#18181B]">
                Proposal Aktif: {activeProposal.title}
              </div>
              <p className="text-xs text-[#57534E]">
                Atur jadwal batas akhir pemasukan dokumen penawaran tender. Sistem otomatis memicu{' '}
                <strong>Toast Notification</strong> apabila batas waktu yang ditetapkan berada dalam{' '}
                <strong>&le; 24 jam ke depan</strong>.
              </p>
            </div>

            {/* Date-Time Picker + Quick <24h Preset Triggers */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
              <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-[#D6D0C4]">
                <Clock className="w-4 h-4 text-[#1E3A8A] shrink-0" />
                <input
                  type="datetime-local"
                  id="proposal-deadline-datetime-input"
                  data-testid="proposal-deadline-datetime-input"
                  aria-label="Tanggal dan Waktu Batas Pengumpulan Proposal"
                  value={deadlineInputVal}
                  onChange={(e) => setDeadlineInputVal(e.target.value)}
                  className="text-xs font-code font-semibold text-[#18181B] bg-transparent focus:outline-none"
                />
              </div>

              <button
                type="button"
                data-testid="save-proposal-deadline-btn"
                onClick={() =>
                  handleSaveSubmissionDeadline(
                    activeProposal.id,
                    activeProposal.title,
                    deadlineInputVal
                  )
                }
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-lg shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
              >
                <BellRing className="w-3.5 h-3.5 text-amber-300" />
                <span>Simpan Batas Waktu</span>
              </button>
            </div>
          </div>

          {/* Quick Deadline Presets & Stage Switcher for Active Proposal */}
          <div className="mt-3 pt-3 border-t border-[#D6D0C4]/70 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-[#18181B] mr-1">
                Uji Cepat Batas Waktu Tender:
              </span>
              <button
                type="button"
                data-testid="preset-deadline-6h-btn"
                onClick={() => handleSetQuickDeadlineHoursFromNow(6)}
                className="px-2.5 py-1 rounded text-[11px] font-semibold bg-amber-500 hover:bg-amber-600 text-[#18181B] transition-colors cursor-pointer"
              >
                ⚡ Set 6 Jam Lagi (&lt; 24 Jam · Picu Toast)
              </button>
              <button
                type="button"
                data-testid="preset-deadline-18h-btn"
                onClick={() => handleSetQuickDeadlineHoursFromNow(18)}
                className="px-2.5 py-1 rounded text-[11px] font-semibold bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-400 transition-colors cursor-pointer"
              >
                ⚡ Set 18 Jam Lagi (&lt; 24 Jam · Picu Toast)
              </button>
              <button
                type="button"
                data-testid="preset-deadline-72h-btn"
                onClick={() => handleSetQuickDeadlineHoursFromNow(72)}
                className="px-2.5 py-1 rounded text-[11px] font-medium bg-white hover:bg-[#FAF9F6] text-[#3F3F46] border border-[#D6D0C4] transition-colors cursor-pointer"
              >
                📅 Set 3 Hari Lagi (Aman &gt; 24 Jam)
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-[#18181B] mr-1">
                Ubah Tahap Proposal Aktif:
              </span>
              {PIPELINE_STAGE_CONFIG.map((st) => {
                const isCurrent = activeProposalMeta.stage === st.stage;
                return (
                  <button
                    key={st.stage}
                    type="button"
                    data-testid={`set-active-proposal-stage-${st.stage}`}
                    onClick={() =>
                      handleUpdateProposalStage(
                        activeProposal.id,
                        st.stage,
                        activeProposal.title
                      )
                    }
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold border transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-[#18181B] text-white border-[#18181B]'
                        : 'bg-white text-[#57534E] border-[#D6D0C4] hover:text-[#18181B]'
                    }`}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* SECOND ROW: VISUAL PROPOSAL PIPELINE FUNNEL (D3 SVG + STAGE CARDS) & PIPELINE BOARD */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT 5 COLS: D3.JS VISUAL FUNNEL & STAGE BREAKDOWN */}
          <div className="lg:col-span-5 bg-[#FAF9F6] border border-[#E5E0D8] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-code font-bold uppercase text-[#1E3A8A]">
                  VISUALISASI CORONG PIPELINE (D3.JS FUNNEL)
                </span>
                <h3 className="text-sm font-legal font-bold text-[#18181B]">
                  Proposal Pipeline Funnel ({allPipelineEntries.length} Proposal Aktif)
                </h3>
              </div>
              {selectedFunnelStageFilter !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => setSelectedFunnelStageFilter('ALL')}
                  className="px-2 py-0.5 text-[10.5px] font-code font-semibold text-[#1E3A8A] bg-white border border-[#BFDBFE] rounded cursor-pointer"
                >
                  Reset Filter ({selectedFunnelStageFilter})
                </button>
              )}
            </div>

            <div className="w-full flex justify-center bg-white border border-[#E5E0D8] rounded-lg p-2">
              <svg
                ref={funnelSvgRef}
                id="proposal-pipeline-funnel-svg"
                data-testid="proposal-pipeline-funnel-svg"
                viewBox="0 0 520 270"
                className="w-full max-w-[520px] h-auto"
              />
            </div>

            {/* 5 Stage Filter Pills */}
            <div
              data-testid="pipeline-funnel-stage-cards"
              className="grid grid-cols-5 gap-1.5 pt-1"
            >
              {funnelStageSummary.map((st) => {
                const isSelected = selectedFunnelStageFilter === st.stage;
                return (
                  <button
                    key={st.stage}
                    type="button"
                    data-testid={`funnel-stage-filter-btn-${st.stage}`}
                    onClick={() =>
                      setSelectedFunnelStageFilter((prev) =>
                        prev === st.stage ? 'ALL' : st.stage
                      )
                    }
                    className={`p-2 rounded-lg border text-center transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#18181B] text-white border-[#18181B] shadow-xs'
                        : `${st.bgLight} ${st.borderLight} ${st.textColor} hover:opacity-90`
                    }`}
                  >
                    <div className="text-[10px] font-code font-bold uppercase truncate">
                      {st.label}
                    </div>
                    <div className="text-sm font-bold font-code mt-0.5">{st.count}</div>
                    <div className="text-[9.5px] font-code opacity-80 truncate">
                      Rp {st.totalValueBillion}M
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT 7 COLS: ACTIVE PROPOSALS IN PIPELINE WITH STAGE SELECTOR & LIVE DEADLINE COUNTDOWN */}
          <div className="lg:col-span-7 bg-[#FAF9F6] border border-[#E5E0D8] rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-code font-bold uppercase text-[#1E3A8A]">
                  DAFTAR PROPOSAL DALAM PIPELINE &amp; STATUS TENGGAT WAKTU
                </span>
                <h3 className="text-sm font-legal font-bold text-[#18181B]">
                  Manajemen Tahapan Proposal (Drafting, Submitted, Shortlisted, Won, Lost)
                </h3>
              </div>
              <span className="text-[11px] font-code text-[#57534E]">
                Menampilkan {filteredPipelineItems.length} dari {allPipelineEntries.length} proposal
              </span>
            </div>

            <div
              data-testid="pipeline-funnel-proposals-list"
              className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1"
            >
              {filteredPipelineItems.map((entry) => {
                const dlStatus = computeDeadlineStatus(entry.submissionDeadlineIso, nowMs);
                const stageCfg =
                  PIPELINE_STAGE_CONFIG.find((c) => c.stage === entry.stage) ||
                  PIPELINE_STAGE_CONFIG[0];
                const isCurrentActive = entry.id === activeProposal.id;

                return (
                  <div
                    key={entry.id}
                    data-testid={`pipeline-proposal-row-${entry.id}`}
                    className={`p-3 rounded-lg border transition-all ${
                      isCurrentActive
                        ? 'bg-[#EFF6FF] border-[#1E3A8A]'
                        : 'bg-white border-[#E5E0D8] hover:border-[#93C5FD]'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-code font-bold border ${stageCfg.bgLight} ${stageCfg.borderLight} ${stageCfg.textColor}`}
                          >
                            {stageCfg.label} · {stageCfg.indonesianLabel}
                          </span>
                          <span className="text-[10.5px] font-code font-semibold text-[#1E3A8A] bg-[#EFF6FF] px-2 py-0.5 rounded border border-[#BFDBFE]">
                            Rp {entry.valueBillion.toFixed(2)} Miliar
                          </span>
                          {dlStatus.isWithin24Hours &&
                            entry.stage !== 'Won' &&
                            entry.stage !== 'Lost' && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-code font-bold bg-amber-500 text-[#18181B]">
                                <AlertTriangle className="w-3 h-3" />
                                <span>&lt; 24 Jam ({dlStatus.formattedRemaining})</span>
                              </span>
                            )}
                        </div>

                        <div
                          onClick={() => {
                            if (entry.isUserProposal) {
                              onSelectProposal(entry.id);
                            }
                          }}
                          className={`text-xs font-bold text-[#18181B] truncate ${
                            entry.isUserProposal ? 'hover:text-[#1E3A8A] cursor-pointer' : ''
                          }`}
                        >
                          {entry.title}
                        </div>
                        <div className="text-[11px] text-[#57534E] truncate">
                          Klien/Tujuan: {entry.clientName} · Batas Waktu:{' '}
                          <span className="font-code font-semibold">
                            {dlStatus.formattedRemaining}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          aria-label={`Tahap pipeline untuk ${entry.title}`}
                          data-testid={`proposal-stage-select-${entry.id}`}
                          value={entry.stage}
                          onChange={(e) =>
                            handleUpdateProposalStage(
                              entry.id,
                              e.target.value as ProposalPipelineStage,
                              entry.title
                            )
                          }
                          className="text-xs font-semibold text-[#18181B] bg-[#FAF9F6] border border-[#D6D0C4] rounded px-2 py-1 focus:outline-none focus:border-[#1E3A8A] cursor-pointer"
                        >
                          {PIPELINE_STAGE_CONFIG.map((opt) => (
                            <option key={opt.stage} value={opt.stage}>
                              {opt.label} ({opt.indonesianLabel})
                            </option>
                          ))}
                        </select>

                        {entry.isUserProposal && (
                          <button
                            type="button"
                            onClick={() => onSelectProposal(entry.id)}
                            className="px-2.5 py-1 text-[11px] font-semibold text-[#1E3A8A] bg-white hover:bg-[#EFF6FF] border border-[#93C5FD] rounded cursor-pointer"
                          >
                            Pilih
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
