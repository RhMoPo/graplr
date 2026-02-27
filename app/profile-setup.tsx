import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  Pressable,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import * as ImagePicker from 'expo-image-picker'
import * as Location from 'expo-location'
import { Belt, WeightClass, GiPreference, ProfileInsert } from '../src/types/database'
import { BELT_COLORS, BELT_ORDER, WEIGHT_CLASS_LABELS, WEIGHT_CLASS_ORDER } from '../src/constants'
import { profileService } from '../src/services/profileService'
import { photoService } from '../src/services/photoService'
import { useAuthStore } from '../src/stores/authStore'
import { useProfileStore } from '../src/stores/profileStore'

const TOTAL_STEPS = 5

export default function ProfileSetupScreen() {
  const router = useRouter()
  const { user } = useAuthStore()
  const { fetchProfile } = useProfileStore()

  const [step, setStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [displayName, setDisplayName] = useState('')
  const [avatarUri, setAvatarUri] = useState<string | null>(null)
  const [weightClass, setWeightClass] = useState<WeightClass>('middle')
  const [belt, setBelt] = useState<Belt>('white')
  const [stripes, setStripes] = useState(0)
  const [giPreference, setGiPreference] = useState<GiPreference>('both')
  const [locationCity, setLocationCity] = useState('')
  const [locationLat, setLocationLat] = useState(0)
  const [locationLng, setLocationLng] = useState(0)
  const [homeGym, setHomeGym] = useState('')
  const [bio, setBio] = useState('')

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    })
    if (!result.canceled && result.assets[0]) {
      setAvatarUri(result.assets[0].uri)
    }
  }

  const requestLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync()
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Location permission is required to find nearby training partners.')
      return
    }
    try {
      const loc = await Location.getCurrentPositionAsync({})
      setLocationLat(loc.coords.latitude)
      setLocationLng(loc.coords.longitude)
      const [geo] = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      })
      if (geo) {
        setLocationCity([geo.city, geo.region].filter(Boolean).join(', '))
      }
    } catch {
      Alert.alert('Error', 'Could not get your location. Please try again.')
    }
  }

  const handleFinish = async () => {
    if (!user) return
    if (!displayName.trim()) {
      Alert.alert('Error', 'Please enter a display name.')
      return
    }
    setIsSubmitting(true)
    try {
      const profileData: ProfileInsert = {
        id: user.id,
        display_name: displayName.trim(),
        avatar_url: null,
        weight_class: weightClass,
        belt,
        stripes,
        gi_preference: giPreference,
        home_gym: homeGym.trim() || null,
        location_lat: locationLat,
        location_lng: locationLng,
        location_city: locationCity || 'Unknown',
        bio: bio.trim() || null,
        date_of_birth: '2000-01-01',
      }
      await profileService.create(profileData)

      if (avatarUri) {
        await photoService.addPhoto(user.id, avatarUri, 0)
      }

      await fetchProfile()
      router.replace('/(tabs)/swipe')
    } catch (error: any) {
      console.error('Profile setup error:', error)
      Alert.alert('Error', error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderStepIndicator = () => (
    <View style={styles.stepIndicator}>
      {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
        <View
          key={i}
          style={[
            styles.stepDot,
            i + 1 <= step ? styles.stepDotActive : styles.stepDotInactive,
          ]}
        />
      ))}
    </View>
  )

  const renderStep1 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>What should we call you?</Text>
      <Pressable style={styles.avatarPicker} onPress={pickImage}>
        {avatarUri ? (
          <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarPlaceholderText}>+</Text>
            <Text style={styles.avatarHint}>Add Photo</Text>
          </View>
        )}
      </Pressable>
      <TextInput
        style={styles.input}
        value={displayName}
        onChangeText={setDisplayName}
        placeholder="Display name"
        placeholderTextColor="#9CA3AF"
        maxLength={30}
      />
    </View>
  )

  const renderStep2 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Your BJJ level</Text>

      <Text style={styles.label}>Weight Class</Text>
      <ScrollView style={styles.weightScroll} showsVerticalScrollIndicator={false}>
        {WEIGHT_CLASS_ORDER.map((wc) => (
          <Pressable
            key={wc}
            style={[styles.weightOption, weightClass === wc && styles.weightOptionSelected]}
            onPress={() => setWeightClass(wc)}
          >
            <Text style={[styles.weightOptionText, weightClass === wc && styles.weightOptionTextSelected]}>
              {WEIGHT_CLASS_LABELS[wc]}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <Text style={styles.label}>Belt</Text>
      <View style={styles.beltRow}>
        {BELT_ORDER.map((b) => (
          <Pressable
            key={b}
            style={[
              styles.beltCircle,
              { backgroundColor: BELT_COLORS[b] },
              belt === b && styles.beltCircleSelected,
              b === 'white' && styles.beltCircleWhite,
            ]}
            onPress={() => setBelt(b)}
          >
            <Text style={[styles.beltText, { color: b === 'white' ? '#1A1A1A' : '#FFFFFF' }]}>
              {b.charAt(0).toUpperCase()}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Stripes</Text>
      <View style={styles.stripesRow}>
        {[0, 1, 2, 3, 4].map((s) => (
          <Pressable
            key={s}
            style={[styles.stripeButton, stripes === s && styles.stripeButtonSelected]}
            onPress={() => setStripes(s)}
          >
            <Text style={[styles.stripeText, stripes === s && styles.stripeTextSelected]}>{s}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )

  const renderStep3 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Preferred style</Text>
      <View style={styles.giOptions}>
        {([
          { value: 'gi' as GiPreference, label: 'Gi' },
          { value: 'nogi' as GiPreference, label: 'No-Gi' },
          { value: 'both' as GiPreference, label: 'Both' },
        ]).map((opt) => (
          <Pressable
            key={opt.value}
            style={[styles.giCard, giPreference === opt.value && styles.giCardSelected]}
            onPress={() => setGiPreference(opt.value)}
          >
            <Text style={[styles.giCardText, giPreference === opt.value && styles.giCardTextSelected]}>
              {opt.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  )

  const renderStep4 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Where do you train?</Text>
      <Pressable style={styles.locationButton} onPress={requestLocation}>
        <Text style={styles.locationButtonText}>
          {locationCity ? locationCity : 'Detect My Location'}
        </Text>
      </Pressable>
      <TextInput
        style={styles.input}
        value={homeGym}
        onChangeText={setHomeGym}
        placeholder="Home gym (optional)"
        placeholderTextColor="#9CA3AF"
      />
    </View>
  )

  const renderStep5 = () => (
    <View style={styles.stepContent}>
      <Text style={styles.stepTitle}>Tell us about yourself</Text>
      <TextInput
        style={[styles.input, styles.bioInput]}
        value={bio}
        onChangeText={(t) => setBio(t.slice(0, 300))}
        placeholder="Bio (optional)"
        placeholderTextColor="#9CA3AF"
        multiline
        maxLength={300}
      />
      <Text style={styles.charCount}>{bio.length}/300</Text>
    </View>
  )

  const steps = [renderStep1, renderStep2, renderStep3, renderStep4, renderStep5]

  return (
    <SafeAreaView style={styles.container}>
      {renderStepIndicator()}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {steps[step - 1]()}
      </ScrollView>
      <View style={styles.nav}>
        {step > 1 && (
          <Pressable style={styles.backButton} onPress={() => setStep(step - 1)}>
            <Text style={styles.backText}>Back</Text>
          </Pressable>
        )}
        <Pressable
          style={[styles.nextButton, step === 1 && styles.nextButtonFull]}
          onPress={step < TOTAL_STEPS ? () => setStep(step + 1) : handleFinish}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.nextText}>
              {step < TOTAL_STEPS ? 'Next' : "Let's Go!"}
            </Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0A',
  },
  stepIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  stepDot: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  stepDotActive: {
    backgroundColor: '#E85D2C',
  },
  stepDotInactive: {
    backgroundColor: '#2A2A2A',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  stepContent: {
    gap: 16,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 8,
  },
  input: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#FFFFFF',
    minHeight: 48,
  },
  bioInput: {
    height: 120,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'right',
  },
  avatarPicker: {
    alignSelf: 'center',
    marginVertical: 8,
  },
  avatarImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  avatarPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#1A1A1A',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#2A2A2A',
    borderStyle: 'dashed',
  },
  avatarPlaceholderText: {
    fontSize: 32,
    color: '#9CA3AF',
  },
  avatarHint: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
  },
  weightScroll: {
    maxHeight: 200,
  },
  weightOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#1A1A1A',
    marginBottom: 4,
    minHeight: 48,
    justifyContent: 'center',
  },
  weightOptionSelected: {
    backgroundColor: '#E85D2C',
  },
  weightOptionText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  weightOptionTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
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
  },
  beltCircleSelected: {
    borderWidth: 3,
    borderColor: '#E85D2C',
  },
  beltCircleWhite: {
    borderWidth: 1,
    borderColor: '#9CA3AF',
  },
  beltText: {
    fontSize: 16,
    fontWeight: '700',
  },
  stripesRow: {
    flexDirection: 'row',
    gap: 8,
  },
  stripeButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1A1A1A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stripeButtonSelected: {
    backgroundColor: '#E85D2C',
  },
  stripeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  stripeTextSelected: {
    color: '#FFFFFF',
  },
  giOptions: {
    gap: 12,
  },
  giCard: {
    backgroundColor: '#1A1A1A',
    borderRadius: 16,
    paddingVertical: 24,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  giCardSelected: {
    borderColor: '#E85D2C',
    backgroundColor: '#2A2A2A',
  },
  giCardText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  giCardTextSelected: {
    color: '#FFFFFF',
  },
  locationButton: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  locationButtonText: {
    fontSize: 16,
    color: '#E85D2C',
    fontWeight: '600',
  },
  nav: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  backButton: {
    flex: 1,
    backgroundColor: '#2A2A2A',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  backText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  nextButton: {
    flex: 2,
    backgroundColor: '#E85D2C',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  nextButtonFull: {
    flex: 1,
  },
  nextText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
})
