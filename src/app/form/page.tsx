import OnboardingForm from '@/components/form/OnboardingForm'

export const metadata = { title: 'Solicitud de alta - Cegid YET' }

export default function FormPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Solicitud de alta en Cegid YET</h1>
        <p className="mt-2 text-sm text-gray-600">
          Complete el formulario para iniciar el proceso de alta. Nuestro equipo revisará su solicitud.
        </p>
      </div>
      <OnboardingForm />
    </main>
  )
}
