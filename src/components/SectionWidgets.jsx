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

// 2) Home Water Savings (enhanced with charts and multiple categories)
export function HomeWaterSavings() {
  const [showersPerWeek, setShowersPerWeek] = useLocalStorage('water.showersPerWeek', 7)
  const [minutesPerShower, setMinutesPerShower] = useLocalStorage('water.minutesPerShower', 8)
  const [lowFlow, setLowFlow] = useLocalStorage('water.lowFlow', false)
  const [dishwasherLoads, setDishwasherLoads] = useLocalStorage('water.dishwasherLoads', 4)
  const [washingLoads, setWashingLoads] = useLocalStorage('water.washingLoads', 3)
  const [toiletFlushes, setToiletFlushes] = useLocalStorage('water.toiletFlushes', 35)
  const [lowFlowToilet, setLowFlowToilet] = useLocalStorage('water.lowFlowToilet', false)

  // Water usage calculations (liters per week)
  const showerFlow = lowFlow ? 7.0 : 9.5 // L/min
  const showerWater = Math.max(0, Number(showersPerWeek) || 0) * Math.max(0, Number(minutesPerShower) || 0) * showerFlow

  const dishwasherWater = Math.max(0, Number(dishwasherLoads) || 0) * 15 // ~15L per load for efficient dishwasher
  const washingWater = Math.max(0, Number(washingLoads) || 0) * 60 // ~60L per load

  const toiletFlow = lowFlowToilet ? 4.8 : 9.5 // L/flush
  const toiletWater = Math.max(0, Number(toiletFlushes) || 0) * toiletFlow

  // Total current usage
  const totalCurrent = showerWater + dishwasherWater + washingWater + toiletWater

  // Savings calculations
  const showerSaving = lowFlow ? 0 : Math.max(0, Number(showersPerWeek) || 0) * Math.max(0, Number(minutesPerShower) || 0) * (9.5 - 7.0)
  const toiletSaving = lowFlowToilet ? 0 : Math.max(0, Number(toiletFlushes) || 0) * (9.5 - 4.8)
  const totalSaving = showerSaving + toiletSaving

  // Data for charts
  const usageData = [
    { category: 'Showers', current: showerWater, potential: showerWater - showerSaving },
    { category: 'Toilets', current: toiletWater, potential: toiletWater - toiletSaving },
    { category: 'Dishwasher', current: dishwasherWater, potential: dishwasherWater },
    { category: 'Washing', current: washingWater, potential: washingWater },
  ]

  const savingsData = [
    { name: 'Current Usage', value: totalCurrent - totalSaving, color: '#ef4444' },
    { name: 'Potential Savings', value: totalSaving, color: '#22c55e' }
  ]

  return (
    <div className="widget-card">
      <h3>Home Water Savings Calculator</h3>

      {/* Input Controls */}
      <div className="widget-grid" style={{ marginBottom: '1rem' }}>
        <label>
          Showers per week
          <input
            type="number"
            min="0"
            max="21"
            step="1"
            value={showersPerWeek}
            onChange={(e) => setShowersPerWeek(Math.max(0, parseInt(e.target.value) || 0))}
          />
        </label>
        <label>
          Minutes per shower
          <input
            type="number"
            min="0"
            max="60"
            step="1"
            value={minutesPerShower}
            onChange={(e) => setMinutesPerShower(Math.max(0, parseInt(e.target.value) || 0))}
          />
        </label>
        <label>
          Dishwasher loads/week
          <input
            type="number"
            min="0"
            max="14"
            step="1"
            value={dishwasherLoads}
            onChange={(e) => setDishwasherLoads(Math.max(0, parseInt(e.target.value) || 0))}
          />
        </label>
        <label>
          Washing loads/week
          <input
            type="number"
            min="0"
            max="14"
            step="1"
            value={washingLoads}
            onChange={(e) => setWashingLoads(Math.max(0, parseInt(e.target.value) || 0))}
          />
        </label>
        <label>
          Toilet flushes/week
          <input
            type="number"
            min="0"
            max="100"
            step="1"
            value={toiletFlushes}
            onChange={(e) => setToiletFlushes(Math.max(0, parseInt(e.target.value) || 0))}
          />
        </label>
      </div>

      {/* Efficiency Options */}
      <div style={{ marginBottom: '1rem' }}>
        <h4 style={{ fontSize: '0.9rem', margin: '0 0 0.5rem 0', color: 'var(--brand)' }}>
          Water-Saving Options
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <label className="row">
            <input type="checkbox" checked={lowFlow} onChange={(e) => setLowFlow(e.target.checked)} />
            <span>Low-flow showerhead (7 L/min vs 9.5 L/min)</span>
          </label>
          <label className="row">
            <input type="checkbox" checked={lowFlowToilet} onChange={(e) => setLowFlowToilet(e.target.checked)} />
            <span>Low-flow toilet (4.8 L/flush vs 9.5 L/flush)</span>
          </label>
        </div>
      </div>

      {/* Usage Breakdown Chart */}
      <div className="widget-chart" style={{ marginBottom: '1rem' }}>
        <h4 style={{ fontSize: '0.9rem', margin: '0 0 0.5rem 0' }}>Weekly Water Usage by Category</h4>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={usageData} margin={{ top: 10, right: 12, bottom: 4, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="category" tick={{ fill: 'var(--text-muted)' }} tickLine={false} axisLine={{ stroke: 'var(--border)' }} />
            <YAxis tick={{ fill: 'var(--text-muted)' }} tickLine={false} axisLine={{ stroke: 'var(--border)' }} />
            <RTooltip
              contentStyle={{ background: 'var(--surface)', border: `1px solid var(--border)`, borderRadius: 8 }}
              labelStyle={{ color: 'var(--text)' }}
              itemStyle={{ color: 'var(--text)' }}
              formatter={(value, name) => [`${value.toFixed(0)} L`, name]}
            />
            <Bar dataKey="current" fill="#94a3b8" radius={[2, 2, 0, 0]} />
            <Bar dataKey="potential" fill="var(--brand)" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Savings Potential Pie Chart */}
      {totalSaving > 0 && (
        <div className="widget-chart" style={{ marginBottom: '1rem' }}>
          <h4 style={{ fontSize: '0.9rem', margin: '0 0 0.5rem 0' }}>Savings Potential</h4>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={savingsData}
                dataKey="value"
                nameKey="name"
                innerRadius={40}
                outerRadius={70}
                paddingAngle={3}
              >
                {savingsData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <RTooltip
                formatter={(val, name) => [`${val.toFixed(0)} L/week`, name]}
                contentStyle={{ background: 'var(--surface)', border: `1px solid var(--border)`, borderRadius: 8 }}
                labelStyle={{ color: 'var(--text)' }}
                itemStyle={{ color: 'var(--text)' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Summary Statistics */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
        gap: '0.75rem',
        padding: '0.75rem',
        background: 'var(--surface-2)',
        borderRadius: '0.5rem'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: '600', color: 'var(--brand)' }}>
            {totalCurrent.toFixed(0)}L
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Current Usage/Week</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: '600', color: '#22c55e' }}>
            {totalSaving.toFixed(0)}L
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Potential Savings/Week</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: '600', color: '#0ea5e9' }}>
            {(totalSaving * 52).toFixed(0)}L
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Annual Savings</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: '600', color: '#f59e0b' }}>
            {totalCurrent > 0 ? ((totalSaving / totalCurrent) * 100).toFixed(0) : 0}%
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Reduction Potential</div>
        </div>
      </div>

      {/* Tips Section */}
      <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'var(--surface-2)', borderRadius: '0.5rem' }}>
        <h4 style={{ fontSize: '0.9rem', margin: '0 0 0.5rem 0', color: 'var(--brand)' }}>💡 Water Saving Tips</h4>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.85rem', lineHeight: '1.4' }}>
          <li>Fix leaky faucets - a dripping tap can waste 15L+ per day</li>
          <li>Run dishwasher and washing machine only with full loads</li>
          <li>Consider collecting shower warm-up water for plants</li>
          <li>Install aerators on taps to reduce flow without losing pressure</li>
        </ul>
      </div>
    </div>
  )
}
