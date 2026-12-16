import { expect, it } from 'vitest'
import { PROTOCOL_VERSION as v } from '../src/sim/protocol'
import { connect, freePort, startServer } from './server'

it.each(['bishkek', 'astana', 'cologne'])(
  'keeps the creator’s city for guests and observers across river changes in %s',
  async (selected) => {
    const port = await freePort()
    await startServer(port)
    const host = await connect(port)
    host.send({ type: 'join', v, name: 'Host', city: selected })
    const { room, city } = await host.next('welcome')
    expect(city).toBe(selected)
    const guest = await connect(port)
    guest.send({ type: 'join', v, name: 'Guest', room, city: 'original' })
    expect((await guest.next('welcome')).city).toBe(city)
    host.send({ type: 'restart', course: 'canyon-run' })
    await guest.next('course')
    const viewer = await connect(port)
    viewer.send({ type: 'watch', v, room })
    expect(await viewer.next('watching')).toMatchObject({ course: 'canyon-run', city })
    const invalid = await connect(port)
    invalid.send({ type: 'join', v, name: 'Other', city: 'unknown' })
    expect((await invalid.next('welcome')).city).toBe('original')
  },
  30000,
)
