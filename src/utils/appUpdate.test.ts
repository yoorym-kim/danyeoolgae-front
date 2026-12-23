import { expect, test, vi } from 'vitest'
import { reloadOnUpdate } from './appUpdate'

function open(controller: ServiceWorker | null, elapsed: number) {
  const sw = Object.assign(new EventTarget(), { controller }) as unknown as ServiceWorkerContainer
  const reload = vi.fn()
  reloadOnUpdate(sw, reload, () => elapsed)
  sw.dispatchEvent(new Event('controllerchange'))
  sw.dispatchEvent(new Event('controllerchange'))
  return reload
}
const old = {} as ServiceWorker

test('C001 화면을 연 직후 새 버전을 받으면 한 번만 다시 불러온다', () => {
  expect(open(old, 1_000)).toHaveBeenCalledTimes(1)
})
test('C001 쓰고 있던 화면은 새 버전이 나와도 다시 불러오지 않는다', () => {
  expect(open(old, 60_000)).not.toHaveBeenCalled()
})
test('C001 처음 방문한 화면은 다시 불러오지 않는다', () => {
  expect(open(null, 1_000)).not.toHaveBeenCalled()
})
