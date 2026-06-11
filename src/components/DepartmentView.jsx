import { useState } from 'react'
import Timeline from './Timeline'
import AddVehicleModal from './AddVehicleModal'
import AddTripModal from './AddTripModal'
import EconomyPanel from './EconomyPanel'
import { TRIP_TYPES } from '../utils/timeUtils'

export default function DepartmentView({ department, onUpdateDepartment }) {
  // null = lukket, { vehicle: null } = ny bil, { vehicle } = rediger bil
  const [vehicleModal, setVehicleModal] = useState(null)
  // null = lukket, { vehicle, trip: null } = ny kjøring, { vehicle, trip } = rediger
  const [tripModal, setTripModal] = useState(null)
  const [showEconomy, setShowEconomy] = useState(true)

  function saveVehicle(vehicle) {
    const exists = department.vehicles.some(v => v.id === vehicle.id)
    onUpdateDepartment({
      ...department,
      vehicles: exists
        ? department.vehicles.map(v => (v.id === vehicle.id ? vehicle : v))
        : [...department.vehicles, vehicle],
    })
  }

  function deleteVehicle(vehicle) {
    if (!confirm(`Slett bilen "${vehicle.reg}" og alle kjøringene dens?`)) return
    onUpdateDepartment({
      ...department,
      vehicles: department.vehicles.filter(v => v.id !== vehicle.id),
    })
  }

  function saveTrip(vehicleId, trip) {
    onUpdateDepartment({
      ...department,
      vehicles: department.vehicles.map(v => {
        if (v.id !== vehicleId) return v
        const exists = v.trips.some(t => t.id === trip.id)
        return {
          ...v,
          trips: exists ? v.trips.map(t => (t.id === trip.id ? trip : t)) : [...v.trips, trip],
        }
      }),
    })
  }

  function deleteTrip(vehicleId, tripId) {
    onUpdateDepartment({
      ...department,
      vehicles: department.vehicles.map(v =>
        v.id === vehicleId ? { ...v, trips: v.trips.filter(t => t.id !== tripId) } : v
      ),
    })
  }

  const totalTrips = department.vehicles.reduce((sum, v) => sum + v.trips.length, 0)

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200 bg-white shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <h2 className="text-lg font-semibold text-gray-800 truncate">{department.name}</h2>
          <div className="hidden md:flex items-center gap-1.5 shrink-0">
            <span className="text-xs font-medium text-gray-500 bg-gray-100 rounded-full px-2.5 py-1">
              🚐 {department.vehicles.length} bil{department.vehicles.length !== 1 ? 'er' : ''}
            </span>
            <span className="text-xs font-medium text-gray-500 bg-gray-100 rounded-full px-2.5 py-1">
              📋 {totalTrips} kjøring{totalTrips !== 1 ? 'er' : ''}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {/* Legend */}
          <div className="hidden sm:flex items-center gap-3 mr-2">
            {TRIP_TYPES.map(t => (
              <div key={t.value} className="flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-sm ${t.color}`} />
                <span className="text-xs text-gray-500">{t.label}</span>
              </div>
            ))}
          </div>
          <button
            onClick={() => setShowEconomy(s => !s)}
            className="border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            {showEconomy ? 'Skjul økonomi' : 'Vis økonomi'}
          </button>
          <button
            onClick={() => setVehicleModal({ vehicle: null })}
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors shadow-sm"
          >
            + Legg til bil
          </button>
        </div>
      </div>

      <Timeline
        vehicles={department.vehicles}
        onAddVehicle={() => setVehicleModal({ vehicle: null })}
        onAddTrip={vehicle => setTripModal({ vehicle, trip: null })}
        onEditTrip={(vehicle, trip) => setTripModal({ vehicle, trip })}
        onEditVehicle={vehicle => setVehicleModal({ vehicle })}
        onDeleteVehicle={deleteVehicle}
      />

      {showEconomy && <EconomyPanel department={department} />}

      {vehicleModal && (
        <AddVehicleModal
          vehicle={vehicleModal.vehicle}
          onClose={() => setVehicleModal(null)}
          onSave={saveVehicle}
        />
      )}

      {tripModal && (
        <AddTripModal
          vehicle={tripModal.vehicle}
          trip={tripModal.trip}
          onClose={() => setTripModal(null)}
          onSave={trip => { saveTrip(tripModal.vehicle.id, trip); setTripModal(null) }}
          onDelete={tripId => deleteTrip(tripModal.vehicle.id, tripId)}
        />
      )}
    </div>
  )
}
