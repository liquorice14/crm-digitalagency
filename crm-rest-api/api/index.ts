import app from '../src/server'

export default function handler(req: Parameters<typeof app>[0], res: Parameters<typeof app>[1]) {
  // Vercel can remove the /api prefix before passing the request to the function.
  // The Express routes intentionally keep /api for local development and Postman.
  if (req.url && !req.url.startsWith('/api')) {
    req.url = `/api${req.url.startsWith('/') ? '' : '/'}${req.url}`
  }

  return app(req, res)
}
