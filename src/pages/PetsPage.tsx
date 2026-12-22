import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import TextField from '../components/common/TextField'
import { ROUTES } from '../constants'
import { useCreatePet, usePets } from '../hooks/usePets'

const empty = { name: '', breed: '', birthDate: '', weightKg: '', neutered: false }

export default function PetsPage() {
  const { data: pets, isLoading } = usePets()
  const { mutate, isPending, error } = useCreatePet()
  const [form, setForm] = useState(empty)
  const [touched, setTouched] = useState(false)

  const nameError = form.name.trim() && form.name.length <= 20 ? '' : '이름을 1~20자로 입력해 주세요'
  const weight = form.weightKg ? Number(form.weightKg) : undefined
  const weightError = weight === undefined || (weight >= 0.1 && weight <= 100) ? '' : '몸무게는 0.1~100kg 사이로 입력해 주세요'

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (nameError || weightError) return
    mutate(
      {
        name: form.name.trim(),
        species: 'DOG',
        breed: form.breed.trim() || undefined,
        birthDate: form.birthDate || undefined,
        weightKg: weight,
        neutered: form.neutered,
      },
      { onSuccess: () => { setForm(empty); setTouched(false) } },
    )
  }

  return (
    <main className="mx-auto max-w-md p-6">
      <Link to={ROUTES.home} className="text-sm text-gray-500">← 홈</Link>
      <h1 className="mt-2 text-2xl font-bold">우리 아이</h1>

      <section className="mt-4">
        {isLoading ? (
          <p className="text-gray-500">불러오는 중…</p>
        ) : pets && pets.length > 0 ? (
          <ul className="space-y-2">
            {pets.map((p) => (
              <li key={p.petId} className="rounded-lg border border-gray-200 px-4 py-3">🐶 {p.name}</li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500">아직 등록된 아이가 없어요. 아래에서 등록해 주세요.</p>
        )}
      </section>

      <form onSubmit={submit} noValidate className="mt-8 space-y-4">
        <h2 className="text-lg font-semibold">반려견 등록</h2>
        <TextField label="이름" name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={touched ? nameError : ''} />
        <TextField label="견종 (선택)" name="breed" value={form.breed} onChange={(e) => setForm({ ...form, breed: e.target.value })} />
        <TextField label="생일 (선택)" name="birthDate" type="date" value={form.birthDate} onChange={(e) => setForm({ ...form, birthDate: e.target.value })} />
        <TextField label="몸무게 kg (선택)" name="weightKg" type="number" step="0.1" value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: e.target.value })} error={touched ? weightError : ''} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.neutered} onChange={(e) => setForm({ ...form, neutered: e.target.checked })} />
          중성화했어요
        </label>
        <p className="text-xs text-gray-500">현재는 강아지만 등록할 수 있어요.</p>
        {error && <p role="alert" className="text-sm text-red-600">{error.message}</p>}
        <button type="submit" disabled={isPending} className="w-full rounded-lg bg-amber-500 py-2 font-semibold text-white disabled:opacity-50">
          {isPending ? '등록 중…' : '등록하기'}
        </button>
      </form>
    </main>
  )
}
