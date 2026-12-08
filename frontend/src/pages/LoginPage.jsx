import React,{useState} from 'react'
import {useNavigate} from 'react-router-dom'
import {api} from '../api'
import {useAuth} from '../AuthContext'
export default function LoginPage(){
  const [register,setRegister]=useState(false), [error,setError]=useState(''), [busy,setBusy]=useState(false)
  const {login}=useAuth(), navigate=useNavigate()
  async function submit(e){
    e.preventDefault()
    const body=Object.fromEntries(new FormData(e.currentTarget))
    setBusy(true); setError('')
    try {
      if(register) await api('/auth/register',{method:'POST',body})
      const data=await api('/auth/login',{method:'POST',body:{email:body.email,password:body.password}})
      login(data); navigate(data.customer.role==='agent'?'/agent':'/my-parcels')
    } catch(e){setError(e.message)} finally{setBusy(false)}
  }
  return <><h1>{register?'Create an account':'Sign in'}</h1><form onSubmit={submit}>{register && <label>Name<input name="name" required/></label>}<label>Email<input name="email" type="email" required/></label><label>Password<input name="password" type="password" required/></label><button disabled={busy}>{busy?'Please wait…':register?'Register':'Sign in'}</button><button type="button" onClick={()=>{setRegister(!register);setError('')}}>{register?'Use existing account':'Create account'}</button>{error && <p role="alert">{error}</p>}</form></>
}
