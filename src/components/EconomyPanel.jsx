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
      <span className={over ? 'text-red-500' : 'text-gray-400'}>({pct}% av budsjett)</span>
    </span>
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

  const th = 'text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-3 py-2'
  const td = 'px-3 py-2 text-sm text-gray-700 whitespace-nowrap'

  return (
    <div className="border-t border-gray-200 bg-gray-50 shrink-0 overflow-x-auto">
      <div className="px-5 pt-3 pb-1 flex items-baseline gap-2">
        <h3 className="text-sm font-semibold text-gray-700">Økonomisimulering</h3>
        <span className="text-xs text-gray-400">Måned = 52/12 uker · årskostnader (service, dekk, skade) fordelt på 12 mnd</span>
      </div>
      <table className="w-full">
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
              <tr key={vehicle.id} className="border-b border-gray-100">
                <td className={`${td} font-medium`}>{vehicle.reg} <span className="text-gray-400 font-normal">{vehicle.model}</span></td>
                <td className={td}>{formatNumber(e.weeklyHours)} t</td>
                <td className={td}><KmCell economy={e} /></td>
                <td className={td}>{formatKr(e.monthlyRevenue)}</td>
                <td className={td}>{formatKr(e.monthlyCost)}</td>
                <td className={td}><ResultCell value={e.monthlyResult} /></td>
              </tr>
            )
          })}
          <tr className="bg-gray-100/70">
            <td className={`${td} font-semibold`}>Totalt ({vehicles.length} biler)</td>
            <td className={`${td} font-semibold`}>{formatNumber(totals.weeklyHours)} t</td>
            <td className={`${td} font-semibold`}>{formatNumber(totals.weeklyKm)} km</td>
            <td className={`${td} font-semibold`}>{formatKr(totals.monthlyRevenue)}</td>
            <td className={`${td} font-semibold`}>{formatKr(totals.monthlyCost)}</td>
            <td className={td}><ResultCell value={totals.monthlyResult} /></td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
