import { useState } from 'react'
import { DAYS, TRIP_TYPES, timeToMinutes, minutesToPercent, getTripColorHex } from '../utils/timeUtils'

const LABEL_COL = 170
const HOURS = Array.from({ length: 25 }, (_, i) => i)
const WEEKEND_KEYS = ['sat', 'sun']

function Tooltip({ trip, style }) {
  const typeLabel = TRIP_TYPES.find(t => t.value === trip.type)?.label || trip.type
  const staffingLabel = trip.staffing === 'dobbel' ? 'Dobbelt bemannet' : 'Enkeltbemannet'
  return (
    <div
      className="absolute z-30 bg-gray-900/95 text-white text-xs rounded-lg p-2.5 shadow-xl pointer-events-none whitespace-nowrap"
      style={style}
    >
      {trip.customerName && <div className="font-semibold mb-1">{trip.customerName}</div>}
      <div className="text-gray-300">{typeLabel} · {staffingLabel}</div>
      <div className="text-gray-300">{trip.start} – {trip.end}</div>
      {trip.km != null && <div className="text-gray-300">{trip.km} km</div>}
      {trip.revenuePerHour != null && <div className="text-gray-300">{trip.revenuePerHour} kr/t</div>}
      <div className="text-gray-400 mt-1">Klikk for å redigere</div>
    </div>
  )
}

function TripBlock({ trip, dayKey, onEdit }) {
  const [hovering, setHovering] = useState(false)
  const [pos, setPos] = useState({ x: 0, y: 0 })

  if (!trip.days?.includes(dayKey)) return null

  const startMin = timeToMinutes(trip.start)
  const endMin = timeToMinutes(trip.end)
  const left = minutesToPercent(startMin)
  const width = minutesToPercent(endMin - startMin)
  const color = getTripColorHex(trip.type)

  function handleMouseMove(e) {
    const rect = e.currentTarget.closest('.day-cell').getBoundingClientRect()
    setPos({
      x: e.clientX - rect.left + 8,
      y: e.clientY - rect.top - 80,
    })
  }

  return (
    <div
      className="absolute top-1.5 bottom-1.5 rounded-md cursor-pointer shadow-sm hover:shadow-md hover:ring-2 hover:ring-white/70 hover:z-20 transition-all"
      style={{ left: `${left}%`, width: `${Math.max(width, 0.5)}%`, backgroundColor: color }}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onMouseMove={handleMouseMove}
      onClick={() => onEdit(trip)}
    >
      <span className="px-1.5 text-white text-[11px] font-medium truncate block leading-6 select-none drop-shadow-sm">
        {trip.customerName || trip.start}
      </span>
      {hovering && (
        <Tooltip trip={trip} style={{ left: pos.x, top: pos.y }} />
      )}
    </div>
  )
}

function DayCell({ vehicle, dayKey, onEditTrip }) {
  const weekend = WEEKEND_KEYS.includes(dayKey)
  return (
    <div className={`day-cell relative border-r border-gray-200 h-12 transition-colors ${weekend ? 'bg-slate-50' : 'bg-white'} hover:bg-blue-50/40`}>
      {vehicle.trips.map(trip => (
        <TripBlock key={trip.id} trip={trip} dayKey={dayKey} onEdit={trip => onEditTrip(vehicle, trip)} />
      ))}
    </div>
  )
}

function VehicleRow({ vehicle, onAddTrip, onEditTrip, onEditVehicle, onDeleteVehicle }) {
  return (
    <div className="flex border-b border-gray-200 group/row">
      <div
        className="shrink-0 flex items-center gap-2 px-3 border-r border-gray-200 bg-gray-50"
        style={{ width: LABEL_COL }}
      >
        <div
          className="flex-1 min-w-0 cursor-pointer rounded-md -mx-1 px-1 py-0.5 hover:bg-blue-50 transition-colors"
          onClick={() => onEditVehicle(vehicle)}
          title="Klikk for å redigere bilen"
        >
          <div className="text-xs font-semibold text-gray-800 truncate font-mono tracking-wide">{vehicle.reg}</div>
          <div className="text-[11px] text-gray-500 truncate">{vehicle.model}</div>
        </div>
        <div className="flex gap-1 shrink-0 opacity-40 group-hover/row:opacity-100 transition-opacity">
          <button
            onClick={() => onAddTrip(vehicle)}
            title="Legg til kjøring"
            className="w-6 h-6 flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white rounded-md text-sm font-bold transition-colors shadow-sm"
          >
            +
          </button>
          <button
            onClick={() => onDeleteVehicle(vehicle)}
            title="Slett bil"
            className="w-6 h-6 flex items-center justify-center bg-white border border-gray-200 hover:bg-red-500 hover:border-red-500 hover:text-white text-gray-400 rounded-md text-xs transition-colors"
          >
            ✕
          </button>
        </div>
      </div>
      <div className="flex-1 grid" style={{ gridTemplateColumns: 'repeat(7, 1fr)' }}>
        {DAYS.map(day => (
          <DayCell key={day.key} vehicle={vehicle} dayKey={day.key} onEditTrip={onEditTrip} />
        ))}
      </div>
    </div>
  )
}

export default function Timeline({ vehicles, onAddVehicle, onAddTrip, onEditTrip, onEditVehicle, onDeleteVehicle }) {
  return (
    <div className="flex-1 overflow-x-auto overflow-y-auto">
      <div className="min-w-[900px]">
        {/* Header: day labels */}
        <div className="flex border-b border-gray-200 sticky top-0 bg-white z-10 shadow-sm">
          <div className="shrink-0 flex items-end px-3 pb-1.5 border-r border-gray-200 bg-gray-50" style={{ width: LABEL_COL }}>
            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Bil</span>
          </div>
          <div className="flex-1 grid" style={{ gridTemplateColumns: 'repeat(7, 1fr)' }}>
            {DAYS.map(day => (
              <div
                key={day.key}
                className={`text-center py-2 text-xs font-semibold border-r border-gray-200 uppercase tracking-wide ${
                  WEEKEND_KEYS.includes(day.key) ? 'text-gray-400 bg-slate-50' : 'text-gray-600'
                }`}
              >
                {day.fullLabel}
              </div>
            ))}
          </div>
        </div>

        {/* Hour ruler */}
        <div className="flex border-b border-gray-200 bg-gray-50 sticky top-[37px] z-10">
          <div className="shrink-0 border-r border-gray-200" style={{ width: LABEL_COL }} />
          <div className="flex-1 grid" style={{ gridTemplateColumns: 'repeat(7, 1fr)' }}>
            {DAYS.map(day => (
              <div key={day.key} className="relative h-5 border-r border-gray-200 overflow-hidden">
                {HOURS.map(h => (
                  h % 3 === 0 && h < 24 ? (
                    <span
                      key={h}
                      className="absolute text-[9px] text-gray-400 font-mono -translate-x-1/2"
                      style={{ left: `${(h / 24) * 100}%`, top: 3 }}
                    >
                      {String(h).padStart(2, '0')}
                    </span>
                  ) : null
                ))}
                {HOURS.slice(0, 24).map(h => (
                  <div
                    key={h}
                    className={`absolute top-0 bottom-0 border-l ${h % 6 === 0 ? 'border-gray-300' : 'border-gray-200'}`}
                    style={{ left: `${(h / 24) * 100}%` }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Vehicle rows */}
        {vehicles.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-3xl">🚐</div>
            <p className="text-gray-500 text-sm">Ingen biler ennå – legg til den første for å komme i gang</p>
            <button
              onClick={onAddVehicle}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors shadow-sm"
            >
              + Legg til bil
            </button>
          </div>
        ) : (
          vehicles.map(v => (
            <VehicleRow
              key={v.id}
              vehicle={v}
              onAddTrip={onAddTrip}
              onEditTrip={onEditTrip}
              onEditVehicle={onEditVehicle}
              onDeleteVehicle={onDeleteVehicle}
            />
          ))
        )}
      </div>
    </div>
  )
}
