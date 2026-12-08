require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const Cache = require('node-cache')
const {randomUUID} = require('node:crypto')
const {Customer,Hub,Parcel,FLOW} = require('./models')
const guard = require('./middleware/authGuard')
const authorize = require('./middleware/authorize')
const validateParcel = require('./middleware/validateParcel')
const events = require('./events/parcelEvents')
require('./listeners/notificationListener')
const app = express()
app.use(require('./middleware/requestLogger'))
app.use(require('cors')({exposedHeaders:['X-Cache']}))
app.use(express.json())
const api = express.Router()
app.use('/api/v1',api)
const fail = (res,status,message) => res.status(status).json({success:false,message})
function profile(user) {
  return {id:user.id,name:user.name,email:user.email,role:user.role}
}
api.post('/auth/register', async (req,res) => {
  const {name,email,password,phone} = req.body || {}
  if (typeof password !== 'string' || !password || Buffer.byteLength(password)>72)
    return fail(res,400,'Password must contain 1–72 bytes.')
  const user = await Customer.create({name,email,password:await bcrypt.hash(password,12),phone})
  res.status(201).json(profile(user))
})
api.post('/auth/login', async (req,res) => {
  const {email,password} = req.body || {}
  if (typeof email !== 'string' || typeof password !== 'string') return fail(res,400,'Enter email and password.')
  const user = await Customer.findOne({email:email.trim().toLowerCase()}).select('+password')
  if (!user || !await bcrypt.compare(password,user.password)) return fail(res,401,'Invalid credentials.')
  res.json({customer:profile(user),token:jwt.sign({id:user.id,role:user.role},process.env.JWT_SECRET,{expiresIn:'1h'})})
})
const cache = new Cache({stdTTL:60})
const hubKey = 'hubs:all'
let hubRevision = 0
api.get('/hubs',async (req,res) => {
  const cached = cache.get(hubKey)
  if (cached) return res.set('X-Cache','HIT').json(cached)
  const revision = hubRevision
  const hubs = await Hub.find().sort({name:1}).lean()
  if (revision === hubRevision) cache.set(hubKey,hubs)
  res.set('X-Cache','MISS').json(hubs)
})
api.patch('/hubs/:id',guard,authorize('agent'),async (req,res) => {
  const hub = await Hub.findByIdAndUpdate(req.params.id,[{$set:{isOperational:{$not:['$isOperational']}}}],{new:true})
  if (!hub) return fail(res,404,'Hub not found.')
  hubRevision++
  cache.del(hubKey)
  res.json(hub)
})
api.post('/parcels',guard,authorize('customer'),validateParcel,async (req,res) => {
  const {originHubId,destinationCity,weightKg,serviceType='standard'} = req.body
  if (!await Hub.exists({_id:originHubId,isOperational:true})) return fail(res,400,'Choose an operational hub.')
  const customer = await Customer.findById(req.user.id).select('email')
  if (!customer) return fail(res,401,'Account unavailable.')
  const charge = Math.round((50+20*weightKg)*(serviceType==='express'?1.5:1))
  const parcel = await Parcel.create({trackingId:'SP'+randomUUID(),customerId:customer.id,originHubId,destinationCity,weightKg,serviceType,charge})
  events.emit('parcel-booked',{trackingId:parcel.trackingId,destinationCity:parcel.destinationCity,email:customer.email})
  res.status(201).json(parcel)
})
api.get('/parcels/my',guard,authorize('customer'),async (req,res) => {
  res.json(await Parcel.find({customerId:req.user.id}).sort({createdAt:-1}).populate('originHubId','name city'))
})
api.patch('/parcels/:id/cancel',guard,async (req,res) => {
  const parcel = await Parcel.findById(req.params.id)
  if (!parcel) return fail(res,404,'Parcel not found.')
  if (String(parcel.customerId)!==req.user.id) return fail(res,403,'Only the owner can cancel.')
  const updated = await Parcel.findOneAndUpdate({_id:parcel.id,customerId:req.user.id,status:'booked'},{status:'cancelled'},{new:true})
  if (!updated) return fail(res,400,'Only booked parcels can be cancelled.')
  res.json(updated)
})
api.patch('/parcels/:id/status',guard,authorize('agent'),async (req,res) => {
  const status = req.body?.status
  const index = FLOW.indexOf(status)
  if (index < 1) return fail(res,400,'Choose the next delivery status.')
  const updated = await Parcel.findOneAndUpdate({_id:req.params.id,status:FLOW[index-1]},{status},{new:true})
  if (updated) return res.json(updated)
  if (!await Parcel.exists({_id:req.params.id})) return fail(res,404,'Parcel not found.')
  return fail(res,400,'Move forward exactly one status.')
})
app.use((req,res)=>fail(res,404,'Route not found.'))
app.use((err,req,res,next)=>{
  if (err.name==='ValidationError') return res.status(400).json({success:false,message:'Validation failed.',errors:Object.values(err.errors).map(e=>e.message)})
  if (err.code===11000) return fail(res,409,'A record with this unique field already exists.')
  if (err.name==='CastError' || err.type==='entity.parse.failed') return fail(res,400,'Invalid identifier or request body.')
  console.error(err.message)
  return fail(res,500,'Internal server error.')
})
async function start() {
  if (!process.env.JWT_SECRET || !process.env.MONGO_URI) throw new Error('Set JWT_SECRET and MONGO_URI in .env')
  await mongoose.connect(process.env.MONGO_URI)
  await Promise.all([Customer.init(),Hub.init(),Parcel.init()])
  app.listen(process.env.PORT || 4000,()=>console.log('SwiftParcel API ready'))
}
start().catch(err=>{console.error(err.message);process.exit(1)})
