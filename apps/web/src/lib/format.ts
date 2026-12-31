import { RiskLevel } from '../types'

export function riskColor(risk: RiskLevel): string {
  if (risk === 'HIGH') return 'var(--red)'
  if (risk === 'MEDIUM') return 'var(--amber)'
  return 'var(--green)'
}

export function confidenceColor(confidence: number): string {
  if (confidence >= 80) return 'var(--green)'
  if (confidence >= 60) return 'var(--amber)'
  return 'var(--red)'
}

export function formatTimestamp(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

export function attendanceColor(value: number): string {
  if (value >= 80) return 'var(--green)'
  if (value >= 75) return 'var(--amber)'
  return 'var(--red)'
}
