import { useRef, useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { generatePath, Link, useSearchParams } from 'react-router-dom'
import LiveMode from '../components/common/LiveMode'
import FileField from '../components/common/FileField'
import ProgressBar from '../components/common/ProgressBar'
import SceneSelect from '../components/common/SceneSelect'
import Character from '../components/common/Character'
import UploadZones from '../components/zones/UploadZones'
import TextField from '../components/common/TextField'
import PetTag from '../components/pets/PetTag'
import { ROUTES } from '../constants'
import { usePets } from '../hooks/usePets'
import { useScenes } from '../hooks/useScenes'
import { useZones } from '../hooks/useZones'
import { useSessionStatus } from '../hooks/useSession'
import { putSceneImage } from '../lib/api/scenes'
import { useUploadStore } from '../stores/uploadStore'
import type { SessionStatus } from '../types/upload'
import type { ZoneDraft } from '../types/zone'
import { fromKst, startedAtError, suggestStartedAt, toKst, toKstInput } from '../utils/kst'
import { inProgress, WAITING_NOTE } from '../utils/report'
import { videoError } from '../utils/upload'
import { isSameFile, type UploadRecord } from '../utils/uploadRecord'
import { captureFrame, dataUrlToBlob, readDuration } from '../utils/video'
import { toDraft, toInput, zoneNameError } from '../utils/zones'
import Loading from '../components/common/Loading'

const primary = 'btn w-full'
const secondary = 'btn-line w-full'
const VIDEO_ACCEPT = 'video/mp4,video/quicktime,.mp4,.mov'

function UploadForm() {
  const begin = useUploadStore((s) => s.begin)
  const notice = useUploadStore((s) => s.notice)
  const pets = usePets()
  const scenes = useScenes()
  const [petIds, setPetIds] = useState<number[]>([])
  const qc = useQueryClient()
  const [params] = useSearchParams()
  const [sceneId, setSceneId] = useState<number | undefined>(() => Number(params.get('sceneId')) || undefined)
  const [file, setFile] = useState<File>()
  const [startedAt, setStartedAt] = useState('')
  const [frame, setFrame] = useState<string | null>()
  /** 이 화면에서 고친 구역. 고치지 않았으면 장면에 남아 있는 지난번 구역을 쓴다 */
  const [ownZones, setOwnZones] = useState<ZoneDraft[]>()
  /** 고친 구역을 장면에도 저장할지 */
  const [saveZones, setSaveZones] = useState<boolean>()
  const [editingZones, setEditingZones] = useState(false)
  const [estimated, setEstimated] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  // 길이를 읽는 동안 다른 파일을 고르거나 직접 입력하면 늦게 온 제안을 버린다.
  const suggestion = useRef(0)
  const picking = useRef(0)

  const scene = scenes.data?.find((s) => s.sceneId === sceneId) ?? scenes.data?.[0]
  const selectedScene = scene?.sceneId
  const saved = useZones(selectedScene)

  if (pets.isLoading || scenes.isLoading) return <Loading className="mt-4" />
  const loadError = pets.error ?? scenes.error
  if (loadError) return <p role="alert" className="mt-4 text-sm text-danger">{loadError.message}</p>
  if (!pets.data?.length) {
    return (
      <p className="mt-4 text-muted">
        먼저 <Link to={ROUTES.pets} className="link">반려동물을 등록</Link>해 주세요.
      </p>
    )
  }

  // 반려동물·장면이 하나뿐이면 미리 골라 둔다.
  const selectedPets = petIds.length ? petIds : pets.data.length === 1 ? [pets.data[0].petId!] : []
  const zones = ownZones ?? (selectedScene === undefined ? [] : saved.data?.map(toDraft))
  const zonesReady = !!zones && !editingZones && frame !== undefined && !zones.some((z) => zoneNameError(z.name))
  const fileError = file ? videoError(file) : ''
  const missing = !selectedPets.length ? '영상에 나오는 아이를 골라 주세요.' : !selectedScene ? '촬영한 장면을 골라 주세요.' : !file ? '' : editingZones ? '구역 수정을 마쳐 주세요.' : ''
  const timeError = startedAt ? startedAtError(startedAt, now) : ''

  const resetZones = () => {
    setOwnZones(undefined)
    setSaveZones(undefined)
    setEditingZones(false)
  }

  const pickFile = async (picked: File) => {
    const request = ++suggestion.current
    const pick = ++picking.current
    setFile(picked)
    setFrame(undefined)
    resetZones()
    setStartedAt('')
    setEstimated(false)
    if (videoError(picked)) return
    void captureFrame(picked).then((f) => pick === picking.current && setFrame(f))
    const duration = await readDuration(picked)
    if (request !== suggestion.current) return
    setNow(Date.now())
    setStartedAt(suggestStartedAt(picked.lastModified, duration))
    setEstimated(true)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!file || fileError || !selectedScene || !selectedPets.length || !zonesReady) return
    if (startedAtError(startedAt, Date.now())) return setNow(Date.now())
    begin({ file, sceneId: selectedScene, petIds: selectedPets, startedAt: toKst(fromKst(startedAt)), zones: zones.map(toInput), saveZones: saveZones ?? false })
    // 구역을 그린 화면을 장면에 남겨 두면 구역 관리에서 겹쳐 볼 수 있다. 저장하지 못해도 업로드에는 영향이 없다.
    if (frame && zones.length && (saveZones ?? !scene?.imageUrl)) {
      putSceneImage(selectedScene, dataUrlToBlob(frame)).then(() => qc.invalidateQueries({ queryKey: ['scenes'] }), () => undefined)
    }
  }

  return (
    <form onSubmit={submit} className="card mt-4 space-y-6 p-5">
      {notice && <p role="status" className="text-sm text-muted">{notice}</p>}

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-ink">영상에 나오는 아이</legend>
        {pets.data.map((p) => (
          <label key={p.petId} className="flex min-h-11 items-center gap-3">
            <input
              type="checkbox"
              checked={selectedPets.includes(p.petId!)}
              onChange={(e) =>
                setPetIds(e.target.checked ? [...selectedPets, p.petId!] : selectedPets.filter((id) => id !== p.petId))
              }
            />
            <PetTag pet={p} large />
          </label>
        ))}
      </fieldset>

      <SceneSelect label="촬영한 장면" scenes={scenes.data ?? []} value={selectedScene} onChange={(id) => { setSceneId(id); if (selectedScene !== undefined) resetZones() }} />

      <FileField label="영상 파일" accept={VIDEO_ACCEPT} fileName={file?.name} hint="mp4·mov, 최대 5GB" error={fileError} onPick={(f) => void pickFile(f)} />

      {file && !fileError && (
        saved.error ? (
          <p role="alert" className="text-sm text-danger">구역을 불러오지 못했어요. {saved.error.message}</p>
        ) : zones && (
          <UploadZones
            key={`${file.name}-${file.lastModified}-${selectedScene}`}
            file={file}
            sceneId={selectedScene}
            frame={frame}
            onPick={setFrame}
            zones={zones}
            hasSaved={!!saved.data?.length}
            save={ownZones && saveZones}
            onChange={setOwnZones}
            onSaveChange={setSaveZones}
            onEditingChange={setEditingZones}
          />
        )
      )}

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

      <button type="submit" disabled={!file || !!fileError || !startedAt || !!timeError || !selectedScene || !selectedPets.length || !zonesReady} className={primary}>
        올리기
      </button>
      {missing && <p className="text-sm text-muted">{missing}</p>}
    </form>
  )
}

function ResumeForm({ record }: { record: UploadRecord }) {
  const resume = useUploadStore((s) => s.resume)
  const discard = useUploadStore((s) => s.discard)
  const [wrongFile, setWrongFile] = useState(false)
  const uploaded = Math.floor((record.parts.length / record.upload.totalParts) * 100)

  return (
    <section className="card mt-4 space-y-4 p-5">
      <p className="break-all">
        올리다 만 영상이 있어요: <strong>{record.fileName}</strong> (약 {uploaded}% 올림)
      </p>
      <FileField
        label="같은 파일을 고르면 이어서 올려요"
        accept={VIDEO_ACCEPT}
        error={wrongFile ? '올리던 파일과 이름이나 크기가 달라요' : ''}
        onPick={(file) => {
          setWrongFile(!isSameFile(record, file))
          resume(file)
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
    <section className="card mt-4 space-y-4 p-5">
      <p role="status" className="space-y-2 font-semibold">
        {(!data || data.status === 'PLANNED' || inProgress(data.status)) && !error && <Character name="pace" className="mb-3 w-20" />}
        {data ? statusText[data.status] : '상태를 확인하는 중…'}
      </p>
      {data?.status === 'ENDED' && <p className="text-sm text-muted">{WAITING_NOTE}</p>}
      {data?.status === 'ANALYZING' && <ProgressBar label="분석 진행률" ratio={data.progress ?? 0} />}
      {error && <p role="alert" className="text-sm text-danger">상태를 불러오지 못했어요. {error.message}</p>}
      {sessionId !== null && (
        <Link to={generatePath(ROUTES.session, { sessionId: String(sessionId) })} className={secondary}>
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
    waiting: '연결을 기다리는 중',
    failed: '업로드가 멈췄어요',
  }[phase as 'waiting' | 'preparing' | 'uploading' | 'completing' | 'cancelling' | 'failed']

  return (
    <section className="card mt-4 space-y-4 p-5">
      <p className="space-y-2 break-all font-medium">{phase !== 'failed' && <Character name="pace" className="mb-3 w-20" />}{fileName}</p>
      <ProgressBar label={label} ratio={uploadedBytes / totalBytes} />
      {phase === 'failed' ? (
        <>
          <p role="alert" className="text-sm text-danger">{error}</p>
          <button type="button" onClick={retry} className={primary}>다시 시도</button>
        </>
      ) : (
        <>
          <p role="status" className="text-sm text-muted">{phase === 'waiting' ? '연결이 끊겨 잠시 멈췄어요. 연결되면 멈춘 곳부터 알아서 이어 올려요.' : '화면이 켜져 있는 동안 올려요. 다른 앱을 쓰다 돌아오면 멈춘 곳부터 이어 올려요.'}</p>
          {phase === 'waiting' && <button type="button" onClick={retry} className="btn-soft w-full">지금 다시 시도</button>}
          <p className="text-xs text-muted">창을 닫았다면 같은 파일을 다시 골라 이어서 올릴 수 있어요.</p>
        </>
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
  return (
    <main className="mx-auto max-w-md p-5 lg:max-w-lg lg:p-6">
      <h1 className="title">영상 올리기</h1>
      {phase === 'done' ? <AnalysisStatus /> : phase !== 'idle' ? <UploadProgress /> : resumable ? <ResumeForm record={resumable} /> : <><UploadForm /><LiveMode /></>}
    </main>
  )
}
