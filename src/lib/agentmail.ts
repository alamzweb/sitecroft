import nodemailer from 'nodemailer'

export function createAgentMailTransporter() {
  const inbox = process.env.AGENTMAIL_INBOX
  const apiKey = process.env.AGENTMAIL_API_KEY

  if (!inbox || !apiKey) {
    throw new Error('AgentMail environment variables are missing.')
  }

  return nodemailer.createTransport({
    host: 'smtp.agentmail.to',
    port: 465,
    secure: true,
    auth: {
      user: inbox,
      pass: apiKey,
    },
  })
}

export function getAgentMailFrom() {
  const inbox = process.env.AGENTMAIL_INBOX

  if (!inbox) {
    throw new Error('AGENTMAIL_INBOX is missing.')
  }

  return `"Sitecroft" <${inbox}>`
}
