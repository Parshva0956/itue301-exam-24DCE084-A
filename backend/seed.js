require('dotenv').config()
const mongoose = require('mongoose')
const {Hub} = require('./models')
async function seed() {
  await mongoose.connect(process.env.MONGO_URI)
  for (const [city,pincode,isOperational] of [['Anand','388001',true],['Surat','395003',true],['Rajkot','360001',false]]) {
    const name = city+' Central'
    await Hub.updateOne({name}, {$setOnInsert:{name,city,pincode,isOperational}}, {upsert:true})
  }
}
seed().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>mongoose.disconnect())
