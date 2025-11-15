import { use, useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import ChatPage from './pages/ChatPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/useAuthStore.js';


function App() {

  const checkAuth = useAuthStore((state) => state.checkAuth); //stable reference unlike destructuring useAuthStore((state) => ({checkAuth: state.checkAuth})) or useAuthStore()
  
  const authUser = useAuthStore((state) => state.authUser); 
  
  //stay authenticated after page refresh('/') otherwise backto login
  useEffect(() => {
    console.log(authUser, 'AuthUser')
    if (!authUser)
    checkAuth();
  }, [checkAuth]);

  return (

    <div className="h-screen bg-slate-900 relative flex items-center justify-center p-4 overflow-hidden">
      {/* DECORATORS - GRID BG & GLOW SHAPES */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px]" />
      <div className="absolute top-0 -left-4 size-96 bg-pink-500 opacity-20 blur-[100px]" />
      <div className="absolute bottom-0 -right-4 size-96 bg-cyan-500 opacity-20 blur-[100px]" />

      <Routes>
        <Route path="/*" element={authUser ? <ChatPage /> : <Navigate to="/login" />} />
        <Route path="/login" element={authUser ? <Navigate to="/" /> : <LoginPage />} /> 
        <Route path="/signup" element={authUser ? <Navigate to="/" /> : <SignupPage />} />
      </Routes >

       <Toaster />
    </div>

  )
}

export default App
