import './App.css'
import './General.css'
import { BrowserRouter, Routes, Route } from "react-router";
import { Layout } from './Components/Layout'
import { Favorites } from './Pages/Favorites';
import { Home } from './Pages/HomePage'
import { OutfitDetail } from './Pages/OutfitDetail'
import { ProductListing } from './Pages/ProductListing'
import { SmartSuggest } from './Pages/SmartSuggest'
import { OutfitShop } from './Pages/OutfitShop'
import { Login } from './Pages/Login'
import { Signup } from './Pages/Signup'
import { VerifyCode } from './Pages/VerifyCode'
import { Profile } from './Pages/Profile'
import { BuildStyle } from './Pages/BuildStyle';
import {SuggestedStyles} from './Pages/SuggestedStyles'
import { AdminPanel } from './Pages/AdminPanel'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/trends" element={<ProductListing />} />
          <Route path="/outfit" element={<OutfitDetail />} />
          <Route path="/outfit/:id" element={<OutfitDetail />} />
          <Route path="/smart" element={<SmartSuggest />} />
          <Route path="/shop" element={<OutfitShop />} />
          <Route path="/shop/:id" element={<OutfitShop />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/verify" element={<VerifyCode />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/build" element={<BuildStyle />} />
          <Route path="/smart/suggestions" element={<SuggestedStyles />} />
          <Route path="/admin" element={<AdminPanel />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App