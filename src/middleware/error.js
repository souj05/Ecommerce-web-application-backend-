export const wrap = fn => (req, res, next) => fn(req, res, next).catch(next)
export const notFound = (req, res) => res.status(404).json({ error: `No route: ${req.method} ${req.originalUrl}` })
export const errorHandler = (err, req, res, next) => {
  const status = err.name === 'CastError' ? 400 : err.status || 500
  if (status === 500) console.error(err)
  res.status(status).json({ error: status === 500 ? 'Server error' : err.name === 'CastError' ? 'Invalid id' : err.message })
}
