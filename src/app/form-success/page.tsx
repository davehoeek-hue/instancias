export const metadata = { title: 'Solicitud enviada - Cegid YET' }

export default function FormSuccessPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Solicitud enviada</h1>
        <p className="mt-3 text-gray-600">
          Su solicitud de alta ha sido recibida correctamente. Nuestro equipo la revisará y le notificará
          por email en los próximos días hábiles.
        </p>
        <p className="mt-6 text-sm text-gray-500">
          Si tiene alguna pregunta, póngase en contacto con soporte.
        </p>
      </div>
    </main>
  )
}
