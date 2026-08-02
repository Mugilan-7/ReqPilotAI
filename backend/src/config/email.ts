import nodemailer from 'nodemailer'
import { env } from './env'

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  // Port 465 -> implicit TLS. Ports 587/25 -> STARTTLS (secure: false).
  secure: env.SMTP_PORT === 465,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
})

export async function sendPasswordResetEmail(email: string, token: string) {
  const resetUrl = `${env.APP_URL}/reset-password?token=${token}&email=${encodeURIComponent(email)}`

  try {
    await transporter.sendMail({
      from: env.SMTP_FROM,
      to: email,
      subject: 'Reset your ReqPilot AI password',
      html: `
        <!DOCTYPE html>
        <html>
        <head><meta charset="utf-8">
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
              <p>We received a request to reset the password for your ReqPilot AI account.</p>
              <div style="text-align: center;">
                <a href="${resetUrl}" class="button">Reset Password</a>
              </div>
              <div class="warning" style="margin-top: 24px;">
                This link expires in 1 hour. If you didn't request this, you can safely ignore this email.
              </div>
            </div>
            <div class="footer">
              <p>&copy; ${new Date().getFullYear()} ReqPilot AI. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    })
  } catch (error) {
    console.error('[EMAIL] Failed to send password reset email:', error)
  }
}

export async function sendWelcomeEmail(email: string, name?: string | null) {
  try {
    await transporter.sendMail({
      from: env.SMTP_FROM,
      to: email,
      subject: 'Welcome to ReqPilot AI',
      html: `
        <!DOCTYPE html>
        <html>
        <head><meta charset="utf-8">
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
                <a href="${env.APP_URL}/dashboard" class="button">Go to Dashboard</a>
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
      `,
    })
  } catch (error) {
    console.error('[EMAIL] Failed to send welcome email:', error)
  }
}
