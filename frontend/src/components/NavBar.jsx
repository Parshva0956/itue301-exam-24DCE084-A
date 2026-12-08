import React from 'react'
import {Link} from 'react-router-dom'
import {useAuth} from '../AuthContext'
export default function NavBar(){
  const {role,token,logout}=useAuth()
  return <nav><strong>SwiftParcel</strong>{token && <>{role==='customer' && <><Link to="/book">Book a parcel</Link><Link to="/my-parcels">My parcels</Link></>}{role==='agent' && <Link to="/agent">Agent panel</Link>}<button onClick={logout}>Sign out</button></>}</nav>
}
