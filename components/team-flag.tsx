import { cn } from '@/lib/utils'
import type { Team } from '@/lib/types'

export function TeamFlag({
  team,
  className,
}: {
  team?: Team
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold tracking-wide text-secondary-foreground',
        className,
      )}
      aria-hidden="true"
    >
      {team?.code ?? '??'}
    </span>
  )
}
