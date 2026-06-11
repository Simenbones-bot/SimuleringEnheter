import { timeToMinutes } from './timeUtils'

// Gjennomsnittlig antall uker per måned (52 uker / 12 måneder)
export const WEEKS_PER_MONTH = 52 / 12

export function tripWeeklyHours(trip) {
  const days = trip.days?.length ?? 0
  const minutes = timeToMinutes(trip.end) - timeToMinutes(trip.start)
  return (Math.max(minutes, 0) / 60) * days
}

export function tripWeeklyRevenue(trip) {
  return tripWeeklyHours(trip) * (trip.revenuePerHour ?? 0)
}

export function tripWeeklyKm(trip) {
  return (trip.km ?? 0) * (trip.days?.length ?? 0)
}

export function vehicleWeeklySummary(vehicle) {
  return (vehicle.trips ?? []).reduce(
    (acc, trip) => ({
      hours: acc.hours + tripWeeklyHours(trip),
      revenue: acc.revenue + tripWeeklyRevenue(trip),
      km: acc.km + tripWeeklyKm(trip),
    }),
    { hours: 0, revenue: 0, km: 0 }
  )
}

// Månedskostnad: faste mnd-kostnader + årskostnader (inkl. skade) fordelt på 12
export function vehicleMonthlyCost(vehicle) {
  const c = vehicle.costs ?? {}
  const monthly = (c.leasing ?? 0) + (c.insurance ?? 0) + (c.parking ?? 0)
  const annual = (c.service ?? 0) + (c.tires ?? 0) + (c.damage ?? 0)
  return monthly + annual / 12
}

export function vehicleEconomy(vehicle) {
  const weekly = vehicleWeeklySummary(vehicle)
  const monthlyRevenue = weekly.revenue * WEEKS_PER_MONTH
  const monthlyCost = vehicleMonthlyCost(vehicle)
  const budgetKm = vehicle.costs?.budgetKm ?? null
  const budgetKmPerWeek = budgetKm ? budgetKm / 52 : null
  return {
    weeklyHours: weekly.hours,
    weeklyKm: weekly.km,
    budgetKmPerWeek,
    kmUtilization: budgetKmPerWeek ? weekly.km / budgetKmPerWeek : null,
    monthlyRevenue,
    monthlyCost,
    monthlyResult: monthlyRevenue - monthlyCost,
  }
}

export function departmentEconomy(department) {
  return (department.vehicles ?? []).reduce(
    (acc, vehicle) => {
      const e = vehicleEconomy(vehicle)
      return {
        weeklyHours: acc.weeklyHours + e.weeklyHours,
        weeklyKm: acc.weeklyKm + e.weeklyKm,
        monthlyRevenue: acc.monthlyRevenue + e.monthlyRevenue,
        monthlyCost: acc.monthlyCost + e.monthlyCost,
        monthlyResult: acc.monthlyResult + e.monthlyResult,
      }
    },
    { weeklyHours: 0, weeklyKm: 0, monthlyRevenue: 0, monthlyCost: 0, monthlyResult: 0 }
  )
}

export function formatKr(value) {
  return Math.round(value).toLocaleString('nb-NO') + ' kr'
}

export function formatNumber(value, decimals = 1) {
  return value.toLocaleString('nb-NO', { minimumFractionDigits: 0, maximumFractionDigits: decimals })
}
