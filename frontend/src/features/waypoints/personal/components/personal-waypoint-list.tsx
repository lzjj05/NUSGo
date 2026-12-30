import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { PersonalWaypoint } from '../../../../domain/waypoints/personal/personal-waypoint'
import type { PersonalWaypointCategoryOption } from '../../../../domain/waypoints/personal/personal-waypoint-category-visibility'
import { getDistanceMeters } from '../../../../domain/location/coordinates'
import { Button, IconButton } from '../../../../ui/button'
import { Chip } from '../../../../ui/chip'
import { EditableList, type EditableListItem } from '../../../../ui/editable-list'
import { EmptyState } from '../../../../ui/empty-state'
import { InfoIcon, MapPinIcon, NavigationIcon, SearchIcon } from '../../../../ui/icons'
import { SearchField } from '../../../../ui/search-field'
import { filterPersonalWaypoints } from '../data/filter-personal-waypoints'
import { formatWaypointDistance } from '../data/format-waypoint-distance'

interface PersonalWaypointListProps {
  readonly waypoints: readonly PersonalWaypoint[]
  readonly categoryOptions?: readonly PersonalWaypointCategoryOption[]
  readonly canEdit: boolean
  readonly editing: boolean
  readonly categoryPicker?: ReactNode
  readonly distanceReference?: { readonly longitude: number; readonly latitude: number } | null
  readonly onFocusWaypoint?: (waypoint: PersonalWaypoint) => void
  readonly onDirections?: (waypoint: PersonalWaypoint) => void
  readonly onListFilterChange?: (active: boolean) => void
  readonly onRemove: (waypointId: string) => void
  readonly onMove: (waypointId: string, targetIndex: number) => boolean
  readonly onEditAnnouncement?: (message: string) => void
}

export function PersonalWaypointList({
  waypoints,
  categoryOptions = [],
  canEdit,
  editing,
  categoryPicker,
  distanceReference,
  onFocusWaypoint,
  onDirections,
  onListFilterChange,
  onRemove,
  onMove,
  onEditAnnouncement,
}: PersonalWaypointListProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null)
  const previousEditing = useRef(editing)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const pendingRemoveFocusRef = useRef(false)
  const hasSearchFilter = searchQuery.trim().length > 0
  const activeCategoryFilter = categoryFilter !== null &&
    categoryOptions.some(({ category }) => category === categoryFilter)
    ? categoryFilter
    : null
  const filterActive = hasSearchFilter || activeCategoryFilter !== null
  const visibleWaypoints = useMemo(() => filterPersonalWaypoints(
    waypoints,
    searchQuery,
    activeCategoryFilter,
  ), [activeCategoryFilter, searchQuery, waypoints])
  const editMode = canEdit && editing && waypoints.length > 0
  const canReorder = editMode && waypoints.length > 1 && !filterActive

  const changeSearchQuery = (query: string): void => {
    setSearchQuery(query)
  }

  const changeCategoryFilter = (category: string | null): void => {
    setCategoryFilter(category)
  }

  useEffect(() => {
    onListFilterChange?.(filterActive)
  }, [filterActive, onListFilterChange])

  useEffect(() => {
    if (previousEditing.current === editing) return
    previousEditing.current = editing
    onEditAnnouncement?.(editing ? 'Edit mode.' : 'List mode.')
  }, [editing, onEditAnnouncement])

  useEffect(() => () => onListFilterChange?.(false), [onListFilterChange])

  useLayoutEffect(() => {
    if (!pendingRemoveFocusRef.current) return
    pendingRemoveFocusRef.current = false
    searchInputRef.current?.focus()
  })

  const reorderWaypoint = (waypointId: string, targetIndex: number): boolean => {
    if (!canReorder) return false
    return onMove(waypointId, targetIndex)
  }

  const removeWaypoint = (waypointId: string): void => {
    pendingRemoveFocusRef.current = true
    onRemove(waypointId)
  }

  const items: EditableListItem[] = visibleWaypoints.map((waypoint) => {
    const label = `${waypoint.name}, ${waypoint.category}`
    const distanceMeters = distanceReference ? getDistanceMeters(distanceReference, waypoint.coordinate) : null
    return {
      id: waypoint.id,
      title: waypoint.name,
      subtitle: <span className="personal-waypoint-meta">
        <span className="personal-waypoint-meta-dot" aria-hidden="true" />
        <span className="personal-waypoint-meta-category">{waypoint.category}</span>
        {distanceMeters !== null && <>
          <span className="personal-waypoint-meta-separator" aria-hidden="true">•</span>
          <span className="personal-waypoint-distance">{formatWaypointDistance(distanceMeters)}</span>
        </>}
      </span>,
      leading: <span className="personal-waypoint-pin"><MapPinIcon /></span>,
      className: 'personal-waypoint-row',
      onSelect: onFocusWaypoint ? () => onFocusWaypoint(waypoint) : undefined,
      selectLabel: `Show ${label} on map`,
      trailing: onDirections ? (
        <IconButton
          className="personal-waypoint-directions"
          label={`Directions to ${label}`}
          title="Directions"
          icon={<NavigationIcon />}
          variant="secondary"
          onClick={() => onDirections(waypoint)}
        />
      ) : undefined,
      reorderLabel: `Reorder ${label}`,
      removeLabel: `Remove ${label}`,
    }
  })

  return <section className="personal-waypoint-list" aria-label="Saved places">
    <div className="personal-waypoint-list-controls">
      <div className="personal-waypoint-list-search">
        <SearchField
          aria-label="Search saved places"
          placeholder="Search..."
          inputRef={searchInputRef}
          value={searchQuery}
          onClear={() => changeSearchQuery('')}
          onChange={(event) => changeSearchQuery(event.target.value)}
        />
      </div>
      {categoryPicker}
    </div>

    {categoryOptions.length > 0 && <div
      className="personal-waypoint-filter-chips"
      role="group"
      aria-label="Filter by category"
    >
      <Chip
        label="All"
        pressed={activeCategoryFilter === null}
        onClick={() => changeCategoryFilter(null)}
      />
      {categoryOptions.map(({ category, waypointCount }) => (
        <Chip
          key={category}
          className="personal-waypoint-filter-chip"
          label={`${category} (${waypointCount})`}
          leading={<span className="personal-waypoint-chip-dot" aria-hidden="true" />}
          pressed={activeCategoryFilter === category}
          onClick={() => changeCategoryFilter(activeCategoryFilter === category ? null : category)}
        />
      ))}
    </div>}

    {editMode && filterActive && (
      <p className="status-line personal-waypoint-list-filter-note">
        <span className="status-icon" aria-hidden="true"><InfoIcon size={16} /></span>
        <span>
          {hasSearchFilter && activeCategoryFilter !== null
            ? 'Clear search and filters to reorder.'
            : hasSearchFilter
              ? 'Clear search to reorder.'
              : 'Select All to reorder.'}
        </span>
      </p>
    )}

    {visibleWaypoints.length > 0 ? (
      <EditableList
        className="personal-waypoint-list-rows"
        ariaLabel="Saved Personal Waypoints"
        listTabIndex={0}
        editing={editMode}
        canReorder={canReorder}
        items={items}
        onReorder={reorderWaypoint}
        onRemove={removeWaypoint}
        onAnnounce={onEditAnnouncement}
      />
    ) : (
      <EmptyState
        className="personal-waypoint-list-empty"
        icon={<SearchIcon size={16} />}
        label="No waypoints match"
        action={filterActive ? <Button
          label="Clear"
          onClick={() => {
            changeSearchQuery('')
            changeCategoryFilter(null)
          }}
        /> : undefined}
      />
    )}
  </section>
}
