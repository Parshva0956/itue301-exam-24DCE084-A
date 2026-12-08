const jwt = require('jsonwebtoken')
module.exports = (req,res,next) => {
  try {
    const match = /^Bearer (\S+)$/i.exec(req.get('authorization') || '')
    if (!match) throw new Error()
    const {id, role} = jwt.verify(match[1], process.env.JWT_SECRET, { algorithms: ['HS256'] })
    req.user = {id, role}
    next()
  } catch { res.status(401).json({success:false, message:'Please sign in again.'}) }
}
