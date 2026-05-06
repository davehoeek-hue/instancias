import { z } from 'zod'

export const onboardingSchema = z.object({
  company_name: z.string().min(2, 'Nombre de empresa requerido').max(200),
  cif_vat: z
    .string()
    .regex(/^ES[A-Z0-9]{8,9}$/, 'Formato inválido. Ejemplo: ESA12345678'),
  person_type: z.enum(['J', 'F'], { message: 'Seleccione tipo de persona' }),
  access_email: z.string().email('Email de acceso inválido'),
  billing_email: z.string().email('Email de facturación inválido'),
  address: z.string().min(5, 'Dirección requerida').max(300),
  province: z.string().min(2, 'Provincia requerida').max(100),
  postal_code: z
    .string()
    .regex(/^\d{5}$/, 'Código postal debe tener 5 dígitos'),
  signer_email: z.string().email('Email del firmante inválido'),
  signer_phone: z
    .string()
    .regex(/^\+\d{7,15}$/, 'Formato inválido. Ejemplo: +34600000000'),
  legal_rep_name: z.string().min(3, 'Nombre del representante requerido').max(200),
  legal_rep_dni: z
    .string()
    .regex(/^[0-9]{8}[A-Z]$|^[XYZ][0-9]{7}[A-Z]$/, 'Formato DNI/NIE inválido'),
  legal_rep_address: z.string().max(300).optional(),
})

export type OnboardingInput = z.infer<typeof onboardingSchema>
