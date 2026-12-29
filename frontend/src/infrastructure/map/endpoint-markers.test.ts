// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Map } from 'maplibre-gl'

const markerHarness = vi.hoisted(() => ({
  markers: [] as Array<{
    element: HTMLDivElement
    coordinate: readonly [number, number] | null
    popupContent: HTMLElement | null
  }>,
}))

vi.mock('maplibre-gl', () => ({
  Marker: class {
    private readonly record: typeof markerHarness.markers[number]

    constructor(options: { element: HTMLDivElement }) {
      this.record = { element: options.element, coordinate: null, popupContent: null }
      markerHarness.markers.push(this.record)
    }

    setLngLat(coordinate: readonly [number, number]) {
      this.record.coordinate = coordinate
      return this
    }

    setPopup(popup: { content: HTMLElement | null }) {
      this.record.popupContent = popup.content
      return this
    }

    addTo() {
      return this
    }

    remove() {}
  },
  Popup: class {
    content: HTMLElement | null = null

    constructor(options: { offset: number }) { void options }

    setDOMContent(content: HTMLElement) {
      this.content = content
      return this
    }

    remove() {}
  },
}))

import { createTripEndpointMarkers, getTripEndpointMarkerClass } from './endpoint-markers'

afterEach(() => {
  markerHarness.markers.length = 0
})

describe('trip endpoint marker suppression', () => {
  it('omits only the origin circle when the visible Current location dot already marks it', () => {
    createTripEndpointMarkers(
      {} as Map,
      {
        origin: { kind: 'venue', id: 'ONE' },
        destination: { kind: 'venue', id: 'TWO' },
      },
      {
        ONE: { kind: 'room', roomName: 'One', location: { x: 103.7, y: 1.3 } },
        TWO: { kind: 'room', roomName: 'Two', location: { x: 103.8, y: 1.4 } },
      },
      null,
      null,
      { hideOrigin: true },
    )

    expect(markerHarness.markers).toHaveLength(1)
    expect(markerHarness.markers[0]?.element.className).toContain('trip-endpoint-marker-destination')
    // The destination keeps its own coordinate, so suppression never moves the destination.
    expect(markerHarness.markers[0]?.coordinate).toEqual([103.8, 1.4])
  })

  it('keeps both endpoint markers when suppression is not requested', () => {
    createTripEndpointMarkers(
      {} as Map,
      {
        origin: { kind: 'venue', id: 'ONE' },
        destination: { kind: 'venue', id: 'TWO' },
      },
      {
        ONE: { kind: 'room', roomName: 'One', location: { x: 103.7, y: 1.3 } },
        TWO: { kind: 'room', roomName: 'Two', location: { x: 103.8, y: 1.4 } },
      },
      null,
    )

    expect(markerHarness.markers).toHaveLength(2)
  })
})

describe('Current location endpoint markers', () => {
  it('uses the frozen coordinate and identifier-free label for the green origin pin', () => {
    const origin = {
      kind: 'current-location' as const,
      coordinate: { longitude: 103.7844, latitude: 1.2933 },
    }
    const markers = createTripEndpointMarkers(
      {} as Map,
      { origin, destination: null },
      {},
      null,
    )

    const marker = markerHarness.markers[0]
    expect(marker?.coordinate).toEqual([103.7844, 1.2933])
    expect(marker?.element.className).toBe(getTripEndpointMarkerClass('origin'))
    expect(marker?.element.getAttribute('aria-label')).toBe('Origin: Current location')
    expect(marker?.popupContent?.textContent).toContain('Current location')
    expect(marker?.popupContent?.textContent).not.toContain('ID:')

    markers.dispose()
  })
})

describe('Personal Waypoint endpoint markers', () => {
  it('shows the local waypoint name without exposing its saved ID in the popup', () => {
    const waypointId = '00000000-0000-4000-8000-000000000041'
    const markers = createTripEndpointMarkers(
      {} as Map,
      {
        origin: {
          kind: 'personal-waypoint',
          id: waypointId,
          label: 'Quiet bench',
          coordinate: { longitude: 103.78, latitude: 1.29 },
        },
        destination: null,
      },
      {},
      null,
    )

    const marker = markerHarness.markers[0]
    expect(marker?.coordinate).toEqual([103.78, 1.29])
    expect(marker?.element.getAttribute('aria-label')).toBe('Origin: Quiet bench')
    expect(marker?.popupContent?.textContent).toContain('Quiet bench')
    expect(marker?.popupContent?.textContent).not.toContain(waypointId)

    markers.dispose()
  })
})
