import React from 'react'
const colors={booked:'#22599a','in-transit':'#995000','out-for-delivery':'#783a91',delivered:'#146446',cancelled:'#59616a'}
export default function ParcelCard({trackingId,destinationCity,weightKg,serviceType,status,charge,onCancel}){
  return <article><span className="pill" style={{background:colors[status]}}>{status}</span><h2>{destinationCity}</h2><code>{trackingId}</code><p>{weightKg} kg · {serviceType}{serviceType==='express' && <b> EXPRESS</b>}</p><strong>₹{charge}</strong>{status==='booked' && <button onClick={()=>onCancel(trackingId)}>Cancel</button>}</article>
}
