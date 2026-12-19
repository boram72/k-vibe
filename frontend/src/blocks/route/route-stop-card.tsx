import { useTranslation } from 'react-i18next'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { CheckCircle2, GripVertical, Headphones, MapPin, X } from 'lucide-react'
import { CrowdBadge } from '@/blocks/common/crowd-badge'
import type { RouteStop } from '@/lib/route-draft'
import { cn } from '@/lib/utils'
import { PLACE_CATEGORIES } from '@/types/place'

// PLACE_CATEGORIES(필터 칩)엔 없지만 루트 스팟에는 실제로 들어오는 값들 —
// 'business'(카카오 상호명 검색 결과), 'SNS'(Analyze), 구 데이터의 cafe/photo/fun.
const EXTRA_CATEGORY_LABEL_KEYS: Record<string, string> = {
  business: 'route.category_business',
  SNS: 'route.category_sns',
  cafe: 'map.filter_cafe',
  photo: 'map.filter_photo',
  fun: 'map.filter_fun',
}

interface RouteStopCardProps {
  stop: RouteStop
  index: number
  isCompleted: boolean
  onToggleComplete: () => void
  onRemove: () => void
  onViewOnMap: () => void
  onDocent?: () => void
}

export function RouteStopCard({
  stop,
  index,
  isCompleted,
  onToggleComplete,
  onRemove,
  onViewOnMap,
  onDocent,
}: RouteStopCardProps) {
  const { t } = useTranslation()
  // stop.category는 출처마다 값이 달라(Map=PlaceCategory id, Analyze='SNS',
  // 그 외 임의 문자열) 그대로 노출하면 영문 원문이 보인다 — 아는 값만 번역하고
  // 모르는 값은 원문 유지('all' 폴백으로 "전체"라고 잘못 표시하지 않기 위함).
  const categoryMeta = PLACE_CATEGORIES.find((c) => c.id !== 'all' && c.id === stop.category)
  const categoryLabel = categoryMeta
    ? t(categoryMeta.labelKey)
    : (EXTRA_CATEGORY_LABEL_KEYS[stop.category] ? t(EXTRA_CATEGORY_LABEL_KEYS[stop.category]) : stop.category)

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: stop.id })
  const style = { transform: CSS.Transform.toString(transform), transition }

  const completeBtn = (
    <button
      type="button"
      data-tour="route-complete"
      onClick={onToggleComplete}
      aria-pressed={isCompleted}
      aria-label={t(isCompleted ? 'route.mark_incomplete' : 'route.mark_complete', { name: stop.name })}
      className={cn(
        'rounded-lg p-1.5 transition-colors hover:bg-accent',
        isCompleted ? 'text-crowd-low' : 'text-muted-foreground',
      )}
    >
      <CheckCircle2 className="h-4.5 w-4.5" />
    </button>
  )

  const viewOnMapBtn = (
    <button
      type="button"
      data-tour="route-map"
      onClick={onViewOnMap}
      aria-label={t('route.open_stop_detail', { name: stop.name })}
      className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-accent"
    >
      <MapPin className="h-4.5 w-4.5" />
    </button>
  )

  const removeBtn = (
    <button
      type="button"
      onClick={onRemove}
      aria-label={t('route.remove_stop', { name: stop.name })}
      className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-accent"
    >
      <X className="h-4.5 w-4.5" />
    </button>
  )

  const docentBtn = stop.fromPersona && onDocent ? (
    <button
      type="button"
      onClick={onDocent}
      aria-label={t('route.docent')}
      title={t('route.docent')}
      className="rounded-lg p-1.5 text-primary transition-colors hover:bg-accent"
    >
      <Headphones className="h-4.5 w-4.5" />
    </button>
  ) : null

  const dragHandle = (
    <button
      type="button"
      data-tour="route-drag-handle"
      {...attributes}
      {...listeners}
      aria-label={t('route.drag_handle')}
      className="shrink-0 cursor-grab touch-none rounded-lg p-1 text-muted-foreground active:cursor-grabbing"
    >
      <GripVertical className="h-4 w-4" />
    </button>
  )

  const nameAndBadge = (
    <div className="flex flex-nowrap items-center gap-1.5">
      <p
        className={cn(
          'min-w-0 truncate text-sm font-semibold text-foreground',
          isCompleted && 'text-muted-foreground line-through',
        )}
      >
        {stop.name}
      </p>
      {stop.crowdLevel && <CrowdBadge level={stop.crowdLevel} />}
    </div>
  )

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'rounded-xl border bg-muted px-3 py-4 transition-colors md:px-2 md:py-3',
        isCompleted ? 'border-crowd-low/30 bg-crowd-low/5' : 'border-border',
        isDragging && 'opacity-40',
      )}
    >
      {/* Mobile layout */}
      <div className="flex items-start gap-3 md:hidden">
        {dragHandle}
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-start gap-2">
            <div
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-primary-foreground',
                isCompleted ? 'bg-crowd-low' : 'bg-primary',
              )}
            >
              {isCompleted ? <CheckCircle2 className="h-3.5 w-3.5" /> : index + 1}
            </div>
            <div className="min-w-0 flex-1">
              {nameAndBadge}
              <p className="mt-1 text-xs text-muted-foreground">{categoryLabel}</p>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2">
            {docentBtn}
            {completeBtn}
            {viewOnMapBtn}
            {removeBtn}
          </div>
        </div>
      </div>

      {/* Desktop layout */}
      <div className="hidden items-center gap-2 md:flex">
        {dragHandle}
        <div
          className={cn(
            'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-primary-foreground',
            isCompleted ? 'bg-crowd-low' : 'bg-primary',
          )}
        >
          {isCompleted ? <CheckCircle2 className="h-3.5 w-3.5" /> : index + 1}
        </div>
        <div className="min-w-0 flex-1">
          {nameAndBadge}
          <p className="mt-0.5 text-xs text-muted-foreground">{categoryLabel}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {docentBtn}
          {completeBtn}
          {viewOnMapBtn}
          {removeBtn}
        </div>
      </div>
    </div>
  )
}
