import { useState } from 'react'
import { View, Text, Pressable, TextInput, Modal, ScrollView, StyleSheet } from 'react-native'

const REASONS = [
  'Inappropriate behavior',
  'Fake profile',
  'Spam',
  'Harassment',
  'Other',
] as const

interface ReportModalProps {
  visible: boolean
  onClose: () => void
  onSubmit: (reason: string, details?: string) => void
}

export default function ReportModal({ visible, onClose, onSubmit }: ReportModalProps) {
  const [selectedReason, setSelectedReason] = useState<string | null>(null)
  const [details, setDetails] = useState('')

  const handleClose = () => {
    setSelectedReason(null)
    setDetails('')
    onClose()
  }

  const handleSubmit = () => {
    if (!selectedReason) return
    onSubmit(selectedReason, selectedReason === 'Other' ? details : undefined)
    setSelectedReason(null)
    setDetails('')
  }

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Report User</Text>
            <Pressable onPress={handleClose}>
              <Text style={styles.closeText}>Cancel</Text>
            </Pressable>
          </View>

          <ScrollView style={styles.scroll}>
            <Text style={styles.subtitle}>Why are you reporting this user?</Text>

            {REASONS.map((reason) => (
              <Pressable
                key={reason}
                style={[
                  styles.reasonOption,
                  selectedReason === reason && styles.reasonOptionSelected,
                ]}
                onPress={() => setSelectedReason(reason)}
              >
                <Text
                  style={[
                    styles.reasonText,
                    selectedReason === reason && styles.reasonTextSelected,
                  ]}
                >
                  {reason}
                </Text>
              </Pressable>
            ))}

            {selectedReason === 'Other' && (
              <TextInput
                style={styles.detailsInput}
                placeholder="Please provide more details..."
                placeholderTextColor="#9CA3AF"
                value={details}
                onChangeText={setDetails}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            )}
          </ScrollView>

          <Pressable
            style={[styles.submitButton, !selectedReason && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={!selectedReason}
          >
            <Text style={[styles.submitText, !selectedReason && styles.submitTextDisabled]}>
              Submit Report
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#0A0A0A',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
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
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  closeText: {
    fontSize: 16,
    color: '#9CA3AF',
  },
  scroll: {
    paddingHorizontal: 16,
  },
  subtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 16,
    marginBottom: 12,
  },
  reasonOption: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  reasonOptionSelected: {
    borderColor: '#E85D2C',
    backgroundColor: 'rgba(232, 93, 44, 0.1)',
  },
  reasonText: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  reasonTextSelected: {
    color: '#E85D2C',
  },
  detailsInput: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 14,
    color: '#FFFFFF',
    fontSize: 14,
    minHeight: 100,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    marginTop: 4,
  },
  submitButton: {
    backgroundColor: '#E85D2C',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 16,
    minHeight: 48,
    justifyContent: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#1A1A1A',
  },
  submitText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  submitTextDisabled: {
    color: '#9CA3AF',
  },
})
