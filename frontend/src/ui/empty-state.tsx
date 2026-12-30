import type { ReactNode, Ref } from 'react'
import { joinClassNames } from './class-names'

interface EmptyStateProps {
  /** Short line that says what is missing; the only text in most bars. */
  readonly label: ReactNode
  /** Decorative 16px icon shown before the label. */
  readonly icon?: ReactNode
  /** Optional one-line detail, only when it adds a fact that is not obvious. */
  readonly detail?: ReactNode
  /** Optional action pinned to the trailing edge, such as Clear. */
  readonly action?: ReactNode
  readonly role?: 'status' | 'note'
  readonly id?: string
  readonly className?: string
  /** Empty states that take focus pass a ref and tabIndex -1. */
  readonly ref?: Ref<HTMLParagraphElement>
  readonly tabIndex?: number
}

/** One neutral card bar for an inline "nothing here" state. Whole-panel empties keep their own layout. */
export function EmptyState({
  label,
  icon,
  detail,
  action,
  role,
  id,
  className,
  ref,
  tabIndex,
}: EmptyStateProps) {
  return (
    <p
      ref={ref}
      id={id}
      role={role}
      tabIndex={tabIndex}
      className={joinClassNames('recipe-empty-state', className)}
    >
      {icon}
      <span className="recipe-message-copy">
        <span className="recipe-message-title">{label}</span>
        {detail ? <span className="recipe-message-detail">{detail}</span> : null}
      </span>
      {action ? <span className="recipe-message-action">{action}</span> : null}
    </p>
  )
}
