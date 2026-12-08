import React,{useEffect,useState} from 'react'
import {api} from '../api'
import {useAuth} from '../AuthContext'
import ParcelCard from '../components/ParcelCard'
export default function MyParcelsPage(){
  const {token,logout}=useAuth()
  const [parcels,setParcels]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[filter,setFilter]=useState('All')
  useEffect(()=>{
    const controller=new AbortController()
    api('/parcels/my',{token,signal:controller.signal}).then(setParcels).catch(e=>{
      if(e.name==='AbortError')return
      if(e.status===401)logout()
      else setError('Unable to load your parcels. Please try again.')
    }).finally(()=>{if(!controller.signal.aborted)setLoading(false)})
    return ()=>controller.abort()
  },[token])
  async function cancel(trackingId){
    setError('')
    try{
      const parcel=parcels.find(p=>p.trackingId===trackingId)
      const updated=await api('/parcels/'+parcel._id+'/cancel',{method:'PATCH',token})
      setParcels(list=>list.map(p=>p._id===updated._id?updated:p))
    }catch(e){if(e.status===401)logout();else setError(e.message)}
  }
  const visible=parcels.filter(p=>filter==='All'||p.status===filter)
  return <><h1>My parcels</h1><label>Status filter<select value={filter} onChange={e=>setFilter(e.target.value)}>{['All','booked','in-transit','out-for-delivery','delivered','cancelled'].map(s=><option key={s}>{s}</option>)}</select></label>{loading && <p>Loading your parcels…</p>}{error && <p role="alert">{error}</p>}{!loading && !error && !visible.length && <p>No parcels to show.</p>}<div className="grid">{visible.map(p=><ParcelCard key={p._id} {...p} onCancel={cancel}/>)}</div></>
}
