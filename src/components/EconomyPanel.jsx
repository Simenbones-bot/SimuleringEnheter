import { vehicleEconomy, departmentEconomy, formatKr, formatNumber } from '../utils/economyUtils'

function ResultCell({ value }) {
  const cls = value > 0 ? 'text-green-600' : value < 0 ? 'text-red-600' : 'text-gray-600'
  return <span className={`font-semibold ${cls}`}>{formatKr(value)}</span>
}

function KmCell({ economy }) {
  if (economy.budgetKmPerWeek == null) {
    return <span>{formatNumber(economy.weeklyKm)} km</span>
  }
  const pct = Math.round(economy.kmUtilization * 100)
  const over = pct > 100
  return (
    <span>
      {formatNumber(economy.weeklyKm)} km{' '}
      <span className={over ? 'text-red-500 font-medium' : 'text-gray-400'}>({pct}% av budsjett)</span>
    </span>
  )
}

function SummaryCard({ label, value, sub, accent = 'text-gray-800' }) {
  return (
    <div className="flex-1 min-w-[140px] bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm">
      <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">{label}</div>
      <div className={`text-lg font-bold ${accent}`}>{value}</div>
      {sub && <div className="text-[11px] text-gray-400">{sub}</div>}
    </div>
  )
}

export default function EconomyPanel({ department }) {
  const totals = departmentEconomy(department)
  const vehicles = department.vehicles ?? []

  if (vehicles.length === 0) {
    return (
      <div className="border-t border-gray-200 bg-gray-50 px-5 py-4 text-sm text-gray-400 shrink-0">
        Legg til biler og kjøringer for å se økonomisimuleringen.
      </div>
    )
  }

  const resultAccent = totals.monthlyResult > 0 ? 'text-green-600' : totals.monthlyResult < 0 ? 'text-red-600' : 'text-gray-800'
  const th = 'text-left text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-3 py-2'
  const td = 'px-3 py-2 text-sm text-gray-700 whitespace-nowrap'

  return (
    <div className="border-t border-gray-200 bg-gray-50 shrink-0 overflow-x-auto max-h-[40vh] overflow-y-auto">
      <div className="px-5 pt-4 pb-3">
        <div className="flex items-baseline gap-2 mb-3">
          <h3 className="text-sm font-semibold text-gray-700">Økonomisimulering</h3>
          <span className="text-[11px] text-gray-400">Måned = 52/12 uker · årskostnader (service, dekk, skade) fordelt på 12 mnd</span>
        </div>
        <div className="flex gap-3 flex-wrap">
          <SummaryCard
            label="Inntekt / mnd"
            value={formatKr(totals.monthlyRevenue)}
            sub={`${formatNumber(totals.weeklyHours)} timer/uke`}
          />
          <SummaryCard
            label="Kostnad / mnd"
            value={formatKr(totals.monthlyCost)}
            sub={`${vehicles.length} bil${vehicles.length !== 1 ? 'er' : ''}`}
          />
          <SummaryCard
            label="Resultat / mnd"
            value={formatKr(totals.monthlyResult)}
            sub={totals.monthlyRevenue > 0 ? `${Math.round((totals.monthlyResult / totals.monthlyRevenue) * 100)}% margin` : null}
            accent={resultAccent}
          />
          <SummaryCard
            label="Km / uke"
            value={`${formatNumber(totals.weeklyKm)} km`}
            sub="alle biler"
          />
        </div>
      </div>

      <table className="w-full bg-white border-t border-gray-200">
        <thead>
          <tr className="border-b border-gray-200">
            <th className={th}>Bil</th>
            <th className={th}>Timer/uke</th>
            <th className={th}>Km/uke</th>
            <th className={th}>Inntekt/mnd</th>
            <th className={th}>Kostnad/mnd</th>
            <th className={th}>Resultat/mnd</th>
          </tr>
        </thead>
        <tbody>
          {vehicles.map(vehicle => {
            const e = vehicleEconomy(vehicle)
            return (
              <tr key={vehicle.id} className="border-b border-gray-100 hover:bg-gray-50/60">
                <td className={`${td} font-medium`}>
                  <span className="font-mono tracking-wide">{vehicle.reg}</span>{' '}
                  <span className="text-gray-400 font-normal">{vehicle.model}</span>
                </td>
                <td className={td}>{formatNumber(e.weeklyHours)} t</td>
                <td className={td}><KmCell economy={e} /></td>
                <td className={td}>{formatKr(e.monthlyRevenue)}</td>
                <td className={td}>{formatKr(e.monthlyCost)}</td>
                <td className={td}><ResultCell value={e.monthlyResult} /></td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
