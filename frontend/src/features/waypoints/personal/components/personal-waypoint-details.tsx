import type { PersonalWaypoint } from '../../../../domain/waypoints/personal/personal-waypoint'
import { CompassIcon, FileTextIcon, MapPinIcon, NavigationIcon, PencilIcon, TrashIcon, TriangleAlertIcon } from '../../../../ui/icons'
import { Button } from '../../../../ui/button'
import { EmptyState } from '../../../../ui/empty-state'
import { Notice } from '../../../../ui/notice'

export function PersonalWaypointDetails({ waypoint, canManage, onDirections, onEdit, onDelete }: {
  readonly waypoint: PersonalWaypoint | null
  readonly canManage: boolean
  readonly onDirections: () => void
  readonly onEdit: () => void
  readonly onDelete: () => void
}) {
  if (!waypoint) {
    return <EmptyState
      className="personal-waypoint-details-unavailable"
      role="status"
      icon={<MapPinIcon size={16} />}
      label="Waypoint removed"
    />
  }

  return <section className="personal-waypoint-details" aria-labelledby="personal-waypoint-details-heading">
    <header className="personal-waypoint-details-identity">
      <span className="personal-waypoint-details-identity-icon">
        <CompassIcon size={20} />
      </span>
      <div className="personal-waypoint-details-identity-copy">
        <h3 id="personal-waypoint-details-heading">{waypoint.name}</h3>
        <span className="personal-waypoint-details-category">
          <span className="visually-hidden">Category: </span>
          <span>{waypoint.category}</span>
        </span>
      </div>
    </header>

    <div className="personal-waypoint-details-fields">
      {waypoint.note && <section className="personal-waypoint-details-note" aria-label="Note">
        <h4 className="personal-waypoint-details-label personal-waypoint-details-note-title">
          <FileTextIcon size={14} />
          <span>Note</span>
        </h4>
        <p>{waypoint.note}</p>
      </section>}
      <div className="personal-waypoint-details-location">
        <MapPinIcon size={18} />
        <dl>
          <dt className="personal-waypoint-details-label">Location</dt>
          <dd className="personal-waypoint-details-coordinate">
            {waypoint.coordinate.latitude.toFixed(6)}, {waypoint.coordinate.longitude.toFixed(6)}
          </dd>
        </dl>
      </div>
    </div>

    {!canManage && <Notice
      className="personal-waypoint-details-status"
      tone="warning"
      role="status"
      icon={<TriangleAlertIcon size={16} />}
      label="Editing unavailable"
      detail="Recover saved data first."
    />}
    <div className="personal-waypoint-details-actions">
      <Button
        className="personal-waypoint-details-directions"
        label="Directions"
        icon={<NavigationIcon />}
        variant="primary"
        size="lg"
        onClick={onDirections}
      />
      <div className="personal-waypoint-details-secondary-actions">
        <Button label="Edit waypoint" icon={<PencilIcon />} variant="ghost" size="sm" disabled={!canManage} onClick={onEdit} />
        <Button
          className="personal-waypoint-details-delete"
          label="Delete waypoint"
          icon={<TrashIcon />}
          variant="ghost"
          size="sm"
          disabled={!canManage}
          onClick={onDelete}
        />
      </div>
    </div>
  </section>
}
