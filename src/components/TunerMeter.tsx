import { Box, Typography } from '@mui/material'
import type { Reading } from '../lib/music/tuner'
import type { Tuning } from '../types/music'

export function TunerMeter({
  reading,
  tuning,
}: {
  reading: Reading | null
  tuning: Tuning
}) {
  const note = reading ? tuning.strings[reading.stringIndex] : null
  const angle = reading ? Math.max(-60, Math.min(60, reading.cents * 1.2)) : 0
  const status = !reading
    ? '未検出'
    : reading.status === 'in-tune'
      ? '一致'
      : reading.status === 'low'
        ? '低い · 弦を締める'
        : '高い · 弦を緩める'
  return (
    <Box sx={{ textAlign: 'center', py: 1 }}>
      <svg
        viewBox="0 0 320 135"
        role="img"
        aria-label="音程メーター"
        style={{ width: '100%', maxHeight: 140 }}
      >
        <path
          d="M 35 117 A 125 125 0 0 1 285 117"
          fill="none"
          stroke="currentColor"
          opacity=".15"
          strokeWidth="3"
        />
        {[-50, -25, 0, 25, 50].map((cents) => {
          const radians = (cents * 1.2 * Math.PI) / 180
          return (
            <g key={cents}>
              <line
                x1={160 + 105 * Math.sin(radians)}
                y1={125 - 105 * Math.cos(radians)}
                x2={160 + 118 * Math.sin(radians)}
                y2={125 - 118 * Math.cos(radians)}
                stroke="currentColor"
                strokeWidth={cents === 0 ? 3 : 1}
              />
              <text
                x={160 + 137 * Math.sin(radians)}
                y={Math.max(12, 130 - 132 * Math.cos(radians))}
                fill="currentColor"
                textAnchor="middle"
                fontSize="11"
              >
                {cents > 0 ? '+' : ''}
                {cents}
              </text>
            </g>
          )
        })}
        {reading && (
          <g transform={`rotate(${angle} 160 125)`}>
            <line
              x1="160"
              y1="125"
              x2="160"
              y2="25"
              stroke={reading.status === 'in-tune' ? '#319c7b' : '#cd853b'}
              strokeWidth="3"
            />
            <circle cx="160" cy="125" r="5" fill="currentColor" />
          </g>
        )}
      </svg>
      <Typography
        component="div"
        data-testid="detected-note"
        sx={{
          fontSize: 64,
          fontWeight: 600,
          lineHeight: 1.1,
          letterSpacing: '-.04em',
        }}
      >
        {note ? (
          <>
            {note.name}
            <Box component="span" sx={{ fontSize: 24, ml: 0.5 }}>
              {note.octave}
            </Box>
          </>
        ) : (
          '—'
        )}
      </Typography>
      <Typography
        data-testid="reading"
        sx={{ fontVariantNumeric: 'tabular-nums', my: 0.5 }}
      >
        {reading
          ? `${reading.frequency.toFixed(1)} Hz  ·  ${reading.cents >= 0 ? '+' : ''}${reading.cents.toFixed(1)} cents`
          : '— Hz  ·  — cents'}
      </Typography>
      <Typography
        role="status"
        sx={{
          color:
            reading?.status === 'in-tune' ? 'success.main' : 'text.secondary',
          minHeight: 28,
          fontWeight: 600,
        }}
      >
        {status}
      </Typography>
    </Box>
  )
}
