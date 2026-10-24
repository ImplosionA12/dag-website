import type { Metadata } from 'next'
import { RegistrationForm } from '@/components/sections/register/RegistrationForm'
import { EmptyState } from '@/components/ui/EmptyState'
import { GhostButton } from '@/components/ui/GhostButton'
import { HudFrame } from '@/components/ui/HudFrame'
import { ZoneHero } from '@/components/ui/ZoneHero'
import { DATA_CONFIG } from '@/config/data'
import { fetchRegistrationForm } from '@/lib/feeds'

export const metadata: Metadata = {
  title: 'Join DAG',
  description: 'Join Drushya Animations & Gaming. Tell us a little about you and the committee will reach out.',
  alternates: { canonical: '/join' },
  openGraph: {
    title: 'Join DAG',
    description: 'Join Drushya Animations & Gaming. Players, animators and everyone in between.',
    url: '/join',
  },
}

/** A change to the form's fields is live within a minute, like every other feed. */
export const revalidate = 60

export default async function JoinPage() {
  // The club's own form is the one with the id 'join'. A failing query shows the fallback
  // below rather than a broken page: this is the front door, and the Google Form still works.
  const form = await fetchRegistrationForm({ formId: 'join' }).catch(() => null)
  const open = form && form.status === 'open' ? form : null
  const externalForm = DATA_CONFIG.forms.joinUs

  return (
    <div
      data-zone="members"
      className="pt-page-top"
      style={{
        background: `
          radial-gradient(ellipse 70% 35% at 50% 0%, rgba(123,47,190,0.07) 0%, transparent 60%)
        `,
        minHeight: '100vh',
      }}
    >
      <ZoneHero
        eyebrow="RECRUITMENT // OPEN"
        lines={['JOIN THE', 'SQUAD']}
        outlineLines={[1]}
        copy={
          open?.intro ||
          'DAG is a competitive stage and a creative studio. Whether you grind ranked or build worlds frame by frame, there is a wing for you.'
        }
      />

      <div className="px-gutter pb-section max-w-5xl mx-auto">
        {open ? (
          <HudFrame className="p-7 md:p-10" tl={open.title.toUpperCase()} br="DAG // RECRUITMENT">
            <div className="pt-6">
              <RegistrationForm form={open} />
              {externalForm && (
                <div className="mt-10 pt-6" style={{ borderTop: '1px solid var(--line-1)' }}>
                  <p className="type-body mb-4" style={{ color: 'var(--text-lo)', fontSize: '0.85rem' }}>
                    Prefer a Google Form?
                  </p>
                  <GhostButton href={externalForm}>OPEN THE FORM</GhostButton>
                </div>
              )}
            </div>
          </HudFrame>
        ) : externalForm ? (
          <HudFrame className="p-8 md:p-10" tl="RECRUITMENT">
            <div className="pt-4">
              <p className="type-body mb-6" style={{ color: 'var(--text-mid)', maxWidth: 460 }}>
                Applications go through our form.
              </p>
              <GhostButton href={externalForm}>OPEN THE FORM</GhostButton>
            </div>
          </HudFrame>
        ) : (
          <EmptyState
            title="RECRUITMENT // STANDBY"
            message="Applications are closed for now. Follow the club to hear when they reopen."
          />
        )}
      </div>
    </div>
  )
}
