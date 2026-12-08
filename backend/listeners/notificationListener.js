const events = require('../events/parcelEvents')
const {setTimeout: delay} = require('node:timers/promises')
events.on('parcel-booked', async ({trackingId,destinationCity,email}) => {
  try {
    console.log('[NOTIFY] start', new Date().toISOString(), trackingId)
    await delay(2000)
    console.log('[NOTIFY] done', new Date().toISOString(), trackingId, destinationCity)
  } catch (error) { console.error('[NOTIFY] failed', trackingId, error.message) }
})
