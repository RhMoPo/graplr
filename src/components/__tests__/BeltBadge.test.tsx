import React from 'react'
import { render, screen } from '@testing-library/react-native'
import BeltBadge from '../BeltBadge'
import { BELT_COLORS } from '../../constants'
import { Belt } from '../../types/database'

describe('BeltBadge', () => {
  it('renders belt name text (capitalized)', () => {
    render(<BeltBadge belt="purple" />)

    expect(screen.getByText('Purple')).toBeTruthy()
  })

  it.each([
    ['white', BELT_COLORS.white],
    ['blue', BELT_COLORS.blue],
    ['purple', BELT_COLORS.purple],
    ['brown', BELT_COLORS.brown],
    ['black', BELT_COLORS.black],
  ] as [Belt, string][])('applies correct color for %s belt', (belt, expectedColor) => {
    const { toJSON } = render(<BeltBadge belt={belt} />)

    const tree = toJSON() as any
    // The outer View should have the background color set
    const bgColor = tree.props?.style?.find
      ? tree.props.style.find((s: any) => s.backgroundColor)?.backgroundColor
      : tree.props?.style?.backgroundColor
    expect(bgColor).toBe(expectedColor)
  })

  it('renders stripes when provided', () => {
    const { toJSON } = render(<BeltBadge belt="blue" stripes={3} />)

    const tree = toJSON() as any
    // The stripe container should have 3 stripe views
    // Structure: View > [Text, View(stripes) > [View, View, View]]
    const children = tree.children
    // Last child should be the stripes container
    const stripesContainer = children[children.length - 1]
    expect(stripesContainer.children).toHaveLength(3)
  })

  it('does not render stripes when 0', () => {
    const { toJSON } = render(<BeltBadge belt="white" stripes={0} />)

    const tree = toJSON() as any
    // Should only have the text child, no stripes container
    expect(tree.children).toHaveLength(1)
  })
})
