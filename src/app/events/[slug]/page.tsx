import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { fetchEventsFeed, fetchLeaderboardsFeed, fetchRegistrationForm } from '@/lib/feeds'
import {
  eventSlug,
  findEventBySlug,
  formatDate,
  isFutureDate,
  standingsForEvent,
  seasonTag,
  GAME_COLORS,
  GAME_LABELS,
} from '@/lib/utils'
import { Event } from '@/types'
import { HudFrame } from '@/components/ui/HudFrame'
import { EventCover } from '@/components/ui/EventCover'
import { HudLabel } from '@/components/ui/HudLabel'
import { DisplayHeading } from '@/components/ui/DisplayHeading'
import { GameBadge } from '@/components/ui/GameBadge'
import { SeasonBadge } from '@/components/ui/SeasonBadge'
import { CTAButton } from '@/components/ui/CTAButton'
import { GhostButton } from '@/components/ui/GhostButton'
import { MissionCountdown } from '@/components/sections/events/MissionCountdown'
import { MissionStandings } from '@/components/sections/events/MissionStandings'
import { RegistrationForm } from '@/components/sections/register/RegistrationForm'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://yourdomain.com'

/** Matches the feeds' own ISR window, so a dossier is never staler than the board. */
export const revalidate = 60

/**
 * Pre-render the events present at build time. Unknown slugs still render on demand
 * (dynamicParams defaults to true), so an event added to the sheet after a deploy gets a
 * page without a rebuild — the same promise the ISR board already makes.
 */
export async function generateStaticParams() {
  try {
    const events = await fetchEventsFeed()
    return (events ?? []).map(event => ({ slug: eventSlug(event) }))
  } catch {
    // A cold or broken feed must not fail the build — these pages render on request.
    return []
  }
}

/**
 * Feed failures deliberately propagate rather than resolving to null.
 *
 * null here means notFound(), and swallowing the error conflated "this event does not
 * exist" with "the sheet did not answer just now" — during an ISR revalidation that turned
 * a live dossier into a cached 404 (observed in production on /events/cyber-tournament,
 * cache=STALE). Letting it throw makes Next keep serving the last good page instead.
 */
async function getEvent(slug: string): Promise<Event | null> {
  const events = await fetchEventsFeed()
  return events ? findEventBySlug(events, slug) : null
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string }
}): Promise<Metadata> {
  const event = await getEvent(params.slug)

  if (!event) {
    return { title: 'Mission not found', robots: { index: false } }
  }

  // Six of ten events are game_type 'Other' (every workshop), and "Blender Workshop — Other"
  // is what a browser tab and a search result would read. The qualifier earns its place only
  // when it names an actual game.
  const title =
    event.game_type === 'Other'
      ? event.event_name
      : `${event.event_name} — ${GAME_LABELS[event.game_type]}`
  const description =
    event.description ||
    `${event.event_name} — DAG ${event.event_type} on ${formatDate(event.date)}.`
  const url = `/events/${eventSlug(event)}`

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: 'article' },
    twitter: { title, description },
  }
}

export default async function EventDetailPage({ params }: { params: { slug: string } }) {
  const event = await getEvent(params.slug)

  if (!event) notFound()

  // An unset leaderboard feed is a normal empty state; a failing one is not. Catching here
  // would let a revalidation regenerate the page with the standings silently missing and
  // cache that — the same class of bug as the 404 above, just quieter.
  const entries = await fetchLeaderboardsFeed()
  const standings = entries ? standingsForEvent(entries, event) : []

  // The on-site form, when maintainers have built one for this event. Only an open event takes
  // registrations, so a closed one never asks the database. A failing query propagates for the
  // same reason as above: better the last good page than a cached page with the form missing.
  const form = event.status === 'open' ? await fetchRegistrationForm({ eventId: event.id }) : null
  const registrationForm = form && form.status === 'open' ? form : null

  const accent = GAME_COLORS[event.game_type]
  const isCompleted = event.status === 'completed'
  const isOpen = event.status === 'open'
  // An event can be past without being 'completed' — Wipe Out Arena: Reloaded is 'closed'
  // and never ran. Counting down to it, or promising standings later, would both be wrong.
  const isUpcoming = isFutureDate(event.date)
  const statusLabel = isCompleted
    ? 'MISSION COMPLETE'
    : isOpen
      ? 'REGISTRATION OPEN'
      : 'REGISTRATION CLOSED'

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Event',
            name: event.event_name,
            startDate: event.date,
            description: event.description,
            eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
            organizer: { '@type': 'Organization', name: 'DAG', url: SITE_URL },
            url: `${SITE_URL}/events/${eventSlug(event)}`,
            ...(isOpen && (registrationForm || event.register_url)
              ? {
                  offers: {
                    '@type': 'Offer',
                    url: registrationForm
                      ? `${SITE_URL}/events/${eventSlug(event)}#register`
                      : event.register_url,
                  },
                }
              : {}),
          }),
        }}
      />

      <div
        data-zone="events"
        className="pt-page-top"
        style={{
          background: `
            radial-gradient(ellipse 70% 40% at 50% 0%, ${accent}14 0%, transparent 60%),
            var(--void)
          `,
          minHeight: '100vh',
        }}
      >
        <div className="px-gutter pb-section max-w-5xl mx-auto">
          {/* Both of these are inline elements — without the block wrappers they share a line. */}
          <div className="mt-8 mb-10">
            <Link
              href="/events"
              className="footer-link type-label"
              style={{ color: 'var(--text-lo)' }}
            >
              ◂ MISSION SELECT
            </Link>
          </div>

          <EventCover event={event} className="aspect-[16/9] md:aspect-[21/9] mb-10" />

          <div className="mb-5">
            <HudLabel live={isOpen} color={accent}>
              {`SZN ${seasonTag(event.season)} // ${statusLabel}`}
            </HudLabel>
          </div>

          <DisplayHeading as="h1" scale="display" lines={[event.event_name]} className="mb-7" />

          <div className="flex flex-wrap items-center gap-2.5 mb-10">
            <GameBadge game={event.game_type} />
            <SeasonBadge season={event.season} />
            <span
              className="type-label px-2 py-0.5"
              style={{ color: 'var(--text-mid)', border: '1px solid var(--line-2)' }}
            >
              {event.event_type.toUpperCase()}
            </span>
            <span className="type-hud" style={{ color: 'var(--text-lo)', fontSize: '0.7rem' }}>
              {formatDate(event.date)}
            </span>
          </div>

          <HudFrame className="p-7 md:p-10 mb-8" tl="BRIEFING" br={event.event_type.toUpperCase()}>
            <div className="pt-4">
              {isUpcoming && <MissionCountdown date={event.date} accent={accent} />}

              {event.description ? (
                <p className="type-body max-w-2xl mt-6" style={{ color: 'var(--text-mid)' }}>
                  {event.description}
                </p>
              ) : (
                <p className="type-body mt-6" style={{ color: 'var(--text-lo)' }}>
                  No briefing recorded for this mission.
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 mt-9">
                {registrationForm ? (
                  <>
                    <CTAButton href="#register">REGISTER</CTAButton>
                    {event.register_url && <GhostButton href={event.register_url}>GOOGLE FORM</GhostButton>}
                  </>
                ) : (
                  isOpen && event.register_url && <CTAButton href={event.register_url}>DEPLOY</CTAButton>
                )}
                {event.recording_url && (
                  <GhostButton href={event.recording_url}>WATCH RECORDING</GhostButton>
                )}
                {!isOpen && !event.recording_url && (
                  <span className="type-label" style={{ color: 'var(--text-lo)' }}>
                    {isUpcoming ? 'STANDBY' : 'ARCHIVED'}
                  </span>
                )}
              </div>
            </div>
          </HudFrame>

          {registrationForm && (
            <section id="register" aria-labelledby="register-heading" className="mb-14 scroll-mt-28">
              <h2 id="register-heading" className="type-h3 mb-3" style={{ color: 'var(--text-hi)' }}>
                {registrationForm.title.toUpperCase()}
              </h2>
              {registrationForm.intro && (
                <p className="type-body mb-8 max-w-2xl" style={{ color: 'var(--text-mid)' }}>
                  {registrationForm.intro}
                </p>
              )}
              <RegistrationForm form={registrationForm} />
            </section>
          )}

          <section aria-labelledby="standings-heading">
            <h2 id="standings-heading" className="type-h3 mb-5" style={{ color: 'var(--text-hi)' }}>
              FINAL STANDINGS
            </h2>

            {standings.length > 0 ? (
              <MissionStandings entries={standings} eventName={event.event_name} />
            ) : (
              <p
                className="type-body py-6"
                style={{ color: 'var(--text-lo)', borderTop: '1px solid var(--line-1)' }}
              >
                {isUpcoming
                  ? 'Standings post here once the mission completes.'
                  : 'No standings recorded for this mission.'}
              </p>
            )}

            <Link
              href="/leaderboards"
              className="footer-link type-label inline-block mt-8"
              style={{ color: 'var(--text-lo)' }}
            >
              SEASON STANDINGS ▸
            </Link>
          </section>
        </div>
      </div>
    </>
  )
}
