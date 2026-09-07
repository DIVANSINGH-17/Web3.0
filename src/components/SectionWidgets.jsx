import { useMemo, useState } from 'react'
import useLocalStorage from './useLocalStorage'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip as RTooltip, CartesianGrid, Legend, PieChart, Pie, Cell } from 'recharts'
import EcoChallenge from './EcoChallenge'

// Colors aligned with theme
const COLORS = ['#22c55e', '#16a34a', '#84cc16', '#0ea5e9', '#f59e0b']

// 1) Commute Calculator
export function CommuteCalculator() {
  const [unit, setUnit] = useLocalStorage('commute.unit', 'km') // 'km' | 'mi'
  const [distance, setDistance] = useLocalStorage('commute.distance', 10)
  const [tripsPerWeek, setTripsPerWeek] = useLocalStorage('commute.tripsPerWeek', 10) // 2 trips per day * 5 days

  // kg CO2e per km factors (approx.):
  // Source-like approximations: Car (petrol): 0.192, Bus: 0.105, Train: 0.041, EV: 0.053 (varies by grid), Bike/Walk: 0
  const factorsPerKm = {
    Car: 0.192,
    EV: 0.053,
    Bus: 0.105,
    Train: 0.041,
    Bike: 0,
    Walk: 0,
  }

  const distKm = unit === 'km' ? Math.max(0, Number(distance) || 0) : Math.max(0, Number(distance) || 0) * 1.60934
  const weeklyData = useMemo(() => {
    const oneWay = Math.max(distKm, 0)
    const totalKm = oneWay * Math.max(Number(tripsPerWeek) || 0, 0)
    return Object.entries(factorsPerKm).map(([mode, f]) => ({
      mode,
      kg: +(f * totalKm).toFixed(2),
    }))
  }, [distKm, tripsPerWeek])

  return (
    <div className="widget-card">
      <h3>Commute Impact Calculator</h3>
      <div className="widget-grid">
        <label>
          Distance (one-way)
          <div className="row">
            <input
              type="number"
              min="0"
              max="1000"
              step="0.1"
              value={distance}
              onChange={(e) => setDistance(Math.max(0, parseFloat(e.target.value) || 0))}
            />
            <select value={unit} onChange={(e) => setUnit(e.target.value)}>
              <option value="km">km</option>
              <option value="mi">mi</option>
            </select>
          </div>
        </label>
        <label>
          Trips per week
          <input
            type="number"
            min="0"
            max="50"
            step="1"
            value={tripsPerWeek}
            onChange={(e) => setTripsPerWeek(Math.max(0, parseInt(e.target.value) || 0))}
          />
        </label>
      </div>
      <div className="widget-chart">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={weeklyData} margin={{ top: 10, right: 12, bottom: 4, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="mode" tick={{ fill: 'var(--text-muted)' }} tickLine={false} axisLine={{ stroke: 'var(--border)' }} />
            <YAxis tick={{ fill: 'var(--text-muted)' }} tickLine={false} axisLine={{ stroke: 'var(--border)' }} />
            <RTooltip contentStyle={{ background: 'var(--surface)', border: `1px solid var(--border)`, borderRadius: 8 }} labelStyle={{ color: 'var(--text)' }} itemStyle={{ color: 'var(--text)' }} />
            <Bar dataKey="kg" fill="var(--brand)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
