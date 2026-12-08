const {isObjectIdOrHexString} = require('mongoose')
module.exports = (req,res,next) => {
  const {destinationCity,originHubId,weightKg,serviceType='standard'} = req.body || {}
  if (typeof destinationCity !== 'string' || !destinationCity.trim() || !isObjectIdOrHexString(originHubId) ||
      !Number.isFinite(weightKg) || weightKg < 0.1 || weightKg > 30 || !['standard','express'].includes(serviceType))
    return res.status(400).json({success:false,message:'Check origin hub, destination, weight (0.1–30 kg) and service type.'})
  next()
}
