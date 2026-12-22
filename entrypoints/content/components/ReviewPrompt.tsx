import { useReviewPrompt } from '@extport/sdk/react'
import { StarIcon, XIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { FEEDBACK_URL, reviewPrompt } from '@/lib/review'

export function ReviewPrompt() {
  const { visible, reviewUrl } = useReviewPrompt(reviewPrompt)

  if (!visible || !reviewUrl) {
    return null
  }

  return (
    <div className="@container border-t px-6 py-4">
      <div
        role="region"
        aria-label="Review IDBPort"
        className="bg-muted/40 text-card-foreground relative flex flex-col gap-2.5 rounded-lg border px-3.5 py-3 @lg:flex-row @lg:items-center @lg:justify-between"
      >
        <div className="flex min-w-0 items-start gap-2.5 pr-7 @lg:pr-0">
          <StarIcon
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-amber-500"
          />
          <div className="min-w-0 space-y-0.5 text-xs">
            <p className="font-medium text-foreground text-sm leading-tight">
              Enjoying IDBPort?
            </p>
            <p className="text-muted-foreground leading-relaxed [text-wrap:pretty]">
              Built by an indie dev. If IDBPort saved you time, a quick store
              review really helps!
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-1.5 pl-6.5 @lg:pl-0">
          <Button
            size="sm"
            className="min-h-7 pointer-coarse:min-h-11"
            asChild
          >
            <a
              href={reviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => void reviewPrompt.markReviewed()}
            >
              Leave a Review
            </a>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="min-h-7 pointer-coarse:min-h-11"
            asChild
          >
            <a href={FEEDBACK_URL} target="_blank" rel="noopener noreferrer">
              Feedback
            </a>
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => void reviewPrompt.snooze()}
            aria-label="Close review prompt"
            title="Close"
            className="absolute top-1.5 right-1.5 size-7 pointer-coarse:size-11 @lg:static"
          >
            <XIcon aria-hidden="true" className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  )
}
