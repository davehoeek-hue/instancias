import nodemailer from 'nodemailer'

declare global {
  // eslint-disable-next-line no-var
  var __transporter: nodemailer.Transporter | undefined
}

function createTransporter(): nodemailer.Transporter {
  return nodemailer.createTransport({
    host: process.env.EMAIL_SMTP_HOST,
    port: Number(process.env.EMAIL_SMTP_PORT ?? 587),
    secure: Number(process.env.EMAIL_SMTP_PORT) === 465,
    auth: {
      user: process.env.EMAIL_SMTP_USER,
      pass: process.env.EMAIL_SMTP_PASS,
    },
  })
}

const transporter: nodemailer.Transporter =
  global.__transporter ?? (global.__transporter = createTransporter())

export async function sendEmail(opts: {
  to: string
  subject: string
  text: string
  html?: string
}): Promise<void> {
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    ...opts,
  })
}
