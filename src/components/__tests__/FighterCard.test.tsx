import React from 'react'
import { render, screen } from '@testing-library/react-native'
import FighterCard from '../FighterCard'
import { createProfile } from '../../test/factories'
import { WEIGHT_CLASS_LABELS } from '../../constants'

describe('FighterCard', () => {
  it('renders display_name', () => {
    const profile = createProfile({ display_name: 'Marcelo Garcia' })

    render(<FighterCard profile={profile} />)

    expect(screen.getByText('Marcelo Garcia')).toBeTruthy()
  })

  it('renders weight class label', () => {
    const profile = createProfile({ weight_class: 'middle' })

    render(<FighterCard profile={profile} />)

    expect(screen.getByText(WEIGHT_CLASS_LABELS.middle)).toBeTruthy()
  })

  it('renders belt information via BeltBadge', () => {
    const profile = createProfile({ belt: 'purple' })

    render(<FighterCard profile={profile} />)

    expect(screen.getByText('Purple')).toBeTruthy()
  })

  it('renders home gym when provided', () => {
    const profile = createProfile({ home_gym: 'Gracie Barra HQ' })

    render(<FighterCard profile={profile} />)

    expect(screen.getByText('Gracie Barra HQ')).toBeTruthy()
  })

  it('renders bio when provided', () => {
    const profile = createProfile({ bio: 'Love to train' })

    render(<FighterCard profile={profile} />)

    expect(screen.getByText('Love to train')).toBeTruthy()
  })

  it('renders distance when provided', () => {
    const profile = createProfile()

    render(<FighterCard profile={profile} distance={5.7} />)

    expect(screen.getByText('6 km')).toBeTruthy()
  })
})
