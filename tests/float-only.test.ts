import { expect, it } from 'vitest'
import { COURSE_LIST, getCourse } from '../src/sim/courses'
import { LEAVE_CLOSE_CODE, PROTOCOL_VERSION as v } from '../src/sim/protocol'
import { Sim } from '../src/sim/sim'
import { EMPTY_INPUT } from '../src/sim/types'
import { connect, freePort, startServer } from './server'

it.each(['bishkek', 'astana', 'cologne'])(
  'keeps all rivers on one raft in %s even for older clients',
  async (city) => {
    const port = await freePort()
    await startServer(port, '', { NODE_ENV: 'test', TEST_RACE_MODE: 'false' })
    for (const { id: course } of COURSE_LIST) {
      const host = await connect(port)
      host.send({ type: 'join', v, name: 'Host', course, city, rafts: 4 })
      const welcome = await host.next('welcome')
      expect(welcome).toMatchObject({ course, city })
      expect((await host.next('snap')).s.rafts).toHaveLength(1)
      host.send({ type: 'rafts', count: 3 })
      host.send({ type: 'ping', t: 1 })
      await host.next('pong')
      const guest = await connect(port)
      guest.send({ type: 'join', v, name: 'Guest', room: welcome.room })
      expect(await guest.next('welcome')).toMatchObject({ course, city })
      expect((await guest.next('roster')).players.map((p) => p.raft)).toEqual([0, 0])
      expect((await guest.next('snap')).s.rafts).toHaveLength(1)
      host.ws.close()
      guest.ws.close()
    }
  },
  30000,
)

it('spaces the starting crew evenly and inserts a late fifth without moving anyone', () => {
  const sim = new Sim(getCourse('lazy-river'), 1)
  for (let i = 1; i <= 4; i++) {
    sim.addNewcomer(i, 'P' + i)
    const rims = sim
      .crew(0)
      .map((p) => p.rim)
      .sort((a, b) => a - b)
    for (let k = 1; k < i; k++) expect(rims[k] - rims[k - 1]).toBeCloseTo((2 * Math.PI) / i)
  }
  sim.phase = 'racing'
  const before = sim.crew(0).map((p) => p.rim)
  sim.addNewcomer(5, 'P5')
  sim.step()
  expect(
    sim
      .crew(0)
      .slice(0, 4)
      .map((p) => p.rim),
  ).toEqual(before)
  sim.restart()
  const rims = sim
    .crew(0)
    .map((p) => p.rim)
    .sort((a, b) => a - b)
  for (let k = 1; k < 5; k++) expect(rims[k] - rims[k - 1]).toBeCloseTo((2 * Math.PI) / 5)
})

it('each of five players can steer and burst, and balanced thrust cancels', () => {
  function velocity(active: number[], burst = false) {
    const sim = new Sim(getCourse('lazy-river'), 1)
    for (let i = 1; i <= 5; i++) sim.addNewcomer(i, 'P' + i)
    for (const id of active) {
      sim.setInput(id, EMPTY_INPUT)
      sim.setInput(id, { ...EMPTY_INPUT, fart: true, burst: burst ? 1 : 0 })
    }
    sim.step()
    const { vx, vz } = sim.rafts[0]
    return { vx, vz }
  }
  const ids = [1, 2, 3, 4, 5]
  const idle = velocity([])
  const delta = (v: typeof idle) => Math.hypot(v.vx - idle.vx, v.vz - idle.vz)
  expect(delta(velocity(ids))).toBeCloseTo(0)
  for (const id of ids) {
    const push = delta(velocity([id]))
    expect(push).toBeGreaterThan(0)
    expect(delta(velocity([id], true))).toBeGreaterThan(push)
  }
})

it('shares one raft across five sockets, reserves and releases seats and serializes competing joins', async () => {
  const port = await freePort()
  await startServer(port)
  const clients = []
  let room: string | undefined
  for (let i = 1; i <= 5; i++) {
    const c = await connect(port)
    c.send({ type: 'join', v, name: 'P' + i, room, course: 'lazy-river' })
    room = (await c.next('welcome')).room
    const { s } = await c.next('snap')
    expect(s.rafts).toHaveLength(1)
    expect(s.players.map((p) => p.seat)).toEqual(Array.from({ length: i }, (_, k) => k))
    clients.push(c)
  }
  const host = clients[0]
  const fifth = clients[4]
  const { id, token } = await fifth.next('welcome')
  const extra = await connect(port)
  extra.send({ type: 'join', v, room, name: 'Six' })
  expect(await extra.next('error')).toMatchObject({ code: 'full', message: 'Room is full (5/5)' })
  for (const c of clients) c.send({ type: 'input', ...EMPTY_INPUT, walk: 1, fart: true })
  const moving = await host.next('snap', (m) => m.s.players.length === 5 && m.s.players.every((p) => p.fart && p.walk === 1))
  for (const c of clients) c.send({ type: 'input', ...EMPTY_INPUT, walk: 1, fart: true, burst: 1 })
  const burst = await host.next('snap', (m) => m.s.tick > moving.s.tick && m.s.players.every((p) => p.burstAgo < 0.3))
  for (const c of clients) expect((await c.next('snap', (m) => m.s.tick === burst.s.tick)).s).toEqual(burst.s)
  fifth.ws.terminate()
  await host.next('roster', (m) => m.players.some((p) => p.id === id && p.away))
  const back = await connect(port)
  back.send({ type: 'join', v, room, name: 'P5', resume: token })
  expect((await back.next('welcome')).id).toBe(id)
  expect((await back.next('snap')).s.players.map((p) => p.id)).toEqual(burst.s.players.map((p) => p.id))
  host.send({ type: 'restart' })
  await back.next('events', (m) => m.events.some((e) => e.type === 'restart'))
  host.inbox.length = 0
  back.ws.close(LEAVE_CLOSE_CODE)
  await host.next('roster', (m) => m.players.length === 4 && !m.players.some((p) => p.id === id))
  const pair = await Promise.all([connect(port), connect(port)])
  for (const c of pair) c.send({ type: 'join', v, room, name: 'Last' })
  const results = await Promise.all(pair.map((c) => Promise.race([c.next('welcome'), c.next('error')])))
  expect(results.map((r) => r.type).sort()).toEqual(['error', 'welcome'])
}, 15000)
