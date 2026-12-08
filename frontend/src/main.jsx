import React,{Suspense} from 'react'
import {createRoot} from 'react-dom/client'
import {BrowserRouter,Routes,Route} from 'react-router-dom'
import {AuthProvider} from './AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import NavBar from './components/NavBar'
import LoginPage from './pages/LoginPage'
import BookParcelPage from './pages/BookParcelPage'
import MyParcelsPage from './pages/MyParcelsPage'
const AgentPanel = React.lazy(() => import('./pages/AgentPanel'))
import './style.css'
createRoot(document.getElementById('root')).render(<BrowserRouter><AuthProvider><NavBar/><main><Routes>
  <Route path="/" element={<LoginPage/>}/>
  <Route path="/book" element={<ProtectedRoute><BookParcelPage/></ProtectedRoute>}/>
  <Route path="/my-parcels" element={<ProtectedRoute><MyParcelsPage/></ProtectedRoute>}/>
  <Route path="/agent" element={<ProtectedRoute role="agent"><Suspense fallback={<p>Loading agent tools…</p>}><AgentPanel/></Suspense></ProtectedRoute>}/>
</Routes></main></AuthProvider></BrowserRouter>)
