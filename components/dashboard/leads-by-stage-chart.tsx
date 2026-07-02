'use client'

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { STAGE_LABELS, STAGE_ORDER } from '@/lib/constants'
import type { Lead } from '@/lib/types'

export function LeadsByStageChart({ leads }: { leads: Lead[] }) {
  const data = STAGE_ORDER.map((stage) => ({
    fase: STAGE_LABELS[stage],
    aantal: leads.filter((l) => l.stage === stage).length,
  }))

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
        <XAxis
          dataKey="fase"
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
          contentStyle={{
            borderRadius: 8,
            border: '1px solid #E2E8F0',
            fontSize: 12,
          }}
          labelStyle={{ color: '#0F172A' }}
          formatter={(value: number) => [value, 'Aantal']}
        />
        <Bar dataKey="aantal" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={48} />
      </BarChart>
    </ResponsiveContainer>
  )
}
