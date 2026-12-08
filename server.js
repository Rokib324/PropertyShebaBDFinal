const { createServer } = require('http')
const { parse } = require('url')
const next = require('next')
const fs = require('fs')
const path = require('path')
const { loadEnvConfig } = require('@next/env')

// Force production mode and anchor working directory to project root
// (cPanel Phusion Passenger may launch from a different cwd)
process.env.NODE_ENV = 'production'
process.chdir(__dirname)

// Load .env / .env.production early so env vars are available before Next prepares
loadEnvConfig(__dirname, false)

// Sanitize common cPanel Environment Variable copy-paste mistakes
// (e.g., surrounding quotes, trailing whitespace, or accidental "KEY=value" in Value field)
const ENV_KEYS = [
  'MONGODB_URI',
  'NEXTAUTH_SECRET',
  'NEXTAUTH_URL',
  'SUPER_ADMIN_EMAIL',
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
]
for (const key of ENV_KEYS) {
  const raw = process.env[key]
  if (typeof raw !== 'string') continue
  let clean = raw.trim()
  if (clean.startsWith(`${key}=`)) {
    clean = clean.slice(key.length + 1).trim()
  }
  if (
    (clean.startsWith('"') && clean.endsWith('"')) ||
    (clean.startsWith("'") && clean.endsWith("'"))
  ) {
    clean = clean.slice(1, -1).trim()
  }
  process.env[key] = clean
}

// Ensure uploads folder exists in production
const uploadsDir = path.join(__dirname, 'uploads')
if (!fs.existsSync(uploadsDir)) {
  try {
    fs.mkdirSync(uploadsDir, { recursive: true })
  } catch (err) {
    console.error('Could not create uploads directory:', err)
  }
}

const dev = false
const hostname = process.env.HOSTNAME || '0.0.0.0'
// Use PORT from environment variable (cPanel Passenger provides this) or default to 3000
const rawPort = process.env.PORT || 3000
const port = !isNaN(Number(rawPort)) ? parseInt(rawPort, 10) : rawPort

// Pass dir: __dirname so Next always resolves .next/ from the app directory
const app = next({
  dev,
  dir: __dirname,
  hostname: typeof port === 'number' ? hostname : undefined,
  port: typeof port === 'number' ? port : undefined,
})
const handle = app.getRequestHandler()

app
  .prepare()
  .then(() => {
    const server = createServer(async (req, res) => {
      try {
        const parsedUrl = parse(req.url, true)
        await handle(req, res, parsedUrl)
      } catch (err) {
        console.error('Error occurred handling', req.url, err)
        res.statusCode = 500
        res.end('internal server error')
      }
    })

    server.once('error', (err) => {
      console.error('Server error:', err)
      process.exit(1)
    })

    server.listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port} (PID: ${process.pid})`)
    })

    // Graceful shutdown for cPanel Passenger reloads
    const shutdown = () => {
      console.log('> Shutting down server gracefully...')
      server.close(() => {
        process.exit(0)
      })
    }

    process.on('SIGTERM', shutdown)
    process.on('SIGINT', shutdown)
  })
  .catch((err) => {
    console.error('Error during app preparation:', err)
    process.exit(1)
  })
