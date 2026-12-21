import type { AnalyticsPoint, GovDocument, Project, WeatherNow } from './types'

// records were removed. These lists start empty and fill from real use.
export const govDocuments: GovDocument[] = []
export const projects: Project[] = []
export const analyticsSeries: AnalyticsPoint[] = []
export const budgetAllocation: { label: string; value: number; color: string }[] = []

export const fallbackWeather: WeatherNow = {
  temp: 29, humidity: 80, wind: 14, rain: 60, code: 2, updatedAt: '2026-12-18T07:00:00+08:00', live: false,
  forecast: [
    { date: '2026-12-18', code: 2, max: 30, min: 24, rain: 60 },
    { date: '2026-12-19', code: 61, max: 29, min: 24, rain: 75 },
    { date: '2026-12-20', code: 80, max: 29, min: 24, rain: 70 },
    { date: '2026-12-21', code: 3, max: 30, min: 24, rain: 45 },
  ],
}
