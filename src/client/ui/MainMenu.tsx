import { audio } from '../audio/audio'
import { useApp } from '../state/store'
import { FeedbackButton } from './Feedback'
import { FullscreenButton } from './FullscreenButton'
import { Icon } from './Icon'
import { Logo } from './Logo'
import { NameChip } from './NameChip'

const click = (fn: () => void) => () => {
  audio.unlock()
  audio.click()
  fn()
}

export function MainMenu() {
  const covered = useApp((s) => s.overlay !== null)
  const setOverlay = useApp((s) => s.setOverlay)

  const corner = 'size-12 shrink-0 rounded-[14px] p-0 short:size-11'
  return (
    <div className="safe-area pointer-events-none" inert={covered}>
      <div className="pointer-events-auto absolute left-3 top-3 flex max-w-[calc(100%-15rem)] flex-col items-start gap-5 anim-rise short:max-w-[calc(100%-13.5rem)] short:flex-row short:items-center short:gap-3 portrait:inset-x-3 portrait:top-20 portrait:max-w-none portrait:items-center portrait:gap-3">
        <Logo />
        <NameChip />
      </div>

      <div className="pointer-events-auto absolute right-3 top-3 flex gap-2">
        <button className={`btn btn-cream ${corner}`} aria-label="How to play" title="How to play" onClick={click(() => setOverlay('howto'))}>
          <Icon name="help" size={30} />
        </button>
        <button className={`btn btn-cream ${corner}`} aria-label="Settings" title="Settings" onClick={click(() => setOverlay('settings'))}>
          <Icon name="gear" size={30} />
        </button>
        <FeedbackButton className={corner} label={false} />
        <FullscreenButton className={`${corner} text-base`} />
      </div>

      <div className="pointer-events-auto absolute bottom-6 left-5 w-[min(360px,calc(100%-2.5rem))] anim-rise short:bottom-4 short:left-3 short:w-[min(300px,46vw)]">
        <button
          className="btn btn-green flex h-28 w-full items-center justify-center gap-4 text-6xl short:h-[clamp(60px,20vh,88px)] short:gap-2 short:text-4xl"
          onMouseEnter={() => audio.hover()}
          onClick={click(() => setOverlay('friends'))}
        >
          <Icon name="play" size="1em" />
          Play
        </button>
      </div>

      <div className="pointer-events-none absolute bottom-4 right-4 hidden text-right font-display text-xl text-white/90 drop-shadow-[0_2px_0_var(--color-ink)] min-[1180px]:block short:!hidden portrait:!hidden">
        Teamwork. Friendship. Gas.
      </div>
    </div>
  )
}
