import { useState, useEffect } from 'react'
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useRouter } from 'expo-router'
import * as ImagePicker from 'expo-image-picker'
import * as Location from 'expo-location'
import { Belt, WeightClass, GiPreference } from '../src/types/database'
import { BELT_COLORS, BELT_ORDER, WEIGHT_CLASS_LABELS, WEIGHT_CLASS_ORDER } from '../src/constants'
import { useProfileStore } from '../src/stores/profileStore'
import PhotoGrid from '../src/components/PhotoGrid'

export default function EditProfileScreen() {
  const router = useRouter()
  const { profile, photos, updateProfile, fetchPhotos, addPhoto, deletePhoto } = useProfileStore()

  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [isDetectingLocation, setIsDetectingLocation] = useState(false)

  const [displayName, setDisplayName] = useState('')
  const [weightClass, setWeightClass] = useState<WeightClass>('middle')
  const [belt, setBelt] = useState<Belt>('white')
  const [stripes, setStripes] = useState(0)
  const [giPreference, setGiPreference] = useState<GiPreference>('both')
  const [locationCity, setLocationCity] = useState('')
  const [locationLat, setLocationLat] = useState(0)
  const [locationLng, setLocationLng] = useState(0)
  const [homeGym, setHomeGym] = useState('')
  const [bio, setBio] = useState('')

  useEffect(() => {
    fetchPhotos()
  }, [])

  useEffect(() => {
    if (!profile) return
    setDisplayName(profile.display_name)
    setWeightClass(profile.weight_class)
    setBelt(profile.belt)
    setStripes(profile.stripes)
    setGiPreference(profile.gi_preference)
    setLocationCity(profile.location_city)
    setLocationLat(profile.location_lat)
    setLocationLng(profile.location_lng)
    setHomeGym(profile.home_gym ?? '')
    setBio(profile.bio ?? '')
  }, [profile])

  const handleAddPhoto = async (position: number) => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.8,
    })
    if (!result.canceled && result.assets[0]) {
      setIsUploading(true)
      try {
        await addPhoto(result.assets[0].uri, position)
      } catch (error: any) {
        Alert.alert('Error', error.message || 'Failed to upload photo.')
      } finally {
        setIsUploading(false)
      }
    }
  }

  const handleDeletePhoto = (photoId: string, position: number) => {
    Alert.alert('Remove Photo', 'Are you sure you want to remove this photo?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await deletePhoto(photoId, position)
          } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to remove photo.')
          }
        },
      },
    ])
  }

  const requestLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync()
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Location permission is required to find nearby training partners.')
      return
    }
    setIsDetectingLocation(true)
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
    } finally {
      setIsDetectingLocation(false)
    }
  }

  const handleSave = async () => {
    if (!displayName.trim()) {
      Alert.alert('Error', 'Please enter a display name.')
      return
    }
    setIsSaving(true)
    try {
      await updateProfile({
        display_name: displayName.trim(),
        weight_class: weightClass,
        belt,
        stripes,
        gi_preference: giPreference,
        location_lat: locationLat,
        location_lng: locationLng,
        location_city: locationCity || 'Unknown',
        home_gym: homeGym.trim() || null,
        bio: bio.trim() || null,
      })

      router.back()
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save profile.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable style={styles.headerBackButton} onPress={() => router.back()}>
          <Text style={styles.headerBackText}>Cancel</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Photos */}
        <Text style={styles.label}>Photos</Text>
        <PhotoGrid
          photos={photos}
          isUploading={isUploading}
          onAddPhoto={handleAddPhoto}
          onDeletePhoto={handleDeletePhoto}
        />

        {/* Display Name */}
        <Text style={styles.label}>Display Name</Text>
        <TextInput
          style={styles.input}
          value={displayName}
          onChangeText={setDisplayName}
          placeholder="Display name"
          placeholderTextColor="#9CA3AF"
          maxLength={30}
        />

        {/* Weight Class */}
        <Text style={styles.label}>Weight Class</Text>
        <ScrollView style={styles.weightScroll} nestedScrollEnabled showsVerticalScrollIndicator={false}>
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

        {/* Belt */}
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

        {/* Stripes */}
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

        {/* Gi Preference */}
        <Text style={styles.label}>Preferred Style</Text>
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

        {/* Location */}
        <Text style={styles.label}>Location</Text>
        <Pressable style={styles.locationButton} onPress={requestLocation} disabled={isDetectingLocation}>
          {isDetectingLocation ? (
            <ActivityIndicator color="#E85D2C" />
          ) : (
            <Text style={styles.locationButtonText}>
              {locationCity ? `${locationCity} — Re-detect` : 'Detect My Location'}
            </Text>
          )}
        </Pressable>

        {/* Home Gym */}
        <Text style={styles.label}>Home Gym</Text>
        <TextInput
          style={styles.input}
          value={homeGym}
          onChangeText={setHomeGym}
          placeholder="Home gym (optional)"
          placeholderTextColor="#9CA3AF"
        />

        {/* Bio */}
        <Text style={styles.label}>Bio</Text>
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
      </ScrollView>

      {/* Save Button */}
      <View style={styles.footer}>
        <Pressable style={styles.saveButton} onPress={handleSave} disabled={isSaving}>
          {isSaving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.saveText}>Save Changes</Text>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#2A2A2A',
  },
  headerBackButton: {
    paddingVertical: 4,
    paddingRight: 12,
  },
  headerBackText: {
    fontSize: 16,
    color: '#E85D2C',
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSpacer: {
    width: 60,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 20,
    marginBottom: 8,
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
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  saveButton: {
    backgroundColor: '#E85D2C',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  saveText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
})
