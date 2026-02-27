import React from 'react'
import { render, screen } from '@testing-library/react-native'
import EmptyState from '../EmptyState'

describe('EmptyState', () => {
  it('renders title text', () => {
    render(<EmptyState title="No matches yet" subtitle="Keep swiping!" />)

    expect(screen.getByText('No matches yet')).toBeTruthy()
  })

  it('renders subtitle text', () => {
    render(<EmptyState title="No matches yet" subtitle="Keep swiping to find training partners" />)

    expect(screen.getByText('Keep swiping to find training partners')).toBeTruthy()
  })

  it('renders both title and subtitle together', () => {
    render(<EmptyState title="Empty stack" subtitle="Check back later" />)

    expect(screen.getByText('Empty stack')).toBeTruthy()
    expect(screen.getByText('Check back later')).toBeTruthy()
  })
})
