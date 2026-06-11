import { useState, useRef } from 'react'
import { generateId } from '../utils/timeUtils'

const inputCls = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500'

function CostField({ label, unit, value, onChange, type = 'number', placeholder = '0' }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">
        {label} {unit && <span className="text-gray-400 font-normal">({unit})</span>}
      </label>
      <input
        type={type}
        min={type === 'number' ? '0' : undefined}
        step={type === 'number' ? '1' : undefined}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className={inputCls}
      />
    </div>
  )
}

function numToStr(value) {
  return value != null ? String(value) : ''
}

function hasAnyCost(costs) {
  return Object.values(costs ?? {}).some(v => v != null && v !== '')
}

const emptyForm = {
  reg: '', model: '', desc: '',
  leasing: '', insurance: '', service: '', tires: '', damage: '', parking: '',
  leasingStart: '', euControl: '', budgetKm: '',
}

export default function AddVehicleModal({ vehicle, onClose, onSave }) {
  const editing = !!vehicle
  const costs = vehicle?.costs ?? {}

  const [form, setForm] = useState(() => editing ? {
    reg: vehicle.reg ?? '',
    model: vehicle.model ?? '',
    desc: vehicle.desc ?? '',
    leasing: numToStr(costs.leasing),
    insurance: numToStr(costs.insurance),
    service: numToStr(costs.service),
    tires: numToStr(costs.tires),
    damage: numToStr(costs.damage),
    parking: numToStr(costs.parking),
    leasingStart: costs.leasingStart ?? '',
    euControl: costs.euControl ?? '',
    budgetKm: numToStr(costs.budgetKm),
  } : emptyForm)
  const [showCosts, setShowCosts] = useState(editing && hasAnyCost(costs))
  const [savedCount, setSavedCount] = useState(0)
  const regInputRef = useRef(null)

  const set = field => value => setForm(f => ({ ...f, [field]: value }))

  function buildVehicle() {
    return {
      id: vehicle?.id ?? generateId(),
      reg: form.reg.trim().toUpperCase(),
      model: form.model.trim(),
      desc: form.desc.trim(),
      trips: vehicle?.trips ?? [],
      costs: {
        leasing: form.leasing ? parseFloat(form.leasing) : null,
        insurance: form.insurance ? parseFloat(form.insurance) : null,
        service: form.service ? parseFloat(form.service) : null,
        tires: form.tires ? parseFloat(form.tires) : null,
        damage: form.damage ? parseFloat(form.damage) : null,
        parking: form.parking ? parseFloat(form.parking) : null,
        leasingStart: form.leasingStart || null,
        euControl: form.euControl || null,
        budgetKm: form.budgetKm ? parseFloat(form.budgetKm) : null,
      },
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.reg.trim() || !form.model.trim()) return
    onSave(buildVehicle())
    onClose()
  }

  function handleSaveAndNew() {
    if (!form.reg.trim() || !form.model.trim()) return
    onSave(buildVehicle())
    setSavedCount(c => c + 1)
    setForm(emptyForm)
    regInputRef.current?.focus()
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-gray-100 sticky top-0 bg-white z-10 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-xl">🚐</div>
            <div>
              <h2 className="text-lg font-semibold text-gray-800">{editing ? 'Rediger bil' : 'Legg til bil'}</h2>
              <p className="text-xs text-gray-400">
                {editing ? `${vehicle.reg} – ${vehicle.model}` : 'Kun reg.nr og modell er påkrevd'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {savedCount > 0 && (
            <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-3 py-2 rounded-lg">
              {savedCount} bil{savedCount !== 1 ? 'er' : ''} lagt til – fortsett med neste
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Registreringsnummer *</label>
              <input
                ref={regInputRef}
                autoFocus
                value={form.reg}
                onChange={e => set('reg')(e.target.value.toUpperCase())}
                placeholder="EK 12345"
                className={`${inputCls} font-mono tracking-wide`}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Merke / Modell *</label>
              <input
                value={form.model}
                onChange={e => set('model')(e.target.value)}
                placeholder="Ford Transit"
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Beskrivelse (valgfri)</label>
            <input
              value={form.desc}
              onChange={e => set('desc')(e.target.value)}
              placeholder="Kort beskrivelse..."
              className={inputCls}
            />
          </div>

          <button
            type="button"
            onClick={() => setShowCosts(s => !s)}
            className="w-full flex items-center justify-between border border-gray-200 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <span>Kostnader og informasjon <span className="text-gray-400 font-normal">(valgfritt – kan fylles ut senere)</span></span>
            <span className={`text-gray-400 transition-transform ${showCosts ? 'rotate-180' : ''}`}>▾</span>
          </button>

          {showCosts && (
            <div className="grid grid-cols-2 gap-3 border border-gray-100 bg-gray-50/60 rounded-xl p-3">
              <CostField label="Leasing kostnader" unit="kr/mnd" value={form.leasing} onChange={set('leasing')} />
              <CostField label="Forsikring" unit="kr/mnd" value={form.insurance} onChange={set('insurance')} />
              <CostField label="Service / vedlikehold" unit="kr/år" value={form.service} onChange={set('service')} />
              <CostField label="Dekk / dekkhotell" unit="kr/år" value={form.tires} onChange={set('tires')} />
              <CostField label="Skade / erstatninger" unit="kr" value={form.damage} onChange={set('damage')} />
              <CostField label="Parkering" unit="kr/mnd" value={form.parking} onChange={set('parking')} />
              <CostField label="Leasing start" type="date" placeholder="" value={form.leasingStart} onChange={set('leasingStart')} />
              <CostField label="EU kontroll" type="date" placeholder="" value={form.euControl} onChange={set('euControl')} />
              <div className="col-span-2">
                <CostField label="Budsjettert kilometer" unit="km/år" value={form.budgetKm} onChange={set('budgetKm')} />
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-300 text-gray-700 text-sm font-medium py-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              {savedCount > 0 ? 'Ferdig' : 'Avbryt'}
            </button>
            {!editing && (
              <button
                type="button"
                onClick={handleSaveAndNew}
                disabled={!form.reg.trim() || !form.model.trim()}
                className="flex-1 border border-blue-200 text-blue-700 text-sm font-medium py-2 rounded-lg hover:bg-blue-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Lagre + ny
              </button>
            )}
            <button
              type="submit"
              disabled={!form.reg.trim() || !form.model.trim()}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium py-2 rounded-lg transition-colors"
            >
              {editing ? 'Lagre endringer' : 'Legg til bil'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
