import React, { useState, useMemo, useRef, useEffect } from 'react';
import * as d3 from 'd3';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Cell,
} from 'recharts';
import {
  TrendingUp,
  Award,
  Briefcase,
  Eye,
  Clock,
  CheckCircle2,
  BarChart3,
  RefreshCw,
  FileText,
  Layers,
  ArrowUpRight,
} from 'lucide-react';
import { LegalDocument } from '../types/legal';

export interface ProposalSuccessMetricsDashboardProps {
  proposals: LegalDocument[];
  activeProposal: LegalDocument;
  onSelectProposal?: (proposalId: string) => void;
  onNotify?: (msg: string) => void;
}

export type MetricsTimeframe = '6m' | 'ytd' | '12m';

interface MonthlyWinRatePoint {
  month: string;
  winRatePct: number;
  pipelineValueBillion: number;
  wonValueBillion: number;
  submittedCount: number;
  wonCount: number;
}

interface PipelineCategoryMetric {
  category: string;
  shortLabel: string;
  pipelineValueBillion: number;
  winRatePct: number;
  proposalCount: number;
  avgEngagementScore: number;
  color: string;
}

interface SectionEngagementItem {
  sectionCode: string;
  sectionTitle: string;
  viewsCount: number;
  avgReadSeconds: number;
  completionRatePct: number;
  reviewerComments: number;
}

function parseRupiahToBillions(rawText: string): number {
  const cleaned = rawText.replace(/\s+/g, ' ');
  const miliarMatch = cleaned.match(/Rp\.?\s*([\d.,]+)\s*miliar/i);
  if (miliarMatch) {
    const val = parseFloat(miliarMatch[1].replace(/\./g, '').replace(',', '.'));
    if (!isNaN(val) && val > 0) return val;
  }
  const numericMatch = cleaned.match(/Rp\.?\s*([\d.]+)/i);
  if (numericMatch) {
    const digits = numericMatch[1].replace(/\./g, '');
    const num = parseFloat(digits);
    if (!isNaN(num) && num > 1_000_000) {
      return Number((num / 1_000_000_000).toFixed(2));
    }
  }
  return 3.25;
}

const BASE_MONTHLY_DATA: MonthlyWinRatePoint[] = [
  {
    month: 'Nov 25',
    winRatePct: 58,
    pipelineValueBillion: 24.5,
    wonValueBillion: 14.2,
    submittedCount: 12,
    wonCount: 7,
  },
  {
    month: 'Des 25',
    winRatePct: 62,
    pipelineValueBillion: 31.0,
    wonValueBillion: 19.2,
    submittedCount: 13,
    wonCount: 8,
  },
  {
    month: 'Jan 26',
    winRatePct: 60,
    pipelineValueBillion: 22.8,
    wonValueBillion: 13.7,
    submittedCount: 10,
    wonCount: 6,
  },
  {
    month: 'Feb 26',
    winRatePct: 64,
    pipelineValueBillion: 27.4,
    wonValueBillion: 17.5,
    submittedCount: 11,
    wonCount: 7,
  },
  {
    month: 'Mar 26',
    winRatePct: 67,
    pipelineValueBillion: 34.2,
    wonValueBillion: 22.9,
    submittedCount: 15,
    wonCount: 10,
  },
  {
    month: 'Apr 26',
    winRatePct: 65,
    pipelineValueBillion: 29.8,
    wonValueBillion: 19.4,
    submittedCount: 14,
    wonCount: 9,
  },
  {
    month: 'Mei 26',
    winRatePct: 69,
    pipelineValueBillion: 38.6,
    wonValueBillion: 26.6,
    submittedCount: 16,
    wonCount: 11,
  },
  {
    month: 'Jun 26',
    winRatePct: 71,
    pipelineValueBillion: 41.2,
    wonValueBillion: 29.3,
    submittedCount: 17,
    wonCount: 12,
  },
  {
    month: 'Jul 26',
    winRatePct: 68,
    pipelineValueBillion: 36.5,
    wonValueBillion: 24.8,
    submittedCount: 16,
    wonCount: 11,
  },
  {
    month: 'Agu 26',
    winRatePct: 72,
    pipelineValueBillion: 44.0,
    wonValueBillion: 31.7,
    submittedCount: 18,
    wonCount: 13,
  },
  {
    month: 'Sep 26',
    winRatePct: 74,
    pipelineValueBillion: 47.8,
    wonValueBillion: 35.4,
    submittedCount: 19,
    wonCount: 14,
  },
  {
    month: 'Okt 26',
    winRatePct: 76,
    pipelineValueBillion: 52.4,
    wonValueBillion: 39.8,
    submittedCount: 21,
    wonCount: 16,
  },
];

export const ProposalSuccessMetricsDashboard: React.FC<
  ProposalSuccessMetricsDashboardProps
> = ({ proposals, activeProposal, onNotify }) => {
  const [timeframe, setTimeframe] = useState<MetricsTimeframe>('6m');
  const [engagementBoostCount, setEngagementBoostCount] = useState<number>(0);
  const [selectedMetricTab, setSelectedMetricTab] = useState<
    'overview' | 'pipeline_breakdown' | 'document_engagement'
  >('overview');

  const d3EngagementSvgRef = useRef<SVGSVGElement | null>(null);
  const d3WinGaugeSvgRef = useRef<SVGSVGElement | null>(null);

  // Calculate active pipeline value from all proposals in workspace + historical pipeline
  const workspaceProposalsStats = useMemo(() => {
    let activeWorkspaceBillion = 0;
    const perProposalValues: { id: string; title: string; category: string; valueBillion: number }[] =
      [];

    proposals.forEach((doc) => {
      const safeVars = Array.isArray(doc.variables) ? doc.variables : [];
      const safeClauses = Array.isArray(doc.clauses) ? doc.clauses : [];
      const rabVar = safeVars.find((v) =>
        /nilai|rab|harga|investasi|target/i.test(v.key)
      );
      const textToScan = rabVar
        ? rabVar.value
        : safeClauses.map((c) => (Array.isArray(c.content) ? c.content : []).join(' ')).join(' ');
      const valB = parseRupiahToBillions(textToScan);
      activeWorkspaceBillion += valB;
      perProposalValues.push({
        id: doc.id,
        title: doc.title,
        category: doc.category,
        valueBillion: valB,
      });
    });

    return {
      activeWorkspaceBillion: Number(activeWorkspaceBillion.toFixed(2)),
      perProposalValues,
    };
  }, [proposals]);

  // Filtered monthly trend data based on timeframe
  const monthlyTrendData = useMemo(() => {
    const sliceCount = timeframe === '6m' ? 6 : timeframe === 'ytd' ? 10 : 12;
    const sliced = BASE_MONTHLY_DATA.slice(-sliceCount);
    return sliced.map((item, idx) => {
      if (idx === sliced.length - 1) {
        const extraBillion = Number(
          (workspaceProposalsStats.activeWorkspaceBillion * 0.35 + engagementBoostCount * 1.4).toFixed(
            1
          )
        );
        const boostedWinRate = Math.min(92, item.winRatePct + engagementBoostCount * 2);
        return {
          ...item,
          winRatePct: boostedWinRate,
          pipelineValueBillion: Number((item.pipelineValueBillion + extraBillion).toFixed(1)),
          wonValueBillion: Number(
            ((item.pipelineValueBillion + extraBillion) * (boostedWinRate / 100)).toFixed(1)
          ),
          submittedCount: item.submittedCount + proposals.length,
        };
      }
      return item;
    });
  }, [timeframe, workspaceProposalsStats.activeWorkspaceBillion, engagementBoostCount, proposals.length]);

  // Overall summary KPIs
  const summaryKpis = useMemo(() => {
    const totalPipelineBillion = Number(
      (
        workspaceProposalsStats.activeWorkspaceBillion +
        38.4 +
        engagementBoostCount * 2.15
      ).toFixed(2)
    );
    const avgWinRatePct = Number(
      (
        monthlyTrendData.reduce((acc, m) => acc + m.winRatePct, 0) /
        Math.max(1, monthlyTrendData.length)
      ).toFixed(1)
    );
    const totalWonProposals = monthlyTrendData.reduce((acc, m) => acc + m.wonCount, 0);
    const totalSubmittedProposals = monthlyTrendData.reduce(
      (acc, m) => acc + m.submittedCount,
      0
    );
    const totalDocumentViews =
      284 + proposals.length * 29 + activeProposal.clauses.length * 8 + engagementBoostCount * 18;
    const avgReadMinutes = (7.4 + activeProposal.clauses.length * 0.35 + engagementBoostCount * 0.4).toFixed(
      1
    );
    const engagementScore = Math.min(
      99,
      Math.round(86 + activeProposal.clauses.length * 1.2 + engagementBoostCount * 2)
    );

    return {
      totalPipelineBillion,
      avgWinRatePct,
      totalWonProposals,
      totalSubmittedProposals,
      totalDocumentViews,
      avgReadMinutes,
      engagementScore,
    };
  }, [
    workspaceProposalsStats.activeWorkspaceBillion,
    monthlyTrendData,
    proposals.length,
    activeProposal.clauses.length,
    engagementBoostCount,
  ]);

  // Category pipeline breakdown
  const categoryPipelineData: PipelineCategoryMetric[] = useMemo(
    () => [
      {
        category: 'Procurement Tender (LPSE / BUMN)',
        shortLabel: 'Procurement Tender',
        pipelineValueBillion: Number(
          (18.6 + workspaceProposalsStats.activeWorkspaceBillion * 0.35).toFixed(1)
        ),
        winRatePct: Math.min(95, 74 + engagementBoostCount),
        proposalCount: 8 + Math.ceil(proposals.length / 2),
        avgEngagementScore: 92,
        color: '#1E3A8A',
      },
      {
        category: 'B2B Partnership & Distribusi',
        shortLabel: 'B2B Partnership',
        pipelineValueBillion: Number(
          (14.2 + workspaceProposalsStats.activeWorkspaceBillion * 0.28).toFixed(1)
        ),
        winRatePct: Math.min(95, 78 + engagementBoostCount),
        proposalCount: 6 + Math.floor(proposals.length / 2),
        avgEngagementScore: 89,
        color: '#047857',
      },
      {
        category: 'Commercial Offer (RFP / Solusi)',
        shortLabel: 'Commercial Offer',
        pipelineValueBillion: Number(
          (11.4 + workspaceProposalsStats.activeWorkspaceBillion * 0.22).toFixed(1)
        ),
        winRatePct: Math.min(95, 68 + engagementBoostCount),
        proposalCount: 7,
        avgEngagementScore: 86,
        color: '#B45309',
      },
      {
        category: 'Konstruksi, EPC & Infrastruktur',
        shortLabel: 'Konstruksi & EPC',
        pipelineValueBillion: Number(
          (15.8 + workspaceProposalsStats.activeWorkspaceBillion * 0.15).toFixed(1)
        ),
        winRatePct: Math.min(95, 65 + engagementBoostCount),
        proposalCount: 5,
        avgEngagementScore: 90,
        color: '#4338CA',
      },
    ],
    [workspaceProposalsStats.activeWorkspaceBillion, proposals.length, engagementBoostCount]
  );

  // Document Engagement Data per Section of Active Proposal
  const sectionEngagementData: SectionEngagementItem[] = useMemo(() => {
    const safeClauses = Array.isArray(activeProposal.clauses) ? activeProposal.clauses : [];
    const seenCodes = new Set<string>();
    return safeClauses.map((clause, idx) => {
      const isRabOrCommercial = /rab|biaya|harga|komersial|boq|termin|iv/i.test(
        `${clause.number} ${clause.title}`
      );
      const isTechnical = /teknis|metodologi|solusi|ruang lingkup|ii/i.test(
        `${clause.number} ${clause.title}`
      );
      const baseViews = isRabOrCommercial
        ? 96
        : isTechnical
        ? 84
        : Math.max(48, 78 - idx * 5);
      const baseReadSec = isRabOrCommercial
        ? 215
        : isTechnical
        ? 185
        : Math.max(95, 145 - idx * 8);
      const completion = isRabOrCommercial
        ? 96
        : isTechnical
        ? 92
        : Math.min(98, 84 + (idx % 3) * 4);

      const rawCode = clause.number || `BAB ${idx + 1}`;
      const uniqueCode = seenCodes.has(rawCode) ? `${rawCode} (${idx + 1})` : rawCode;
      seenCodes.add(uniqueCode);

      return {
        sectionCode: uniqueCode,
        sectionTitle:
          clause.title.length > 36 ? `${clause.title.slice(0, 36)}...` : clause.title,
        viewsCount:
          baseViews +
          engagementBoostCount * 7 +
          (Array.isArray(clause.content) ? clause.content.length : 1) * 4,
        avgReadSeconds: baseReadSec + engagementBoostCount * 12,
        completionRatePct: Math.min(100, completion + engagementBoostCount * 2),
        reviewerComments: (idx % 2) + 1 + (isRabOrCommercial ? 2 : 0),
      };
    });
  }, [activeProposal.clauses, engagementBoostCount]);

  // Render D3 Win-Rate Gauge Arc in KPI Card
  useEffect(() => {
    const svgEl = d3WinGaugeSvgRef.current;
    if (!svgEl) return;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const width = 92;
    const height = 54;
    const radius = 38;
    const g = svg
      .attr('viewBox', `0 0 ${width} ${height}`)
      .append('g')
      .attr('transform', `translate(${width / 2}, ${height - 6})`);

    const bgArc = d3
      .arc<any>()
      .innerRadius(radius - 9)
      .outerRadius(radius)
      .startAngle(-Math.PI / 2)
      .endAngle(Math.PI / 2)
      .cornerRadius(4);

    g.append('path').attr('d', bgArc({})).attr('fill', '#E5E0D8');

    const ratio = Math.max(0, Math.min(1, summaryKpis.avgWinRatePct / 100));
    const fgEndAngle = -Math.PI / 2 + ratio * Math.PI;

    const fgArc = d3
      .arc<any>()
      .innerRadius(radius - 9)
      .outerRadius(radius)
      .startAngle(-Math.PI / 2)
      .endAngle(fgEndAngle)
      .cornerRadius(4);

    g.append('path').attr('d', fgArc({})).attr('fill', '#047857');

    g.append('text')
      .attr('x', 0)
      .attr('y', -6)
      .attr('text-anchor', 'middle')
      .attr('font-size', '11px')
      .attr('font-weight', '700')
      .attr('fill', '#18181B')
      .text(`${summaryKpis.avgWinRatePct}%`);
  }, [summaryKpis.avgWinRatePct]);

  // Render D3 Horizontal Bar & Engagement Intensity Matrix for Active Proposal Sections
  useEffect(() => {
    const svgEl = d3EngagementSvgRef.current;
    if (!svgEl || sectionEngagementData.length === 0) return;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const margin = { top: 14, right: 90, bottom: 22, left: 72 };
    const rowHeight = 32;
    const width = 540;
    const height = margin.top + margin.bottom + sectionEngagementData.length * rowHeight;

    svg.attr('viewBox', `0 0 ${width} ${height}`);

    const maxViews =
      d3.max(sectionEngagementData, (d) => d.viewsCount) || 120;

    const xScale = d3
      .scaleLinear()
      .domain([0, maxViews * 1.12])
      .range([margin.left, width - margin.right]);

    const yScale = d3
      .scaleBand()
      .domain(sectionEngagementData.map((d) => d.sectionCode))
      .range([margin.top, height - margin.bottom])
      .padding(0.28);

    const colorScale = d3
      .scaleLinear<string>()
      .domain([75, 98])
      .range(['#2563EB', '#047857']);

    // Background track bars
    svg
      .selectAll('.d3-bg-bar')
      .data(sectionEngagementData)
      .enter()
      .append('rect')
      .attr('class', 'd3-bg-bar')
      .attr('x', margin.left)
      .attr('y', (d) => yScale(d.sectionCode) || 0)
      .attr('width', width - margin.left - margin.right)
      .attr('height', yScale.bandwidth())
      .attr('rx', 4)
      .attr('fill', '#F2EFE9');

    // Foreground D3 value bars
    svg
      .selectAll('.d3-engagement-bar')
      .data(sectionEngagementData)
      .enter()
      .append('rect')
      .attr('class', 'd3-engagement-bar')
      .attr('x', margin.left)
      .attr('y', (d) => yScale(d.sectionCode) || 0)
      .attr('width', (d) => Math.max(12, xScale(d.viewsCount) - margin.left))
      .attr('height', yScale.bandwidth())
      .attr('rx', 4)
      .attr('fill', (d) => colorScale(d.completionRatePct));

    // Left Y-axis labels (BAB I, BAB II, ...)
    svg
      .selectAll('.d3-section-label')
      .data(sectionEngagementData)
      .enter()
      .append('text')
      .attr('class', 'd3-section-label')
      .attr('x', margin.left - 8)
      .attr('y', (d) => (yScale(d.sectionCode) || 0) + yScale.bandwidth() / 2 + 4)
      .attr('text-anchor', 'end')
      .attr('font-size', '10px')
      .attr('font-weight', '700')
      .attr('fill', '#1E3A8A')
      .text((d) => d.sectionCode);

    // Right value labels (Views + Read Time)
    svg
      .selectAll('.d3-metric-label')
      .data(sectionEngagementData)
      .enter()
      .append('text')
      .attr('class', 'd3-metric-label')
      .attr('x', (d) => xScale(d.viewsCount) + 6)
      .attr('y', (d) => (yScale(d.sectionCode) || 0) + yScale.bandwidth() / 2 + 3.5)
      .attr('font-size', '9.5px')
      .attr('font-weight', '600')
      .attr('fill', '#18181B')
      .text(
        (d) =>
          `${d.viewsCount}x dilihat · ${Math.floor(d.avgReadSeconds / 60)}m ${
            d.avgReadSeconds % 60
          }d (${d.completionRatePct}%)`
      );
  }, [sectionEngagementData]);

  const handleSimulateEngagementUpdate = () => {
    setEngagementBoostCount((prev) => prev + 1);
    onNotify?.(
      `Data Proposal Success Metrics diperbarui: Aktivitas peninjauan panitia tender & proyeksi pipeline "${activeProposal.title}" disinkronkan.`
    );
  };

  return (
    <div
      id="proposal-success-metrics-dashboard"
      data-testid="proposal-success-metrics-dashboard"
      className="bg-white border border-[#D6D0C4] rounded-lg p-4 sm:p-5 space-y-5 shadow-2xs"
    >
      {/* Dashboard Header & Timeframe Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3.5 border-b border-[#E5E0D8]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#1E3A8A] shrink-0" />
            <h2 className="text-sm sm:text-base font-legal font-bold text-[#18181B]">
              Proposal Success Metrics — Analitik Kemenangan Tender, Pipeline &amp; Interaksi Dokumen
            </h2>
          </div>
          <p className="text-xs text-[#57534E] mt-0.5">
            Visualisasi interaktif berbasis D3.js &amp; Recharts untuk memantau <strong>Tender Win Rate</strong>, <strong>Total Nilai Proposal di Pipeline</strong>, serta <strong>Document Engagement Data</strong> per Bab Proposal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Timeframe Selector */}
          <div
            data-testid="metrics-timeframe-selector"
            className="inline-flex items-center p-0.5 bg-[#F7F5F0] border border-[#D6D0C4] rounded-md"
          >
            {(
              [
                { id: '6m', label: '6 Bulan' },
                { id: 'ytd', label: 'YTD 2026' },
                { id: '12m', label: '12 Bulan' },
              ] as const
            ).map((tf) => (
              <button
                key={tf.id}
                type="button"
                data-testid={`metrics-timeframe-btn-${tf.id}`}
                onClick={() => setTimeframe(tf.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                  timeframe === tf.id
                    ? 'bg-white text-[#1E3A8A] font-semibold shadow-2xs'
                    : 'text-[#57534E] hover:text-[#18181B]'
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            data-testid="simulate-proposal-engagement-btn"
            onClick={handleSimulateEngagementUpdate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] rounded-md transition-colors cursor-pointer"
            title="Simulasikan pembaruan data peninjauan panitia tender dan sinkronisasi nilai pipeline"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sinkronkan Data Live</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metric Cards: Win Rate, Pipeline Value, Document Engagement, Active Proposals */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* KPI 1: Tender Win Rate (with D3 Gauge Arc) */}
        <div
          data-testid="kpi-tender-win-rate-card"
          className="p-3.5 bg-[#FAF9F6] border border-[#E5E0D8] rounded-lg flex items-center justify-between gap-2"
        >
          <div className="space-y-1 min-w-0">
            <div className="text-[11px] font-medium text-[#57534E] flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>Tender Win Rate</span>
            </div>
            <div
              data-testid="kpi-tender-win-rate-value"
              className="text-xl font-code font-bold text-[#18181B] tabular-nums"
            >
              {summaryKpis.avgWinRatePct}%
            </div>
            <div className="text-[11px] text-emerald-800 font-medium">
              {summaryKpis.totalWonProposals} Menang / {summaryKpis.totalSubmittedProposals} Tender · +5,8% YoY
            </div>
          </div>
          <svg
            ref={d3WinGaugeSvgRef}
            data-testid="d3-win-rate-gauge-svg"
            className="w-20 h-12 shrink-0 overflow-visible"
            aria-label="D3 Tender Win Rate Gauge"
          />
        </div>

        {/* KPI 2: Total Value of Proposals in Pipeline */}
        <div
          data-testid="kpi-pipeline-total-value-card"
          className="p-3.5 bg-[#FAF9F6] border border-[#E5E0D8] rounded-lg space-y-1"
        >
          <div className="text-[11px] font-medium text-[#57534E] flex items-center gap-1">
            <Briefcase className="w-3.5 h-3.5 text-[#1E3A8A] shrink-0" />
            <span>Total Nilai Proposal di Pipeline</span>
          </div>
          <div
            data-testid="kpi-pipeline-total-value"
            className="text-xl font-code font-bold text-[#1E3A8A] tabular-nums"
          >
            Rp {summaryKpis.totalPipelineBillion} Miliar
          </div>
          <div className="text-[11px] text-[#57534E]">
            Termasuk Rp {workspaceProposalsStats.activeWorkspaceBillion} Miliar di Arsip Aktif ({proposals.length} Draf)
          </div>
        </div>

        {/* KPI 3: Document Engagement Data (Views & Score) */}
        <div
          data-testid="kpi-document-engagement-card"
          className="p-3.5 bg-[#FAF9F6] border border-[#E5E0D8] rounded-lg space-y-1"
        >
          <div className="text-[11px] font-medium text-[#57534E] flex items-center gap-1">
            <Eye className="w-3.5 h-3.5 text-amber-700 shrink-0" />
            <span>Document Engagement Score</span>
          </div>
          <div
            data-testid="kpi-document-engagement-value"
            className="text-xl font-code font-bold text-[#18181B] tabular-nums"
          >
            {summaryKpis.engagementScore}/100 · {summaryKpis.totalDocumentViews} Views
          </div>
          <div className="text-[11px] text-[#57534E]">
            Rata-rata waktu baca evaluator: <strong>{summaryKpis.avgReadMinutes} menit/sesi</strong>
          </div>
        </div>

        {/* KPI 4: Active Proposal Readiness & SLA */}
        <div
          data-testid="kpi-active-proposal-metrics-card"
          className="p-3.5 bg-[#FAF9F6] border border-[#E5E0D8] rounded-lg space-y-1"
        >
          <div className="text-[11px] font-medium text-[#57534E] flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-[#1E3A8A] shrink-0" />
            <span>Kesiapan Draf Aktif &amp; Bab</span>
          </div>
          <div className="text-xl font-code font-bold text-emerald-800 tabular-nums">
            {activeProposal.clauses.length} Bab · 96% KAK
          </div>
          <div className="text-[11px] text-[#57534E] truncate" title={activeProposal.title}>
            Aktif: {activeProposal.title}
          </div>
        </div>
      </div>

      {/* View Mode Filter Tabs for Charts */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="inline-flex items-center gap-1 p-1 bg-[#F7F5F0] border border-[#E5E0D8] rounded-md">
          <button
            type="button"
            data-testid="metrics-tab-overview"
            onClick={() => setSelectedMetricTab('overview')}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
              selectedMetricTab === 'overview'
                ? 'bg-white text-[#18181B] font-semibold shadow-2xs'
                : 'text-[#57534E] hover:text-[#18181B]'
            }`}
          >
            Semua Grafik (Win Rate, Pipeline &amp; Engagement)
          </button>
          <button
            type="button"
            data-testid="metrics-tab-pipeline"
            onClick={() => setSelectedMetricTab('pipeline_breakdown')}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
              selectedMetricTab === 'pipeline_breakdown'
                ? 'bg-white text-[#18181B] font-semibold shadow-2xs'
                : 'text-[#57534E] hover:text-[#18181B]'
            }`}
          >
            Rincian Pipeline per Kategori
          </button>
          <button
            type="button"
            data-testid="metrics-tab-engagement"
            onClick={() => setSelectedMetricTab('document_engagement')}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
              selectedMetricTab === 'document_engagement'
                ? 'bg-white text-[#18181B] font-semibold shadow-2xs'
                : 'text-[#57534E] hover:text-[#18181B]'
            }`}
          >
            Engagement Dokumen per Bab (D3.js)
          </button>
        </div>

        <div className="text-xs text-[#57534E]">
          Fokus Analisis Dokumen: <strong className="text-[#18181B]">{activeProposal.documentNumber}</strong>
        </div>
      </div>

      {/* CHARTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* CHART 1: Recharts ComposedChart — Tender Win Rates & Total Pipeline Value Trend */}
        {(selectedMetricTab === 'overview' || selectedMetricTab === 'pipeline_breakdown') && (
          <div
            data-testid="recharts-winrate-pipeline-chart-card"
            className={`${
              selectedMetricTab === 'pipeline_breakdown' ? 'lg:col-span-6' : 'lg:col-span-7'
            } p-4 bg-[#FAF9F6] border border-[#E5E0D8] rounded-lg space-y-2.5`}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-[#18181B] flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-[#1E3A8A]" />
                  <span>
                    Tren Tender Win Rate (%) &amp; Nilai Proposal di Pipeline (Rp Miliar)
                  </span>
                </h3>
                <p className="text-[11px] text-[#57534E]">
                  Perbandingan total nilai proposal yang diajukan vs. dimenangkan beserta persentase kemenangan bulanan
                </p>
              </div>
            </div>

            <div className="h-60 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={100} minHeight={180}>
                <ComposedChart
                  data={monthlyTrendData}
                  margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D8" />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 10, fill: '#57534E' }}
                    axisLine={{ stroke: '#D6D0C4' }}
                  />
                  <YAxis
                    yAxisId="left"
                    tick={{ fontSize: 10, fill: '#57534E' }}
                    axisLine={{ stroke: '#D6D0C4' }}
                    unit="M"
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    domain={[40, 100]}
                    tick={{ fontSize: 10, fill: '#047857' }}
                    axisLine={{ stroke: '#D6D0C4' }}
                    unit="%"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#D6D0C4',
                      borderRadius: '6px',
                      fontSize: '11px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="pipelineValueBillion"
                    name="Total Pipeline (Rp Miliar)"
                    fill="#DBEAFE"
                    stroke="#1E3A8A"
                    strokeWidth={1.5}
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="wonValueBillion"
                    name="Nilai Tender Menang (Rp Miliar)"
                    fill="#1E3A8A"
                    radius={[3, 3, 0, 0]}
                    barSize={16}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="winRatePct"
                    name="Tender Win Rate (%)"
                    stroke="#047857"
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: '#047857' }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* CHART 2: Document Engagement Data Visualization (D3.js Interactive Section Engagement Matrix + Recharts Category Pipeline) */}
        {(selectedMetricTab === 'overview' || selectedMetricTab === 'document_engagement') && (
          <div
            data-testid="d3-document-engagement-chart-card"
            className={`${
              selectedMetricTab === 'document_engagement' ? 'lg:col-span-12' : 'lg:col-span-5'
            } p-4 bg-[#FAF9F6] border border-[#E5E0D8] rounded-lg space-y-2.5`}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-[#18181B] flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-emerald-700" />
                  <span>
                    Document Engagement Data per Bab Proposal (D3.js Live Read-Time &amp; Views)
                  </span>
                </h3>
                <p className="text-[11px] text-[#57534E]">
                  Frekuensi kunjungan panitia/evaluator, durasi baca rata-rata, dan persentase penyelesaian per Bab
                </p>
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                ref={d3EngagementSvgRef}
                data-testid="d3-document-engagement-svg"
                className="w-full h-auto min-h-[175px]"
                role="img"
                aria-label="D3 Document Engagement Visualization per Proposal Section"
              />
            </div>

            {/* Section Engagement Breakdown Table */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
              {sectionEngagementData.slice(0, 6).map((sec) => (
                <div
                  key={sec.sectionCode}
                  data-testid={`engagement-section-stat-${sec.sectionCode}`}
                  className="p-2 bg-white border border-[#E5E0D8] rounded text-[10.5px] space-y-0.5"
                >
                  <div className="flex items-center justify-between font-code font-bold text-[#1E3A8A]">
                    <span>{sec.sectionCode}</span>
                    <span className="text-emerald-800">{sec.completionRatePct}% Baca</span>
                  </div>
                  <div className="text-[#18181B] font-medium truncate" title={sec.sectionTitle}>
                    {sec.sectionTitle}
                  </div>
                  <div className="text-[10px] text-[#57534E] font-code">
                    {sec.viewsCount} Views · {Math.floor(sec.avgReadSeconds / 60)}m{' '}
                    {sec.avgReadSeconds % 60}d
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CHART 3: Pipeline Value & Win Rate by Proposal Template Category */}
        {(selectedMetricTab === 'overview' || selectedMetricTab === 'pipeline_breakdown') && (
          <div
            data-testid="recharts-category-pipeline-card"
            className={`${
              selectedMetricTab === 'pipeline_breakdown' ? 'lg:col-span-6' : 'lg:col-span-12'
            } p-4 bg-[#FAF9F6] border border-[#E5E0D8] rounded-lg space-y-3`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-[#18181B] flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#1E3A8A]" />
                  <span>
                    Distribusi Pipeline &amp; Win Rate Berdasarkan Kategori Proposal Bisnis
                  </span>
                </h3>
                <p className="text-[11px] text-[#57534E]">
                  Performa nilai pipeline (Rp Miliar), tingkat kemenangan tender, dan skor engagement di setiap lini proposal
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-6 h-48 min-w-0">
                <ResponsiveContainer width="100%" height="100%" minWidth={100} minHeight={150}>
                  <BarChart
                    data={categoryPipelineData}
                    layout="vertical"
                    margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D8" />
                    <XAxis
                      type="number"
                      tick={{ fontSize: 10, fill: '#57534E' }}
                      unit="M"
                    />
                    <YAxis
                      type="category"
                      dataKey="shortLabel"
                      width={125}
                      tick={{ fontSize: 10, fill: '#18181B', fontWeight: 600 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#D6D0C4',
                        borderRadius: '6px',
                        fontSize: '11px',
                      }}
                    />
                    <Bar
                      dataKey="pipelineValueBillion"
                      name="Nilai Pipeline (Rp Miliar)"
                      radius={[0, 4, 4, 0]}
                      barSize={18}
                    >
                      {categoryPipelineData.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {categoryPipelineData.map((cat) => (
                  <div
                    key={cat.shortLabel}
                    className="p-3 bg-white border border-[#E5E0D8] rounded-md space-y-1"
                  >
                    <div className="text-xs font-bold text-[#18181B]">{cat.category}</div>
                    <div className="flex items-center justify-between text-xs font-code pt-0.5">
                      <span className="text-[#1E3A8A] font-bold">
                        Rp {cat.pipelineValueBillion} Miliar
                      </span>
                      <span className="text-emerald-800 font-semibold">
                        Win Rate: {cat.winRatePct}%
                      </span>
                    </div>
                    <div className="text-[10.5px] text-[#57534E]">
                      {cat.proposalCount} Proposal Aktif · Engagement {cat.avgEngagementScore}/100
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
