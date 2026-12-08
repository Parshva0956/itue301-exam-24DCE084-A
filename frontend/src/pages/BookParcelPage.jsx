import React,{useEffect,useState} from 'react'
import {api} from '../api'
import {useAuth} from '../AuthContext'
export default function BookParcelPage(){
  const {token,logout}=useAuth()
  const [hubs,setHubs]=useState([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false)
  const [originHubId,setHub]=useState(''),[destinationCity,setCity]=useState(''),[weight,setWeight]=useState(''),[serviceType,setService]=useState('standard'),[message,setMessage]=useState('')
  useEffect(()=>{api('/hubs').then(setHubs).catch(e=>setMessage(e.message)).finally(()=>setLoading(false))},[])
  const estimate=weight?Math.round((50+20*Number(weight))*(serviceType==='express'?1.5:1)):null
  async function submit(e){
    e.preventDefault();setBusy(true);setMessage('')
    try {
      const parcel=await api('/parcels',{method:'POST',token,body:{originHubId,destinationCity,weightKg:Number(weight),serviceType}})
      setMessage('Booked · '+parcel.trackingId)
    }catch(e){if(e.status===401)logout();else setMessage(e.message)}finally{setBusy(false)}
  }
  return <><h1>Book a parcel</h1><form onSubmit={submit}><label>Origin hub<select required value={originHubId} onChange={e=>setHub(e.target.value)}><option value="">{loading?'Loading hubs…':'Select a hub'}</option>{hubs.filter(h=>h.isOperational).map(h=><option key={h._id} value={h._id}>{h.name}</option>)}</select></label><label>Destination city<input required value={destinationCity} onChange={e=>setCity(e.target.value)}/></label><label>Weight (kg)<input type="number" min=".1" max="30" step="any" required value={weight} onChange={e=>setWeight(e.target.value)}/></label><label>Service type<select value={serviceType} onChange={e=>setService(e.target.value)}><option>standard</option><option>express</option></select></label><strong>Estimated charge: {estimate===null?'—':'₹'+estimate}</strong><button disabled={busy || loading}>{busy?'Booking…':'Book parcel'}</button><output>{message}</output></form></>
}
