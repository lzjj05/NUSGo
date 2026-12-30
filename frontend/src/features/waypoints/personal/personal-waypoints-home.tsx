import { PERSONAL_WAYPOINTS_MAX_COUNT } from '../../../domain/waypoints/personal/personal-waypoint'
import type { PersonalWaypointStoreReadResult } from '../../../domain/waypoints/personal/personal-waypoint-store'
import type { PersonalWaypointCategoryOption } from '../../../domain/waypoints/personal/personal-waypoint-category-visibility'
import type { PersonalWaypoint } from '../../../domain/waypoints/personal/personal-waypoint'
import { useLayoutEffect, useRef, useState } from 'react'
import type { Ref } from 'react'
import { Button } from '../../../ui/button'
import { EmptyState } from '../../../ui/empty-state'
import { MapPinPlusIcon, TriangleAlertIcon } from '../../../ui/icons'
import { Notice } from '../../../ui/notice'
import { PersonalWaypointCategoryVisibility } from './components/personal-waypoint-category-visibility'
import { PersonalWaypointList } from './components/personal-waypoint-list'

export function PersonalWaypointsHome({
  readResult,
  status,
  onFocusWaypoint,
  onDirectionsWaypoint,
  onListFilterChange,
  editing,
  onRemove,
  onMove,
  onResetUnreadableData,
  onDiscardRejectedRecords,
  categoryOptions,
  hiddenCategories,
  draftHiddenCategories,
  categoryPickerOpen,
  categoryVisibilityStatus,
  onSetCategoryVisible,
  onToggleCategoryPicker,
  onClearCategoryVisibilityChanges,
  onCancelCategoryVisibilityChanges,
  onDoneCategoryVisibilityChanges,
  categoryPickerTriggerRef,
  distanceReference,
}: {
  readonly readResult: PersonalWaypointStoreReadResult
  readonly status: string | null
  readonly onFocusWaypoint: (waypoint: PersonalWaypoint) => void
  readonly onDirectionsWaypoint?: (waypoint: PersonalWaypoint) => void
  readonly onListFilterChange?: (active: boolean) => void
  readonly editing: boolean
  readonly onRemove: (waypointId: string) => void
  readonly onMove: (waypointId: string, targetIndex: number) => boolean
  readonly onResetUnreadableData: () => void
  readonly onDiscardRejectedRecords: () => void
  readonly categoryOptions: readonly PersonalWaypointCategoryOption[]
  readonly hiddenCategories: readonly string[]
  readonly draftHiddenCategories: readonly string[]
  readonly categoryPickerOpen: boolean
  readonly categoryVisibilityStatus: string | null
  readonly onSetCategoryVisible: (category: string, visible: boolean) => void
  readonly onToggleCategoryPicker: () => void
  readonly onClearCategoryVisibilityChanges: (categories: readonly string[]) => void
  readonly onCancelCategoryVisibilityChanges: () => void
  readonly onDoneCategoryVisibilityChanges: () => void
  readonly categoryPickerTriggerRef?: Ref<HTMLButtonElement>
  readonly distanceReference?: { readonly longitude: number; readonly latitude: number } | null
}) {
  const ready = readResult.kind === 'ready'
  const canManage = ready && readResult.rejectedRecords.count === 0
  const [editAnnouncement, setEditAnnouncement] = useState('')
  const emptyStateRef = useRef<HTMLParagraphElement>(null)
  const waypointCount = ready ? readResult.waypoints.length : null
  const atWaypointLimit = ready && readResult.waypoints.length >= PERSONAL_WAYPOINTS_MAX_COUNT
  const previousWaypointCount = useRef(waypointCount)

  useLayoutEffect(() => {
    if (previousWaypointCount.current !== null && previousWaypointCount.current > 0 && waypointCount === 0) {
      setEditAnnouncement('')
      emptyStateRef.current?.focus()
    }
    previousWaypointCount.current = waypointCount
  }, [waypointCount])

  return <div className="personal-waypoints-home">
    {status && <Notice
      className="personal-waypoints-status-problem"
      tone="error"
      role="status"
      icon={<TriangleAlertIcon size={16} />}
      label={status}
    />}
    {atWaypointLimit && <Notice
      className="personal-waypoints-limit"
      tone="warning"
      icon={<TriangleAlertIcon size={16} />}
      label={`${PERSONAL_WAYPOINTS_MAX_COUNT} saved places reached`}
    />}
    {editAnnouncement && <p className="visually-hidden" aria-live="polite">{editAnnouncement}</p>}
    {readResult.kind === 'unavailable' && <Notice
      tone="error"
      role="alert"
      icon={<TriangleAlertIcon size={16} />}
      label="Waypoints can’t be saved"
    />}
    {readResult.kind === 'recovery-required' && <>
      <Notice
        tone="error"
        role="alert"
        icon={<TriangleAlertIcon size={16} />}
        label="Saved data needs recovery"
      />
      <Button label="Reset saved waypoint data" onClick={() => {
        if (window.confirm('Reset the unreadable Personal Waypoints data? This removes only the Personal Waypoints storage key.')) {
          onResetUnreadableData()
        }
      }} />
    </>}
    {ready && readResult.rejectedRecords.count > 0 && <>
      <Notice
        tone="error"
        role="alert"
        icon={<TriangleAlertIcon size={16} />}
        label={`${readResult.rejectedRecords.count} ${readResult.rejectedRecords.count === 1 ? 'waypoint' : 'waypoints'} unreadable`}
      />
      <Button label="Discard unreadable records" onClick={() => {
        const count = readResult.rejectedRecords.count
        const records = count === 1 ? 'record' : 'records'
        if (window.confirm(`Discard ${count} unreadable waypoint ${records} and keep the readable Personal Waypoints?`)) {
          onDiscardRejectedRecords()
        }
      }} />
    </>}
    {ready && readResult.waypoints.length === 0 && <EmptyState
      ref={emptyStateRef}
      className="personal-waypoint-empty"
      tabIndex={-1}
      icon={<MapPinPlusIcon size={16} />}
      label="No saved waypoints"
    />}
    {ready && readResult.waypoints.length > 0 && (
      <>
        {categoryVisibilityStatus && <Notice
          className="personal-waypoints-status-problem"
          tone="error"
          role="status"
          icon={<TriangleAlertIcon size={16} />}
          label={categoryVisibilityStatus}
        />}
        <PersonalWaypointList
          waypoints={readResult.waypoints}
          categoryOptions={categoryOptions}
          canEdit={canManage}
          editing={editing}
          distanceReference={distanceReference}
          categoryPicker={categoryOptions.length > 0 ? <PersonalWaypointCategoryVisibility
            categories={categoryOptions}
            hiddenCategories={hiddenCategories}
            draftHiddenCategories={draftHiddenCategories}
            pickerOpen={categoryPickerOpen}
            onTogglePicker={onToggleCategoryPicker}
            onSetCategoryVisible={onSetCategoryVisible}
            triggerRef={categoryPickerTriggerRef}
            onClear={() => onClearCategoryVisibilityChanges(categoryOptions.map(({ category }) => category))}
            onCancel={onCancelCategoryVisibilityChanges}
            onDone={onDoneCategoryVisibilityChanges}
          /> : undefined}
          onFocusWaypoint={onFocusWaypoint}
          onDirections={onDirectionsWaypoint}
          onListFilterChange={onListFilterChange}
          onRemove={onRemove}
          onMove={onMove}
          onEditAnnouncement={setEditAnnouncement}
        />
      </>
    )}
  </div>
}
