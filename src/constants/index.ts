import { WeightClass, Belt } from '../types/database'

export const BELT_COLORS: Record<Belt, string> = {
  white: '#F5F5F5', blue: '#1E40AF', purple: '#7C3AED', brown: '#92400E', black: '#1A1A1A',
} as const

export const WEIGHT_CLASS_LABELS: Record<WeightClass, string> = {
  rooster: 'Rooster (57.5kg)', light_feather: 'Light Feather (64kg)', feather: 'Feather (70kg)',
  light: 'Light (76kg)', middle: 'Middle (82.3kg)', medium_heavy: 'Medium Heavy (88.3kg)',
  heavy: 'Heavy (94.3kg)', super_heavy: 'Super Heavy (100.5kg)', ultra_heavy: 'Ultra Heavy (100.5kg+)',
} as const

export const WEIGHT_CLASS_ORDER: WeightClass[] = ['rooster','light_feather','feather','light','middle','medium_heavy','heavy','super_heavy','ultra_heavy']
export const BELT_ORDER: Belt[] = ['white','blue','purple','brown','black']
