import type { GlobalConfig } from 'payload'

import { anyone, isAdminOrEditor } from '@/access/roles'
import { solarDefaults as d } from '@/lib/solarDefaults'

import { revalidateGlobal } from './hooks'

const exactlyOneDefault =
  (label: string) =>
  (value: unknown): true | string => {
    const rows = Array.isArray(value) ? (value as { isDefault?: boolean }[]) : []
    if (rows.length === 0) return true
    return rows.filter((row) => row.isDefault).length === 1
      ? true
      : `Exactly one ${label} must be marked as the default.`
  }

const positive = (label: string) => (value: number | null | undefined) =>
  typeof value === 'number' && value > 0 ? true : `${label} must be more than zero.`

export const SolarEstimator: GlobalConfig = {
  slug: 'solar-estimator',
  label: 'Solar estimator',
  access: { read: anyone, update: isAdminOrEditor },
  admin: {
    group: 'Settings',
    description:
      'The numbers behind the solar estimator on the Energy page. Changing a number changes every estimate straight away.',
  },
  hooks: { afterChange: [revalidateGlobal('solar-estimator')] },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'yieldKwhPerKwYear',
          type: 'number',
          required: true,
          defaultValue: d.yieldKwhPerKwYear,
          label: 'Yield (kWh per kW per year)',
          validate: positive('Yield'),
          admin: { width: '33%' },
        },
        {
          name: 'panelKw',
          type: 'number',
          required: true,
          defaultValue: d.panelKw,
          label: 'One panel (kW)',
          validate: positive('Panel size'),
          admin: { width: '33%', step: 0.001 },
        },
        {
          name: 'areaM2PerKw',
          type: 'number',
          required: true,
          defaultValue: d.areaM2PerKw,
          label: 'Roof area (m² per kW)',
          validate: positive('Area'),
          admin: { width: '34%', step: 0.1 },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'co2TonnesPerKwYear',
          type: 'number',
          required: true,
          defaultValue: d.co2TonnesPerKwYear,
          label: 'CO₂ saved (tonnes per kW per year)',
          validate: positive('CO2 factor'),
          admin: { width: '50%', step: 0.001 },
        },
        {
          name: 'treeTonnesPerYear',
          type: 'number',
          required: true,
          defaultValue: d.treeTonnesPerYear,
          label: 'CO₂ one tree absorbs (tonnes per year)',
          validate: positive('Tree factor'),
          admin: { width: '50%', step: 0.001 },
        },
      ],
    },
    {
      name: 'presets',
      type: 'array',
      label: 'Building types',
      defaultValue: d.presets,
      validate: exactlyOneDefault('building type'),
      admin: { description: 'The quick-pick buttons. Monthly electricity use in kWh.' },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'key',
              type: 'text',
              required: true,
              label: 'Key',
              validate: (v: string | null | undefined) =>
                v && /^[a-z0-9-]+$/.test(v) ? true : 'Lowercase letters, digits and dashes only.',
              admin: { width: '25%' },
            },
            {
              name: 'label',
              type: 'text',
              required: true,
              label: 'Button text',
              admin: { width: '35%' },
            },
            {
              name: 'monthlyKwh',
              type: 'number',
              required: true,
              min: 1,
              label: 'Monthly use (kWh)',
              admin: { width: '25%', step: 1 },
            },
            {
              name: 'isDefault',
              type: 'checkbox',
              label: 'Default',
              defaultValue: false,
              admin: { width: '15%' },
            },
          ],
        },
      ],
    },
    {
      name: 'covers',
      type: 'array',
      label: 'How much to cover',
      defaultValue: d.covers,
      validate: exactlyOneDefault('coverage option'),
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'label',
              type: 'text',
              required: true,
              label: 'Button text',
              admin: { width: '40%' },
            },
            {
              name: 'fraction',
              type: 'number',
              required: true,
              min: 0.01,
              max: 1,
              label: 'Share of use (0 to 1)',
              admin: { width: '40%', step: 0.05 },
            },
            {
              name: 'isDefault',
              type: 'checkbox',
              label: 'Default',
              defaultValue: false,
              admin: { width: '20%' },
            },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'sliderMin',
          type: 'number',
          required: true,
          defaultValue: d.slider.min,
          label: 'Slider minimum (kWh)',
          admin: { width: '33%' },
        },
        {
          name: 'sliderMax',
          type: 'number',
          required: true,
          defaultValue: d.slider.max,
          label: 'Slider maximum (kWh)',
          admin: { width: '33%' },
        },
        {
          name: 'sliderStep',
          type: 'number',
          required: true,
          defaultValue: d.slider.step,
          min: 1,
          label: 'Slider step',
          admin: { width: '34%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'inputMin',
          type: 'number',
          required: true,
          defaultValue: d.input.min,
          label: 'Lowest accepted value (kWh)',
          admin: { width: '50%' },
        },
        {
          name: 'inputMax',
          type: 'number',
          required: true,
          defaultValue: d.input.max,
          label: 'Highest accepted value (kWh)',
          admin: { width: '50%' },
        },
      ],
    },
    {
      name: 'noteText',
      type: 'text',
      required: true,
      defaultValue: d.noteText,
      label: 'Note under the results',
      validate: (value: string | null | undefined) =>
        value?.includes('{yield}')
          ? true
          : 'Keep {yield} in the text so the note shows the current yield.',
      admin: { description: 'Use {yield} where the yield figure should appear.' },
    },
  ],
}
