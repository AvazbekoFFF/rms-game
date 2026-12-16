import { GAME_LOGO, GAME_NAME } from '../../brand'
import { Icon } from './Icon'

export function Logo({ size = 'lg' }: { size?: 'lg' | 'md' }) {
  return (
    <div
      role="img"
      aria-label={GAME_NAME}
      className="relative inline-flex w-max -rotate-3 select-none flex-col items-center whitespace-nowrap px-2 font-display anim-float"
      style={{ fontSize: size === 'lg' ? 'clamp(46px, min(9.6vw, 13.2vh), 126px)' : '60px' }}
    >
      <div className="flex items-center gap-[0.035em]">
        <span
          className="stroke-text leading-[0.86]"
          style={{
            backgroundImage: 'linear-gradient(#eeff99 6%, #b6f545 38%, #8cdb28 60%, #58b720 91%)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            WebkitTextStrokeWidth: 'max(5px, .095em)',
            filter: 'drop-shadow(0 .065em 0 var(--color-ink))',
          }}
        >
          {GAME_LOGO.firstLine}
        </span>
        <Icon name="toot" size="0.68em" className="anim-wobble" />
      </div>
      <span
        className="stroke-text leading-[0.94] text-white"
        style={{
          fontSize: '.57em',
          marginTop: '-.07em',
          WebkitTextStrokeWidth: 'max(4px, .15em)',
          filter: 'drop-shadow(0 .105em 0 var(--color-ink))',
        }}
      >
        {GAME_LOGO.secondLine}
      </span>
    </div>
  )
}
