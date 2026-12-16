/**
 * Solar estimator constants from the approved prototype (plan/appendix-data-inventory.md section E).
 * They are the field defaults of the `solar-estimator` global, and the fallback until an editor saves it.
 * The estimator must read them from the global, never hard-code them (Phase 5).
 */
export const solarDefaults = {
  yieldKwhPerKwYear: 1450,
  panelKw: 0.585,
  areaM2PerKw: 5.5,
  co2TonnesPerKwYear: 1.115,
  treeTonnesPerYear: 0.022,
  presets: [
    { key: 'home', label: 'Home', monthlyKwh: 450, isDefault: false },
    { key: 'school', label: 'School', monthlyKwh: 2500, isDefault: false },
    { key: 'office', label: 'Office', monthlyKwh: 4000, isDefault: false },
    { key: 'clinic', label: 'Clinic', monthlyKwh: 6000, isDefault: true },
    { key: 'hospital', label: 'Hospital', monthlyKwh: 30000, isDefault: false },
    { key: 'factory', label: 'Factory', monthlyKwh: 50000, isDefault: false },
  ],
  covers: [
    { label: 'Half', fraction: 0.5, isDefault: false },
    { label: 'Most', fraction: 0.75, isDefault: true },
    { label: 'All', fraction: 1, isDefault: false },
  ],
  slider: { min: 200, max: 60000, step: 100 },
  input: { min: 50, max: 500000 },
  noteText: 'Based on about {yield} kWh a year per kW in Khyber Pakhtunkhwa.',
} as const
