'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function CreatePartnerForm() {
  const router = useRouter()
  const [form, setForm] = useState({ username: '', password: '', display_name: '', company_limit: '10' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      const res = await fetch('/api/admin/partners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, company_limit: Number(form.company_limit) }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Error al crear partner')
        return
      }
      setSuccess(`Partner "${data.username}" creado correctamente.`)
      setForm({ username: '', password: '', display_name: '', company_limit: '10' })
      router.refresh()
    } catch {
      setError('Error de conexión')
    } finally {
      setLoading(false)
    }
  }

  const inputCls = 'rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full'

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">Usuario <span className="text-red-500">*</span></label>
        <input required className={inputCls} value={form.username} onChange={e => update('username', e.target.value)} placeholder="partner_empresa" />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">Contraseña <span className="text-red-500">*</span></label>
        <input required type="password" className={inputCls} value={form.password} onChange={e => update('password', e.target.value)} placeholder="Mínimo 8 caracteres" minLength={8} />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">Nombre para mostrar <span className="text-red-500">*</span></label>
        <input required className={inputCls} value={form.display_name} onChange={e => update('display_name', e.target.value)} placeholder="Distribuidora S.L." />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">Límite de empresas <span className="text-red-500">*</span></label>
        <input required type="number" min={1} className={inputCls} value={form.company_limit} onChange={e => update('company_limit', e.target.value)} />
      </div>

      {error && <p className="sm:col-span-2 text-sm text-red-600">{error}</p>}
      {success && <p className="sm:col-span-2 text-sm text-green-700">{success}</p>}

      <div className="sm:col-span-2 flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? 'Creando...' : 'Crear partner'}
        </button>
      </div>
    </form>
  )
}
