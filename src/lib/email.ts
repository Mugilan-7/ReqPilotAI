import nodemailer from 'nodemailer'
import { getAppBaseUrl } from '@/lib/app-url'

let _transporter: nodemailer.Transporter | null = null

export interface SmtpConfig {
  host: string
  port: number
  user: string
  pass: string
  from: string
  appUrl: string
  configured: boolean
}

export function getSmtpConfig(): SmtpConfig {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com'
  const port = Number(process.env.SMTP_PORT || 587)
  const user = process.env.SMTP_USER || ''
  const pass = process.env.SMTP_PASS || ''
  const from = process.env.SMTP_FROM || user || 'noreply@reqpilot.ai'
  const appUrl = getAppBaseUrl()

  return {
    host,
    port,
    user,
    pass,
    from,
    appUrl,
    configured: Boolean(host && user && pass),
  }
}

export function createTransporter(): nodemailer.Transporter {
  const { host, port, user, pass } = getSmtpConfig()

  // Port 465 -> implicit TLS (secure: true). Any other port (587/25) -> STARTTLS (secure: false).
  // Let Nodemailer negotiate TLS normally; never disable certificate validation.
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: user && pass ? { user, pass } : undefined,
  })
}

function getTransporter(): nodemailer.Transporter {
  if (!_transporter) {
    _transporter = createTransporter()
  }
  return _transporter
}

/**
 * Safe SMTP error logging: logs code / responseCode / response (server reply),
 * never the auth credentials or the raw AUTH command.
 */
function logSmtpError(context: string, error: unknown) {
  if (error instanceof Error) {
    const e = error as Error & {
      code?: string
      responseCode?: number
      response?: string
      command?: string
    }
    const safe: Record<string, unknown> = {
      code: e.code,
      responseCode: e.responseCode,
      response: typeof e.response === 'string' ? sanitizeSmtpResponse(e.response) : undefined,
      message: sanitizeSmtpMessage(e.message),
    }
    if (e.command && /^AUTH\b/i.test(e.command)) {
      safe.command = 'AUTH <redacted>'
    } else {
      safe.command = e.command
    }
    console.error(`[EMAIL] ${context}:`, JSON.stringify(safe))
  } else {
    console.error(`[EMAIL] ${context}:`, String(error))
  }
}

function sanitizeSmtpMessage(message: string): string {
  // Redact anything that looks like a credential (e.g. tokens embedded in messages).
  return message
    .replace(/(auth\s+(plain|login)\s+[^\s]+)/gi, 'auth <redacted>')
    .replace(/pass[^\s]*\s*[:=]\s*\S+/gi, 'pass=<redacted>')
}

function sanitizeSmtpResponse(response: string): string {
  // SMTP server replies (e.g. "535 5.7.8 Authentication failed") are safe.
  // Strip any base64-looking tokens to be extra safe.
  return response.replace(/([A-Za-z0-9+/]{40,}={0,2})/g, '<redacted>').slice(0, 500)
}

export async function verifySmtp(): Promise<{
  ok: boolean
  message: string
  code?: string
  responseCode?: number
}> {
  const config = getSmtpConfig()
  if (!config.configured) {
    return { ok: false, message: 'SMTP is not configured (missing SMTP_USER or SMTP_PASS).' }
  }
  try {
    await getTransporter().verify()
    return { ok: true, message: 'transporter.verify() succeeded — server accepts the connection.' }
  } catch (error) {
    const e = error as Error & { code?: string; responseCode?: number; response?: string }
    logSmtpError('transporter.verify() failed', error)
    return {
      ok: false,
      message: sanitizeSmtpMessage(e.message || String(error)),
      code: e.code,
      responseCode: e.responseCode,
    }
  }
}

export async function sendPasswordResetEmail(email: string, token: string) {
  const { appUrl, from, configured } = getSmtpConfig()
  if (!configured) {
    console.warn('[EMAIL] SMTP not configured — skipping password reset email.')
    return
  }
  const resetUrl = `${appUrl}/reset-password?token=${token}&email=${encodeURIComponent(email)}`

  try {
    await getTransporter().sendMail({
      from,
      to: email,
      subject: 'Reset your ReqPilot AI password',
      html: resetEmailHtml(resetUrl),
    })
  } catch (error) {
    logSmtpError('Failed to send password reset email', error)
  }
}

export async function sendWelcomeEmail(email: string, name?: string | null) {
  const { appUrl, from, configured } = getSmtpConfig()
  if (!configured) {
    console.warn('[EMAIL] SMTP not configured — skipping welcome email.')
    return
  }
  try {
    await getTransporter().sendMail({
      from,
      to: email,
      subject: 'Welcome to ReqPilot AI',
      html: welcomeEmailHtml(appUrl, name),
    })
  } catch (error) {
    logSmtpError('Failed to send welcome email', error)
  }
}

export async function sendProjectInvitationEmail(
  email: string,
  projectName: string,
  inviteUrl: string,
  role?: string,
): Promise<boolean> {
  const { from, configured } = getSmtpConfig()
  if (!configured) {
    console.warn('[EMAIL] SMTP not configured — skipping project invitation email.')
    return false
  }
  try {
    await getTransporter().sendMail({
      from,
      to: email,
      subject: `You're invited to join "${projectName}" on ReqPilot AI`,
      html: invitationEmailHtml(projectName, inviteUrl, role),
    })
    return true
  } catch (error) {
    logSmtpError('Failed to send project invitation email', error)
    return false
  }
}

function invitationEmailHtml(projectName: string, inviteUrl: string, role?: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background: #0a0a0f; }
        .container { max-width: 480px; margin: 0 auto; padding: 40px 24px; }
        .card { background: #1a1a2e; border-radius: 16px; padding: 40px 32px; border: 1px solid rgba(255,255,255,0.06); }
        .logo { font-size: 24px; font-weight: 700; color: #fff; margin-bottom: 8px; }
        .logo span { color: #a855f7; }
        h1 { font-size: 20px; font-weight: 600; color: #fff; margin: 24px 0 8px; }
        p { font-size: 14px; line-height: 1.6; color: rgba(255,255,255,0.6); margin: 0 0 24px; }
        .badge { display: inline-block; padding: 4px 12px; border-radius: 999px; background: rgba(168,85,247,0.15); color: #d8b4fe; font-size: 12px; font-weight: 600; margin-bottom: 20px; }
        .button { display: inline-block; padding: 14px 32px; border-radius: 12px; background: linear-gradient(135deg, #a855f7, #3b82f6); color: #fff; text-decoration: none; font-weight: 600; font-size: 14px; }
        .footer { margin-top: 32px; font-size: 12px; color: rgba(255,255,255,0.3); text-align: center; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="card">
          <div class="logo">ReqPilot<span>AI</span></div>
          <h1>You're invited!</h1>
          <p>You have been invited to collaborate on the project <strong style="color:#fff;">${projectName}</strong>${role ? ` as a <strong style="color:#fff;">${role.replace(/_/g, ' ')}</strong>` : ''}.</p>
          ${role ? `<div class="badge">${role.replace(/_/g, ' ')}</div>` : ''}
          <div style="text-align:center;">
            <a href="${inviteUrl}" class="button">Accept Invitation</a>
          </div>
          <p style="margin-top: 24px;">Or copy this URL into your browser:</p>
          <p style="font-size: 12px; word-break: break-all; color: rgba(255,255,255,0.4);">${inviteUrl}</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} ReqPilot AI. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `
}

function resetEmailHtml(resetUrl: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background: #0a0a0f; }
        .container { max-width: 480px; margin: 0 auto; padding: 40px 24px; }
        .card { background: #1a1a2e; border-radius: 16px; padding: 40px 32px; border: 1px solid rgba(255,255,255,0.06); }
        .logo { font-size: 24px; font-weight: 700; color: #fff; margin-bottom: 8px; }
        .logo span { color: #a855f7; }
        h1 { font-size: 20px; font-weight: 600; color: #fff; margin: 24px 0 8px; }
        p { font-size: 14px; line-height: 1.6; color: rgba(255,255,255,0.6); margin: 0 0 24px; }
        .button { display: inline-block; padding: 14px 32px; border-radius: 12px; background: linear-gradient(135deg, #a855f7, #3b82f6); color: #fff; text-decoration: none; font-weight: 600; font-size: 14px; }
        .footer { margin-top: 32px; font-size: 12px; color: rgba(255,255,255,0.3); text-align: center; }
        .warning { background: rgba(251,191,36,0.1); border: 1px solid rgba(251,191,36,0.2); border-radius: 12px; padding: 12px 16px; font-size: 13px; color: #fbbf24; margin-bottom: 24px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="card">
          <div class="logo">ReqPilot<span>AI</span></div>
          <h1>Reset your password</h1>
          <p>We received a request to reset the password for your ReqPilot AI account. Click the button below to set a new password.</p>
          <div style="text-align: center;">
            <a href="${resetUrl}" class="button">Reset Password</a>
          </div>
          <div class="warning" style="margin-top: 24px;">
            This link expires in 1 hour. If you didn't request this, you can safely ignore this email.
          </div>
          <p style="margin-top: 24px;">Or copy this URL into your browser:</p>
          <p style="font-size: 12px; word-break: break-all; color: rgba(255,255,255,0.4);">${resetUrl}</p>
        </div>
      </div>
    </body>
    </html>
  `
}

function welcomeEmailHtml(appUrl: string, name?: string | null): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background: #0a0a0f; }
        .container { max-width: 480px; margin: 0 auto; padding: 40px 24px; }
        .card { background: #1a1a2e; border-radius: 16px; padding: 40px 32px; border: 1px solid rgba(255,255,255,0.06); }
        .logo { font-size: 24px; font-weight: 700; color: #fff; margin-bottom: 8px; }
        .logo span { color: #a855f7; }
        h1 { font-size: 20px; font-weight: 600; color: #fff; margin: 24px 0 8px; }
        p { font-size: 14px; line-height: 1.6; color: rgba(255,255,255,0.6); margin: 0 0 24px; }
        .button { display: inline-block; padding: 14px 32px; border-radius: 12px; background: linear-gradient(135deg, #a855f7, #3b82f6); color: #fff; text-decoration: none; font-weight: 600; font-size: 14px; }
        .footer { margin-top: 32px; font-size: 12px; color: rgba(255,255,255,0.3); text-align: center; }
        .features { display: grid; gap: 12px; margin: 24px 0; }
        .feature { background: rgba(255,255,255,0.03); border-radius: 10px; padding: 12px 16px; font-size: 13px; color: rgba(255,255,255,0.7); }
        .feature strong { color: #fff; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="card">
          <div class="logo">ReqPilot<span>AI</span></div>
          <h1>Welcome${name ? ', ' + name : ''}!</h1>
          <p>Your ReqPilot AI account is ready. Generate software requirements, SRS documents, user stories, ER diagrams, and more in seconds.</p>
          <div style="text-align: center;">
            <a href="${appUrl}/dashboard" class="button">Go to Dashboard</a>
          </div>
          <div class="features">
            <div class="feature"><strong>AI-Powered Generation</strong> &mdash; Create requirements from natural language prompts</div>
            <div class="feature"><strong>Visual Diagrams</strong> &mdash; Generate ER diagrams, UML diagrams, and charts instantly</div>
            <div class="feature"><strong>Team Collaboration</strong> &mdash; Share documents and work together in real-time</div>
          </div>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} ReqPilot AI. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `
}
