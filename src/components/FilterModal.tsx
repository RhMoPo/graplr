import React, { useState } from 'react'
import {
  View,
  Text,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native'
import { Belt, WeightClass, GiPreference, FilterPreferences } from '../types/database'
import { BELT_COLORS, BELT_ORDER, WEIGHT_CLASS_LABELS, WEIGHT_CLASS_ORDER } from '../constants'

interface FilterModalProps {
  visible: boolean
  onClose: () => void
  currentFilters: Partial<FilterPreferences>
  onSave: (filters: Partial<FilterPreferences>) => void
}

export default function FilterModal({ visible, onClose, currentFilters, onSave }: FilterModalProps) {
  const [minWeight, setMinWeight] = useState<number>(
    WEIGHT_CLASS_ORDER.indexOf(currentFilters.min_weight_class ?? 'rooster'),
  )
  const [maxWeight, setMaxWeight] = useState<number>(
    WEIGHT_CLASS_ORDER.indexOf(currentFilters.max_weight_class ?? 'ultra_heavy'),
  )
  const [minBelt, setMinBelt] = useState<number>(
    BELT_ORDER.indexOf(currentFilters.min_belt ?? 'white'),
  )
  const [maxBelt, setMaxBelt] = useState<number>(
    BELT_ORDER.indexOf(currentFilters.max_belt ?? 'black'),
  )
  const [maxDistance, setMaxDistance] = useState(currentFilters.max_distance_km ?? 50)
  const [giPref, setGiPref] = useState<GiPreference>(currentFilters.gi_preference ?? 'both')

  const distanceOptions = [10, 25, 50, 100, 200]

  const handleSave = () => {
    onSave({
      min_weight_class: WEIGHT_CLASS_ORDER[minWeight],
      max_weight_class: WEIGHT_CLASS_ORDER[maxWeight],
      min_belt: BELT_ORDER[minBelt],
      max_belt: BELT_ORDER[maxBelt],
      max_distance_km: maxDistance,
      gi_preference: giPref,
    })
    onClose()
  }

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>Filters</Text>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeText}>X</Text>
            </Pressable>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            <Text style={styles.sectionTitle}>Belt Range</Text>
            <View style={styles.beltRow}>
              {BELT_ORDER.map((belt, index) => {
                const isInRange = index >= minBelt && index <= maxBelt
                return (
                  <Pressable
                    key={belt}
                    style={[
                      styles.beltCircle,
                      { backgroundColor: BELT_COLORS[belt] },
                      isInRange && styles.beltSelected,
                      belt === 'white' && styles.beltWhiteBorder,
                    ]}
                    onPress={() => {
                      if (index <= minBelt) {
                        setMinBelt(index)
                      } else if (index >= maxBelt) {
                        setMaxBelt(index)
                      } else {
                        const distToMin = index - minBelt
                        const distToMax = maxBelt - index
                        if (distToMin <= distToMax) setMinBelt(index)
                        else setMaxBelt(index)
                      }
                    }}
                  >
                    <Text style={[
                      styles.beltLabel,
                      { color: belt === 'white' ? '#1A1A1A' : '#FFFFFF' },
                    ]}>
                      {belt.charAt(0).toUpperCase()}
                    </Text>
                  </Pressable>
                )
              })}
            </View>

            <Text style={styles.sectionTitle}>Weight Class Range</Text>
            <View style={styles.weightList}>
              {WEIGHT_CLASS_ORDER.map((wc, index) => {
                const isInRange = index >= minWeight && index <= maxWeight
                return (
                  <Pressable
                    key={wc}
                    style={[styles.weightItem, isInRange && styles.weightSelected]}
                    onPress={() => {
                      if (index <= minWeight) setMinWeight(index)
                      else if (index >= maxWeight) setMaxWeight(index)
                      else {
                        const distToMin = index - minWeight
                        const distToMax = maxWeight - index
                        if (distToMin <= distToMax) setMinWeight(index)
                        else setMaxWeight(index)
                      }
                    }}
                  >
                    <Text style={[styles.weightText, isInRange && styles.weightTextSelected]}>
                      {WEIGHT_CLASS_LABELS[wc]}
                    </Text>
                  </Pressable>
                )
              })}
            </View>

            <Text style={styles.sectionTitle}>Max Distance</Text>
            <View style={styles.distanceRow}>
              {distanceOptions.map((d) => (
                <Pressable
                  key={d}
                  style={[styles.distanceChip, maxDistance === d && styles.distanceSelected]}
                  onPress={() => setMaxDistance(d)}
                >
                  <Text style={[styles.distanceText, maxDistance === d && styles.distanceTextSelected]}>
                    {d} km
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.sectionTitle}>Style</Text>
            <View style={styles.giRow}>
              {(['gi', 'nogi', 'both'] as GiPreference[]).map((opt) => (
                <Pressable
                  key={opt}
                  style={[styles.giChip, giPref === opt && styles.giSelected]}
                  onPress={() => setGiPref(opt)}
                >
                  <Text style={[styles.giText, giPref === opt && styles.giTextSelected]}>
                    {opt === 'nogi' ? 'No-Gi' : opt === 'both' ? 'Both' : 'Gi'}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>

          <Pressable style={styles.saveButton} onPress={handleSave}>
            <Text style={styles.saveText}>Save Filters</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: '#1A1A1A',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2A2A2A',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  closeButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    fontSize: 18,
    color: '#9CA3AF',
    fontWeight: '600',
  },
  content: {
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 20,
    marginBottom: 12,
  },
  beltRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  beltCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.4,
  },
  beltSelected: {
    opacity: 1,
    borderWidth: 2,
    borderColor: '#E85D2C',
  },
  beltWhiteBorder: {
    borderWidth: 1,
    borderColor: '#9CA3AF',
  },
  beltLabel: {
    fontSize: 16,
    fontWeight: '700',
  },
  weightList: {
    gap: 4,
  },
  weightItem: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#2A2A2A',
  },
  weightSelected: {
    backgroundColor: '#E85D2C',
  },
  weightText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  weightTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  distanceRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  distanceChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#2A2A2A',
    minHeight: 48,
    justifyContent: 'center',
  },
  distanceSelected: {
    backgroundColor: '#E85D2C',
  },
  distanceText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  distanceTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  giRow: {
    flexDirection: 'row',
    gap: 8,
  },
  giChip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#2A2A2A',
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  giSelected: {
    backgroundColor: '#E85D2C',
  },
  giText: {
    fontSize: 14,
    color: '#9CA3AF',
    fontWeight: '600',
  },
  giTextSelected: {
    color: '#FFFFFF',
  },
  saveButton: {
    marginHorizontal: 16,
    marginTop: 20,
    backgroundColor: '#E85D2C',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 48,
  },
  saveText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
})
