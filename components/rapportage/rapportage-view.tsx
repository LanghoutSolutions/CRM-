'use client'

import * as React from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { PageHeader } from '@/components/layout/page-header'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { StatCard } from '@/components/dashboard/stat-card'
import { EmptyState } from '@/components/ui/empty-state'
import { useLeads } from '@/lib/queries'
import { useSession } from '@/components/providers/session-provider'
import {
  FUNNEL_STAGES,
  LOSS_REASON_LABELS,
  STAGE_LABELS,
  STAGE_ORDER,
} from '@/lib/constants'
import {
  PERIOD_LABELS,
  PERIOD_ORDER,
  filterLeadsByPeriod,
  type ReportPeriod,
} from '@/lib/report-utils'
import { formatCurrency } from '@/lib/utils'
import type { LossReason } from '@/lib/types'

const PIE_COLORS = ['#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#1D4ED8', '#1E40AF', '#BFDBFE']

export function RapportageView() {
  const { team } = useSession()
  const { data: leads } = useLeads()
  const [period, setPeriod] = React.useState<ReportPeriod>('month')

  const scoped = React.useMemo(
    () => filterLeadsByPeriod(leads ?? [], period),
    [leads, period]
  )

  const total = scoped.length
  const won = scoped.filter((l) => l.stage === 'won')
  const conversion = total > 0 ? Math.round((won.length / total) * 100) : 0
  const wonValue = won.reduce((sum, l) => sum + (l.value ?? 0), 0)
  const avgDeal = won.length > 0 ? wonValue / won.length : 0

  // Chart 1 — leads per branche
  const industryData = React.useMemo(() => {
    const counts = new Map<string, number>()
    for (const lead of scoped) {
      if (!lead.industry) continue
      counts.set(lead.industry, (counts.get(lead.industry) ?? 0) + 1)
    }
    return Array.from(counts.entries())
      .map(([branche, aantal]) => ({ branche, aantal }))
      .sort((a, b) => b.aantal - a.aantal)
  }, [scoped])

  // Chart 2 — conversie per fase (funnel)
  const funnelData = React.useMemo(() => {
    return FUNNEL_STAGES.map((stage) => {
      const stageIndex = STAGE_ORDER.indexOf(stage)
      const reached = scoped.filter(
        (l) => l.stage !== 'lost' && STAGE_ORDER.indexOf(l.stage) >= stageIndex
      ).length
      return {
        fase: STAGE_LABELS[stage],
        percentage: total > 0 ? Math.round((reached / total) * 100) : 0,
      }
    })
  }, [scoped, total])

  // Chart 3 — reden van verlies
  const lostLeads = scoped.filter((l) => l.stage === 'lost')
  const lossData = React.useMemo(() => {
    const counts = new Map<LossReason, number>()
    for (const lead of lostLeads) {
      const reason = (lead.loss_reason ?? 'anders') as LossReason
      counts.set(reason, (counts.get(reason) ?? 0) + 1)
    }
    return Array.from(counts.entries()).map(([reason, count]) => ({
      name: LOSS_REASON_LABELS[reason],
      value: count,
    }))
  }, [lostLeads])

  // Chart 4 — gewonnen deals per teamlid
  const teamData = React.useMemo(
    () =>
      team.map((member) => ({
        naam: member.name,
        aantal: won.filter((l) => l.assigned_to === member.id).length,
      })),
    [team, won]
  )

  return (
    <div>
      <PageHeader title="Rapportage" />

      {/* Period selector */}
      <div className="mb-5 inline-flex flex-wrap gap-1 rounded-lg border border-[--border] bg-white p-1">
        {PERIOD_ORDER.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPeriod(p)}
            className={`rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors ${
              period === p
                ? 'bg-[--blue] text-white'
                : 'text-[--text-muted] hover:text-[--text]'
            }`}
          >
            {PERIOD_LABELS[p]}
          </button>
        ))}
      </div>

      {/* Summary stat cards */}
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Totaal leads" value={String(total)} />
        <StatCard label="Conversieratio" value={`${conversion}%`} />
        <StatCard label="Gewonnen waarde" value={formatCurrency(wonValue)} />
        <StatCard label="Gemiddelde dealwaarde" value={formatCurrency(avgDeal)} accent />
      </div>

      {/* Chart 1 — full width */}
      <Card className="mb-4">
        <CardHeader className="mb-3">
          <CardTitle>Leads per branche</CardTitle>
        </CardHeader>
        <CardContent>
          {industryData.length === 0 ? (
            <EmptyState title="Nog geen leads met branche ingevuld." />
          ) : (
            <ResponsiveContainer width="100%" height={Math.max(200, industryData.length * 38)}>
              <BarChart
                data={industryData}
                layout="vertical"
                margin={{ top: 4, right: 32, bottom: 4, left: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="branche"
                  width={100}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(37,99,235,0.06)' }}
                  contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }}
                  formatter={(value: number) => [value, 'Aantal']}
                />
                <Bar dataKey="aantal" fill="#2563EB" radius={[0, 6, 6, 0]}>
                  <LabelList
                    dataKey="aantal"
                    position="right"
                    style={{ fontSize: 11, fill: '#64748B' }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Charts 2 + 3 — halves */}
      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="mb-3">
            <CardTitle>Conversie per fase</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={funnelData} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis
                  dataKey="fase"
                  tick={{ fontSize: 10, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                />
                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(v: number) => `${v}%`}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(37,99,235,0.06)' }}
                  contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }}
                  formatter={(value: number) => [`${value}%`, 'Bereikt']}
                />
                <Bar dataKey="percentage" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="mb-3">
            <CardTitle>Reden van verlies</CardTitle>
          </CardHeader>
          <CardContent>
            {lostLeads.length < 2 ? (
              <EmptyState title="Niet genoeg data. Markeer verloren leads om inzicht te krijgen." />
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={lossData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label={(entry: { percent?: number }) =>
                      `${Math.round((entry.percent ?? 0) * 100)}%`
                    }
                  >
                    {lossData.map((entry, index) => (
                      <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend
                    formatter={(value: string, _entry: unknown, index: number) =>
                      `${value} (${lossData[index]?.value ?? 0})`
                    }
                    wrapperStyle={{ fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Chart 4 — full width */}
      <Card>
        <CardHeader className="mb-3">
          <CardTitle>Gewonnen deals per teamlid</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={teamData} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis
                dataKey="naam"
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(37,99,235,0.06)' }}
                contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }}
                formatter={(value: number) => [value, 'Gewonnen']}
              />
              <Bar dataKey="aantal" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={64} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
