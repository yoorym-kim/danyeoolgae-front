import { useEffect, useRef, useState, type FormEvent } from 'react'
import { generatePath, Link } from 'react-router-dom'
import AddScene from '../components/common/AddScene'
import ProgressBar from '../components/common/ProgressBar'
import TextField from '../components/common/TextField'
import { ROUTES } from '../constants'
import { usePets } from '../hooks/usePets'
import { useScenes } from '../hooks/useScenes'
import { useSessionStatus } from '../hooks/useSession'
import { useUploadStore } from '../stores/uploadStore'
import type { SessionStatus } from '../types/upload'
import { fromKst, startedAtError, suggestStartedAt, toKst, toKstInput } from '../utils/kst'
import { videoError } from '../utils/upload'
import { isSameFile, type UploadRecord } from '../utils/uploadRecord'
import { readDuration } from '../utils/video'

const primary = 'w-full rounded-lg bg-amber-500 py-2 font-semibold text-white disabled:opacity-50'
const secondary = 'w-full rounded-lg border border-gray-300 py-2 text-sm disabled:opacity-50'

function UploadForm() {
  const begin = useUploadStore((s) => s.begin)
  const notice = useUploadStore((s) => s.notice)
  const pets = usePets()
  const scenes = useScenes()
  const [petIds, setPetIds] = useState<number[]>([])
  const [sceneId, setSceneId] = useState<number>()
  const [file, setFile] = useState<File>()
  const [startedAt, setStartedAt] = useState('')
  const [estimated, setEstimated] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  // 길이를 읽는 동안 다른 파일을 고르거나 직접 입력하면 늦게 온 제안을 버린다.
  const suggestion = useRef(0)

  if (pets.isLoading || scenes.isLoading) return <p className="mt-4 text-gray-500">불러오는 중…</p>
  const loadError = pets.error ?? scenes.error
  if (loadError) return <p role="alert" className="mt-4 text-sm text-red-600">{loadError.message}</p>
  if (!pets.data?.length) {
    return (
      <p className="mt-4 text-gray-600">
        먼저 <Link to={ROUTES.pets} className="font-semibold text-amber-600 underline">우리 아이를 등록</Link>해 주세요.
      </p>
    )
  }

  // 반려견·장면이 하나뿐이면 미리 골라 둔다.
  const selectedPets = petIds.length ? petIds : pets.data.length === 1 ? [pets.data[0].petId!] : []
  const selectedScene = sceneId ?? scenes.data?.[0]?.sceneId
  const fileError = file ? videoError(file) : ''
  const timeError = startedAt ? startedAtError(startedAt, now) : ''

  const pickFile = async (picked: File | undefined) => {
    const request = ++suggestion.current
    setFile(picked)
    setStartedAt('')
    setEstimated(false)
    if (!picked || videoError(picked)) return
    const duration = await readDuration(picked)
    if (request !== suggestion.current) return
    setNow(Date.now())
    setStartedAt(suggestStartedAt(picked.lastModified, duration))
    setEstimated(true)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!file || fileError || !selectedScene || !selectedPets.length) return
    if (startedAtError(startedAt, Date.now())) return setNow(Date.now())
    begin({ file, sceneId: selectedScene, petIds: selectedPets, startedAt: toKst(fromKst(startedAt)) })
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-6">
      {notice && <p role="status" className="text-sm text-gray-600">{notice}</p>}

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-gray-700">영상에 나오는 아이</legend>
        {pets.data.map((p) => (
          <label key={p.petId} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={selectedPets.includes(p.petId!)}
              onChange={(e) =>
                setPetIds(e.target.checked ? [...selectedPets, p.petId!] : selectedPets.filter((id) => id !== p.petId))
              }
            />
            {p.name}
          </label>
        ))}
      </fieldset>

      <div className="space-y-2">
        {!!scenes.data?.length && (
          <label className="block text-sm font-medium text-gray-700">
            촬영한 장면
            <select
              value={selectedScene}
              onChange={(e) => setSceneId(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2"
            >
              {scenes.data.map((s) => (
                <option key={s.sceneId} value={s.sceneId}>{s.name}</option>
              ))}
            </select>
          </label>
        )}
        <AddScene onAdded={setSceneId} />
      </div>

      <TextField
        label="영상 파일"
        name="video"
        type="file"
        accept="video/mp4,video/quicktime,.mp4,.mov"
        hint="mp4·mov, 최대 5GB"
        error={fileError}
        onChange={(e) => void pickFile(e.target.files?.[0])}
      />

      <TextField
        label="외출 시작 시각 (한국 시각)"
        name="startedAt"
        type="datetime-local"
        required
        max={toKstInput(now)}
        value={startedAt}
        error={timeError}
        hint={estimated ? '파일 정보로 추정한 값이에요. 맞는지 확인하고 다르면 고쳐 주세요.' : '영상을 고르면 추정한 시각을 채워 드려요.'}
        onChange={(e) => {
          suggestion.current++
          setEstimated(false)
          setNow(Date.now())
          setStartedAt(e.target.value)
        }}
      />

      <button type="submit" disabled={!file || !!fileError || !startedAt || !!timeError || !selectedScene || !selectedPets.length} className={primary}>
        올리기
      </button>
    </form>
  )
}

function ResumeForm({ record }: { record: UploadRecord }) {
  const resume = useUploadStore((s) => s.resume)
  const discard = useUploadStore((s) => s.discard)
  const [wrongFile, setWrongFile] = useState(false)
  const uploaded = Math.floor((record.parts.length / record.upload.totalParts) * 100)

  return (
    <section className="mt-4 space-y-4">
      <p className="break-all">
        올리다 만 영상이 있어요: <strong>{record.fileName}</strong> (약 {uploaded}% 올림)
      </p>
      <TextField
        label="같은 파일을 고르면 이어서 올려요"
        name="video"
        type="file"
        accept="video/mp4,video/quicktime,.mp4,.mov"
        error={wrongFile ? '올리던 파일과 이름이나 크기가 달라요' : ''}
        onChange={(e) => {
          const file = e.target.files?.[0]
          setWrongFile(!!file && !isSameFile(record, file))
          if (file) resume(file)
        }}
      />
      <button type="button" onClick={discard} className={secondary}>버리고 새로 올리기</button>
    </section>
  )
}

const statusText: Record<SessionStatus, string> = {
  PLANNED: '업로드를 확인하고 있어요',
  ACTIVE: '기록 중이에요',
  ENDED: '업로드 완료. 분석을 기다리고 있어요',
  ANALYZING: '영상을 분석하고 있어요',
  ANALYZED: '분석이 끝났어요',
  FAILED: '분석에 실패했어요',
}

function AnalysisStatus() {
  const sessionId = useUploadStore((s) => s.sessionId)
  const reset = useUploadStore((s) => s.reset)
  const { data, error } = useSessionStatus(sessionId)

  return (
    <section className="mt-4 space-y-4">
      <p role="status">{data ? statusText[data.status] : '상태를 확인하는 중…'}</p>
      {data?.status === 'ANALYZING' && <ProgressBar label="분석 진행률" ratio={data.progress ?? 0} />}
      {error && <p role="alert" className="text-sm text-red-600">상태를 불러오지 못했어요. {error.message}</p>}
      {sessionId !== null && (
        <Link to={generatePath(ROUTES.session, { sessionId: String(sessionId) })} className={`block text-center ${secondary}`}>
          이 기록 보기
        </Link>
      )}
      <button type="button" onClick={reset} className={secondary}>다른 영상 올리기</button>
    </section>
  )
}

function UploadProgress() {
  const { phase, fileName, uploadedBytes, totalBytes, error, retry, cancel } = useUploadStore()
  const label = {
    preparing: '업로드 준비 중',
    uploading: '올리는 중',
    completing: '마무리하는 중',
    cancelling: '취소하는 중',
    failed: '업로드가 멈췄어요',
  }[phase as 'preparing' | 'uploading' | 'completing' | 'cancelling' | 'failed']

  return (
    <section className="mt-4 space-y-4">
      <p className="break-all font-medium">{fileName}</p>
      <ProgressBar label={label} ratio={uploadedBytes / totalBytes} />
      {phase === 'failed' ? (
        <>
          <p role="alert" className="text-sm text-red-600">{error}</p>
          <button type="button" onClick={retry} className={primary}>다시 시도</button>
        </>
      ) : (
        <p className="text-xs text-gray-500">창을 닫으면 멈춰요. 같은 파일을 다시 고르면 이어서 올릴 수 있어요.</p>
      )}
      <button type="button" onClick={cancel} disabled={phase === 'completing' || phase === 'cancelling'} className={secondary}>
        취소
      </button>
    </section>
  )
}

export default function UploadPage() {
  const phase = useUploadStore((s) => s.phase)
  const resumable = useUploadStore((s) => s.resumable)
  const active = phase !== 'idle' && phase !== 'done'

  useEffect(() => {
    if (!active) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [active])

  return (
    <main className="mx-auto max-w-md p-6">
      <Link to={ROUTES.home} className="text-sm text-gray-500">← 홈</Link>
      <h1 className="mt-2 text-2xl font-bold">영상 올리기</h1>
      {phase === 'done' ? <AnalysisStatus /> : phase !== 'idle' ? <UploadProgress /> : resumable ? <ResumeForm record={resumable} /> : <UploadForm />}
    </main>
  )
}
