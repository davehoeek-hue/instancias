'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import FormField from './FormField'
import type { OnboardingInput } from '@/lib/validation'

type FieldErrors = Partial<Record<keyof OnboardingInput, string[]>>

const INITIAL: OnboardingInput = {
  company_name: '',
  cif_vat: '',
  person_type: 'J',
  access_email: '',
  billing_email: '',
  address: '',
  province: '',
  postal_code: '',
  signer_email: '',
  signer_phone: '',
  legal_rep_name: '',
  legal_rep_dni: '',
  legal_rep_address: '',
}

export default function OnboardingForm() {
  const router = useRouter()
  const [data, setData] = useState<OnboardingInput>(INITIAL)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')

  function field(name: keyof OnboardingInput) {
    return {
      name,
      value: data[name] as string,
      error: errors[name]?.[0],
      onChange: (v: string) => setData((prev) => ({ ...prev, [name]: v })),
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setErrors({})
    setServerError('')

    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const json = await res.json()

      if (!res.ok) {
        if (json.details) {
          setErrors(json.details as FieldErrors)
        } else {
          setServerError(json.error ?? 'Error al enviar la solicitud')
        }
        return
      }

      router.push('/form-success')
    } catch {
      setServerError('Error de conexión. Por favor, inténtelo de nuevo.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8">
      {/* Company data */}
      <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-gray-800">Datos de la empresa</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <FormField
              label="Nombre de la empresa"
              required
              {...field('company_name')}
              placeholder="Empresa S.L."
            />
          </div>
          <FormField
            label="CIF/VAT"
            required
            {...field('cif_vat')}
            placeholder="ESA12345678"
            hint="Formato: ES + 8-9 caracteres (ej: ESA12345678)"
          />
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">
              Tipo de persona <span className="text-red-500">*</span>
            </label>
            <select
              value={data.person_type}
              onChange={(e) => setData((prev) => ({ ...prev, person_type: e.target.value as 'J' | 'F' }))}
              className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="J">Jurídica (J)</option>
              <option value="F">Física (F)</option>
            </select>
            {errors.person_type && <p className="text-xs text-red-600">{errors.person_type[0]}</p>}
          </div>
          <FormField
            label="Email de acceso a la plataforma"
            type="email"
            required
            {...field('access_email')}
            placeholder="acceso@empresa.com"
          />
          <FormField
            label="Email de facturación electrónica"
            type="email"
            required
            {...field('billing_email')}
            placeholder="facturas@empresa.com"
          />
          <div className="sm:col-span-2">
            <FormField
              label="Dirección"
              required
              {...field('address')}
              placeholder="Calle Ejemplo, 1, 1º"
            />
          </div>
          <FormField label="Provincia" required {...field('province')} placeholder="Madrid" />
          <FormField
            label="Código postal"
            required
            {...field('postal_code')}
            placeholder="28001"
            hint="5 dígitos"
          />
        </div>
      </section>

      {/* DocuSign signer */}
      <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-gray-800">Datos del firmante (DocuSign)</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Email del firmante"
            type="email"
            required
            {...field('signer_email')}
            placeholder="firmante@empresa.com"
          />
          <FormField
            label="Teléfono del firmante"
            type="tel"
            required
            {...field('signer_phone')}
            placeholder="+34600000000"
            hint="Formato internacional (ej: +34600000000)"
          />
        </div>
      </section>

      {/* Legal representative */}
      <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-gray-800">Representante legal</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <FormField
              label="Nombre completo del representante legal"
              required
              {...field('legal_rep_name')}
              placeholder="Juan García López"
            />
          </div>
          <FormField
            label="DNI/NIE del representante legal"
            required
            {...field('legal_rep_dni')}
            placeholder="12345678A"
            hint="DNI: 8 números + letra. NIE: X/Y/Z + 7 números + letra"
          />
          <div className="sm:col-span-2">
            <FormField
              label="Dirección del representante legal (si es diferente)"
              {...field('legal_rep_address')}
              placeholder="Dejar vacío si es la misma que la empresa"
            />
          </div>
        </div>
      </section>

      {serverError && (
        <div className="rounded-md bg-red-50 border border-red-200 p-4 text-sm text-red-700">
          {serverError}
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-blue-600 px-6 py-2.5 text-sm font-medium text-white shadow hover:bg-blue-700 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          {submitting ? 'Enviando...' : 'Enviar solicitud'}
        </button>
      </div>
    </form>
  )
}
