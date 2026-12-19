import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Check, Loader2, LogOut, Pencil, User, X } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/use-auth'
import { fetchSavedPlaces } from '@/lib/saved-places'
import { readRouteDraft } from '@/lib/route-draft'

interface ProfileHeaderProps {
  onSignInClick: () => void
}

export function ProfileHeader({ onSignInClick }: ProfileHeaderProps) {
  const { t } = useTranslation()
  const { user, logout, isLoggingOut, updateDisplayName, isUpdatingDisplayName } = useAuth()
  const { data: savedPlaces = [] } = useQuery({ queryKey: ['saved-places'], queryFn: fetchSavedPlaces })
  // Lazy initializers — both are one-time local reads, same pattern as
  // RoutePage's/LandingPage's mount-time localStorage reads.
  const [routeStopCount] = useState(() => readRouteDraft().length)
  const [editingName, setEditingName] = useState(false)
  const [nameDraft, setNameDraft] = useState('')

  function startEditingName() {
    if (!user) return
    setNameDraft(user.name)
    setEditingName(true)
  }

  function saveName() {
    if (!user || !nameDraft.trim()) return
    updateDisplayName(
      { user, displayName: nameDraft.trim() },
      {
        onSuccess: () => setEditingName(false),
        // 백엔드에 POST /user/display-name이 아직 없어 지금은 항상 404로 여기로
        // 옴(BACKEND_REQUESTS.md #1 참고) — 실패해도 입력창은 열어두고 에러만 표시.
        onError: () => toast.error(t('profile.edit_name_error')),
      },
    )
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center gap-4">
        <Avatar className="h-14 w-14">
          <AvatarFallback className="text-xl font-bold">
            {user ? user.name.charAt(0).toUpperCase() : <User className="h-6 w-6" />}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          {user && editingName ? (
            <div className="flex items-center gap-1">
              <input
                autoFocus
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && saveName()}
                className="min-w-0 flex-1 rounded-lg border border-border bg-background px-2 py-1 text-sm font-bold text-foreground outline-none focus:border-primary/50"
              />
              <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" disabled={isUpdatingDisplayName} onClick={saveName}>
                <Check className="h-3.5 w-3.5" />
              </Button>
              <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={() => setEditingName(false)}>
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <p className="truncate font-bold text-foreground">{user ? user.name : t('profile.guest_title')}</p>
              {user && (
                <button
                  type="button"
                  onClick={startEditingName}
                  aria-label={t('profile.edit_name')}
                  className="shrink-0 text-muted-foreground hover:text-foreground"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
          <p className="mt-0.5 line-clamp-2 text-sm leading-5 text-muted-foreground">
            {user ? user.email : t('profile.guest_subtitle')}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-muted p-3 text-center">
          <p className="text-lg font-bold text-foreground">{savedPlaces.length}</p>
          <p className="text-xs text-muted-foreground">{t('profile.stats_places')}</p>
        </div>
        <div className="rounded-xl bg-muted p-3 text-center">
          <p className="text-lg font-bold text-foreground">{routeStopCount}</p>
          <p className="text-xs text-muted-foreground">{t('profile.stats_route_stops')}</p>
        </div>
      </div>

      {user ? (
        <Button variant="outline" className="mt-4 w-full" disabled={isLoggingOut} onClick={() => logout()}>
          {isLoggingOut ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
          {t(isLoggingOut ? 'profile.signing_out' : 'profile.sign_out')}
        </Button>
      ) : (
        <Button className="mt-4 w-full" onClick={onSignInClick}>
          <User className="h-4 w-4" />
          {t('profile.sign_in')}
        </Button>
      )}
    </section>
  )
}
