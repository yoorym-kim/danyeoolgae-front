import { describe, expect, it, vi } from 'vitest'
import { MAX_BYTES, partRange, uploadParts, UploadError, videoContentType, videoError } from './upload'

const noDelay = async () => {}

function setup(size: number, partSize = 10) {
  const getUrls = vi.fn(async (ns: number[]) => ns.map((n) => ({ partNumber: n, url: `u${n}`, expiresIn: 900 })))
  const put = vi.fn(async (url: string, _body: Blob) => `etag-${url}`)
  const options = {
    file: new Blob(['x'.repeat(size)]),
    partSize,
    totalParts: Math.ceil(size / partSize),
    etags: new Map<number, string>(),
    signal: new AbortController().signal,
    getUrls,
    put,
    onProgress: vi.fn(),
    delay: noDelay,
  }
  return { options, getUrls, put }
}

describe('파일 검사와 분할', () => {
  it('마지막 파트는 남은 크기만 차지한다', () => {
    expect(partRange(1, 10, 25)).toEqual([0, 10])
    expect(partRange(3, 10, 25)).toEqual([20, 25])
  })

  it('지원 형식과 크기를 검사한다', () => {
    expect(videoContentType({ name: 'a.MOV', type: '' })).toBe('video/quicktime')
    expect(videoContentType({ name: 'a.avi', type: 'video/avi' })).toBeNull()
    expect(videoError({ name: 'a.mp4', type: 'video/mp4', size: MAX_BYTES })).toBe('')
    expect(videoError({ name: 'a.mp4', type: 'video/mp4', size: MAX_BYTES + 1 })).not.toBe('')
    expect(videoError({ name: 'a.mp4', type: 'video/mp4', size: 0 })).not.toBe('')
  })
})

describe('uploadParts', () => {
  it('URL을 20개 이하로 나눠 받고 모든 파트의 ETag를 모은다', async () => {
    const { options, getUrls, put } = setup(445)
    await uploadParts(options)
    expect(getUrls.mock.calls.map(([ns]) => ns.length)).toEqual([20, 20, 5])
    expect(options.etags.size).toBe(45)
    expect(options.etags.get(45)).toBe('etag-u45')
    expect(put.mock.calls.reduce((sum, [, body]) => sum + body.size, 0)).toBe(445)
    expect(options.onProgress).toHaveBeenLastCalledWith(445)
  })

  it('실패한 파트는 새 URL로 다시 올린다', async () => {
    const { options, getUrls, put } = setup(20)
    put.mockRejectedValueOnce(new Error('network'))
    await uploadParts(options)
    expect(options.etags.size).toBe(2)
    expect(put).toHaveBeenCalledTimes(3)
    expect(getUrls).toHaveBeenLastCalledWith([1])
  })

  it('세 번 실패하면 멈추고, 다시 부르면 남은 파트만 올린다', async () => {
    const { options, put } = setup(30)
    put.mockImplementation(async (url) => {
      if (url === 'u2') throw new Error('down')
      return `etag-${url}`
    })
    await expect(uploadParts(options)).rejects.toThrow('down')
    expect(put.mock.calls.filter(([url]) => url === 'u2')).toHaveLength(3)
    expect(options.etags.has(2)).toBe(false)

    const uploaded = [...options.etags.keys()]
    put.mockClear()
    put.mockImplementation(async (url) => `etag-${url}`)
    await uploadParts(options)
    expect(put).toHaveBeenCalledTimes(3 - uploaded.length)
    expect(options.etags.size).toBe(3)
  })

  it('다시 해도 같은 오류와 4xx는 재시도하지 않는다', async () => {
    for (const error of [new UploadError('no etag'), Object.assign(new Error('conflict'), { status: 409 })]) {
      const { options, put } = setup(10)
      put.mockRejectedValue(error)
      await expect(uploadParts(options)).rejects.toBe(error)
      expect(put).toHaveBeenCalledTimes(1)
    }
  })

  it('취소하면 더 올리지 않는다', async () => {
    const { options, put } = setup(100)
    const controller = new AbortController()
    put.mockImplementation(async () => {
      controller.abort()
      throw controller.signal.reason
    })
    await expect(uploadParts({ ...options, signal: controller.signal })).rejects.toThrow()
    expect(put).toHaveBeenCalledTimes(1)
  })
})
