module.exports = (...roles) => (req,res,next) => {
  if (roles.includes(req.user.role)) return next()
  res.status(403).json({success:false,message:'Role does not have access.'})
}
