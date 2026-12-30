import type { ReactNode, Ref } from 'react'
import { joinClassNames } from './class-names'

export type NoticeTone = 'neutral' | 'warning' | 'error'

interface NoticeProps {
  /** One short line stating the state. Empty content keeps the element mounted as a live region. */
  readonly label?: ReactNode
  /** Optional one-line detail, only for a next step that has no button. */
  readonly detail?: ReactNode
  readonly tone?: NoticeTone
  /** Decorative 16px icon shown before the label. */
  readonly icon?: ReactNode
  /** Optional action pinned to the trailing edge, such as Try again. */
  readonly action?: ReactNode
  readonly role?: 'status' | 'alert' | 'note'
  /** Native tooltip for a longer explanation, such as a server message. */
  readonly title?: string
  readonly 'aria-live'?: 'polite' | 'assertive'
  readonly 'aria-atomic'?: boolean
  readonly id?: string
  readonly className?: string
  readonly ref?: Ref<HTMLParagraphElement>
  readonly tabIndex?: number
}

/** One bordered bar for info, warning and error notices. */
export function Notice({
  label,
  detail,
  tone = 'neutral',
  icon,
  action,
  role,
  title,
  'aria-live': ariaLive,
  'aria-atomic': ariaAtomic,
  id,
  className,
  ref,
  tabIndex,
}: NoticeProps) {
  const hasContent = Boolean(label) || Boolean(detail) || Boolean(action)
  return (
    <p
      ref={ref}
      id={id}
      role={role}
      title={title}
      aria-live={ariaLive}
      aria-atomic={ariaAtomic}
      tabIndex={tabIndex}
      className={joinClassNames('recipe-notice', `recipe-notice--${tone}`, className)}
    >
      {hasContent ? (
        <>
          {icon}
          <span className="recipe-message-copy">
            {label ? <span className="recipe-message-title">{label}</span> : null}
            {detail ? <span className="recipe-message-detail">{detail}</span> : null}
          </span>
          {action ? <span className="recipe-message-action">{action}</span> : null}
        </>
      ) : null}
    </p>
  )
}
