import { useState } from 'react'
import { generateId } from '../utils/timeUtils'

export default function Sidebar({ departments, activeDeptId, currentUser, syncing, onSelect, onAdd, onDelete, onLogout, onOpenUserMgmt }) {
  const [newName, setNewName] = useState('')
  const [adding, setAdding] = useState(false)

  function handleAdd() {
    const name = newName.trim()
    if (!name) return
    onAdd({ id: generateId(), name, vehicles: [] })
    setNewName('')
    setAdding(false)
  }

  return (
    <aside className="w-64 min-h-screen bg-slate-900 text-white flex flex-col shrink-0">
      <div className="p-4 border-b border-slate-700/60">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-lg shadow-md shrink-0">🚐</div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-white truncate">Varebil-simulator</h1>
              {syncing && <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse shrink-0" title="Synkroniserer..." />}
            </div>
            <p className="text-[11px] text-slate-400">Avdelingsplanlegger</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider px-3 pb-1">Avdelinger</p>
        {departments.map(dept => (
          <div
            key={dept.id}
            className={`group flex items-center justify-between rounded-lg px-3 py-2 cursor-pointer transition-colors ${
              dept.id === activeDeptId
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
            onClick={() => onSelect(dept.id)}
          >
            <span className="text-sm font-medium truncate">{dept.name}</span>
            <div className="flex items-center gap-1.5 shrink-0 ml-2">
              <span className={`text-[10px] font-semibold rounded-full px-1.5 py-0.5 ${
                dept.id === activeDeptId ? 'bg-blue-500/70 text-blue-50' : 'bg-slate-700 text-slate-400'
              }`}>
                {dept.vehicles?.length ?? 0}
              </span>
              <button
                onClick={e => {
                  e.stopPropagation()
                  if (confirm(`Slett avdelingen "${dept.name}"? Alle biler og kjøringer i avdelingen slettes.`)) {
                    onDelete(dept.id)
                  }
                }}
                className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-400 text-xs leading-none transition-opacity"
                title="Slett avdeling"
              >
                ✕
              </button>
            </div>
          </div>
        ))}

        {departments.length === 0 && (
          <p className="text-slate-500 text-xs px-3 py-2">Ingen avdelinger ennå</p>
        )}
      </nav>

      <div className="p-3 border-t border-slate-700/60 space-y-2">
        {adding ? (
          <div className="space-y-2">
            <input
              autoFocus
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleAdd(); if (e.key === 'Escape') setAdding(false) }}
              placeholder="Avdelingsnavn..."
              className="w-full bg-slate-800 text-white text-sm rounded-lg px-2.5 py-1.5 outline-none focus:ring-2 focus:ring-blue-500 placeholder-slate-500"
            />
            <div className="flex gap-2">
              <button
                onClick={handleAdd}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium py-1.5 rounded-lg transition-colors"
              >
                Legg til
              </button>
              <button
                onClick={() => { setAdding(false); setNewName('') }}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-white text-xs py-1.5 rounded-lg transition-colors"
              >
                Avbryt
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setAdding(true)}
            className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium py-2 rounded-lg transition-colors"
          >
            + Ny avdeling
          </button>
        )}

        {currentUser?.role === 'admin' && (
          <button
            onClick={onOpenUserMgmt}
            className="w-full bg-slate-800/60 hover:bg-slate-700 text-slate-300 text-xs font-medium py-1.5 rounded-lg transition-colors"
          >
            Administrer brukere
          </button>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-slate-700/60">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-200 uppercase shrink-0">
              {currentUser?.username?.[0] ?? '?'}
            </div>
            <div className="text-xs truncate">
              <span className="text-slate-200 font-medium block truncate">{currentUser?.username}</span>
              {currentUser?.role === 'admin' && <span className="text-[10px] text-blue-400">admin</span>}
            </div>
          </div>
          <button
            onClick={onLogout}
            className="text-xs text-slate-400 hover:text-white transition-colors ml-2 shrink-0"
            title="Logg ut"
          >
            Logg ut
          </button>
        </div>
      </div>
    </aside>
  )
}
