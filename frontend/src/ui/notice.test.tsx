// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { Notice } from './notice'

afterEach(cleanup)

describe('Notice', () => {
  it('defaults to the neutral tone', () => {
    render(<Notice role="status" label="Notifications are off" detail="Allow in browser settings." />)

    const root = screen.getByRole('status').closest('.recipe-notice') as HTMLElement
    expect(root.className).toBe('recipe-notice recipe-notice--neutral')
    expect(screen.getByText('Allow in browser settings.').className).toBe('recipe-message-detail')
  })

  it('supports warning and error tones with an action', () => {
    const { rerender } = render(
      <Notice tone="warning" role="status" icon={<svg data-testid="icon" />} label="Simulated journey" detail="Test times, not live arrivals." />,
    )
    expect(screen.getByRole('status').closest('.recipe-notice--warning')).toBeTruthy()
    expect(screen.getByTestId('icon')).toBeTruthy()

    rerender(
      <Notice tone="error" role="alert" label="Couldn’t calculate journey" action={<button type="button">Try again</button>} />,
    )
    expect(screen.getByRole('alert').closest('.recipe-notice--error')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Try again' }).closest('.recipe-message-action')).toBeTruthy()
  })

  it('keeps an empty live region mounted without visible content', () => {
    render(<Notice tone="error" role="alert" label="" icon={<svg data-testid="icon" />} />)

    const alert = screen.getByRole('alert')
    expect(alert.className).toBe('recipe-notice recipe-notice--error')
    expect(alert.childNodes).toHaveLength(0)
    expect(screen.queryByTestId('icon')).toBeNull()
  })
})
