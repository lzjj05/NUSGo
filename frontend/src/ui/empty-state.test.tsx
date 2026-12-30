// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { EmptyState } from './empty-state'

afterEach(cleanup)

describe('EmptyState', () => {
  it('renders a short title with an optional icon', () => {
    render(<EmptyState icon={<svg data-testid="icon" />} label="No favourites yet" />)

    const title = screen.getByText('No favourites yet')
    expect(title.closest('.recipe-empty-state')?.tagName).toBe('P')
    expect(screen.getByTestId('icon')).toBeTruthy()
    expect(screen.queryByText(/detail/)).toBeNull()
  })

  it('keeps the detail and action optional', () => {
    const { container } = render(
      <EmptyState label="No waypoints match" action={<button type="button">Clear</button>} />,
    )

    expect(screen.getByRole('button', { name: 'Clear' }).closest('.recipe-message-action')).toBeTruthy()
    expect(container.querySelector('.recipe-message-detail')).toBeNull()
  })

  it('accepts a ref, tabIndex and role for states that receive focus', () => {
    const ref = { current: null as HTMLParagraphElement | null }
    render(<EmptyState ref={ref} tabIndex={-1} role="status" label="No saved waypoints" className="layout-hook" />)

    const root = ref.current
    expect(root?.tabIndex).toBe(-1)
    expect(root?.getAttribute('role')).toBe('status')
    expect(root?.className).toBe('recipe-empty-state layout-hook')
  })
})
