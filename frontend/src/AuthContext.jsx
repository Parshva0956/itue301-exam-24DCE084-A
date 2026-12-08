import React,{createContext,useContext,useState} from 'react'
const Context = createContext(null)
export const useAuth = ()=>useContext(Context)
export function AuthProvider({children}) {
  const [session,setSession] = useState(()=>JSON.parse(sessionStorage.getItem('swiftparcel') || 'null'))
  function login(data) { sessionStorage.setItem('swiftparcel',JSON.stringify(data)); setSession(data) }
  function logout() { sessionStorage.removeItem('swiftparcel'); setSession(null) }
  return <Context.Provider value={{customer:session?.customer,token:session?.token,role:session?.customer.role,login,logout}}>{children}</Context.Provider>
}
