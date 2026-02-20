import { useState } from 'react'
import './App.css'
import Navbar from './components/Navbar'
import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { GuestRestrictionProvider } from './context/GuestRestrictionContext'
import { ThemeProvider } from './context/ThemeContext'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './components/Login'
import SignUp from './components/SignUp'
import Profile from './components/Profile'
import SubscriptionPage from './components/SubscriptionPage'
import ImageTools from './Pages/Image Tools'
import CompressImage from './Pages/Compress Image'
import ConvertToJpg from './Pages/Convert to JPG'
import ResizeImage from './Pages/Resize Image'
import CropImage from './Pages/Crop Image'
import CompressProcess from './Pages/Compress Process'
import ResizeProcess from './Pages/Resize Process'
import CropProcess from './Pages/Crop Process'
import ConvertToJpgProcess from './Pages/Convert to JPG Process'
import ConvertToPng from './Pages2/Convert to PNG'
import ConvertToPngProcess from './Process/Convert to PNG Process'
import ConvertToWebp from './Pages2/Convert to WEBP'
import ConvertToWebpProcess from './Process/Convert to WEBP Process'
import RemoveBackground from './Pages2/Remove Background'
import RemoveBackgroundProcess from './Process/Remove Background Process'
import BlurFace from './Pages2/Blur Face'
import WatermarkImage from './Pages2/Watermark Image'
import WatermarkImageProcess from './Process/Watermark Image Process'
import BlurFaceProcess from './Process/Blur Face Process'
import RemoveWatermark from './Pages2/Remove Watermark'
import RemoveWatermarkProcess from './Process/Remove Watermark Process'


function App() {
  const [count, setCount] = useState(0)



  return (
    <ThemeProvider>
      <AuthProvider>
        <GuestRestrictionProvider>
          <Navbar />
          <Routes>
            {/* Authentication & Profile */}
            <Route path='/login' element={<Login />} />
            <Route path='/signup' element={<SignUp />} />
            <Route path='/profile' element={<Profile />} />
            <Route path='/subscription' element={
              <ProtectedRoute>
                <SubscriptionPage />
              </ProtectedRoute>
            } />

            {/* All Features - Fully Unlocked */}
            <Route path='/' element={<ImageTools />} />

            <Route path='//compress-image' element={<CompressImage />} />
            <Route path='/Compress-process' element={
              <ProtectedRoute>
                <CompressProcess />
              </ProtectedRoute>
            } />
            <Route path='/resize-image' element={<ResizeImage />} />
            <Route path='/resize-process' element={
              <ProtectedRoute>
                <ResizeProcess />
              </ProtectedRoute>
            } />
            <Route path='/crop-image' element={<CropImage />} />
            <Route path='/crop-Process' element={
              <ProtectedRoute>
                <CropProcess />
              </ProtectedRoute>
            } />

            <Route path='/convert-to-jpg' element={<ConvertToJpg />} />
            <Route path='/Convert-To-Jpg-Process' element={
              <ProtectedRoute>
                <ConvertToJpgProcess />
              </ProtectedRoute>
            } />
            <Route path='/convert-to-png' element={<ConvertToPng />} />
            <Route path='/Convert-To-png-Process' element={
              <ProtectedRoute>
                <ConvertToPngProcess />
              </ProtectedRoute>
            } />
            <Route path='/convert-to-webp' element={<ConvertToWebp />} />
            <Route path='/Convert-To-webp-process' element={
              <ProtectedRoute>
                <ConvertToWebpProcess />
              </ProtectedRoute>
            } />

            <Route path='/Remove-background' element={<RemoveBackground />} />
            <Route path='/Remove-background-process' element={
              <ProtectedRoute>
                <RemoveBackgroundProcess />
              </ProtectedRoute>
            } />
            <Route path='/Blur-face' element={<BlurFace />} />
            <Route path='/Blur-face-process' element={
              <ProtectedRoute>
                <BlurFaceProcess />
              </ProtectedRoute>
            } />
            <Route path='/Watermark-image' element={<WatermarkImage />} />
            <Route path='/Watermark-image-process' element={
              <ProtectedRoute>
                <WatermarkImageProcess />
              </ProtectedRoute>
            } />
            <Route path='/remove-watermark' element={<RemoveWatermark />} />
            <Route path='/remove-watermark-process' element={
              <ProtectedRoute>
                <RemoveWatermarkProcess />
              </ProtectedRoute>
            } />
          </Routes>
        </GuestRestrictionProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
