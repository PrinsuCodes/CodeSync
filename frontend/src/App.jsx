import React from 'react'
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import {Routes,Route} from 'react-router-dom'
import Signup from './pages/Signup';
import Login from './pages/Login';
import PublicDashboard from './pages/PublicDashboard';
import AddProfile from "./pages/AddProfile";
import ProtectedRoute from "./components/ProtectedRoute";

const App = () => {
  return (
    <Routes>
      <Route path='/' element = {<DashboardLayout><Dashboard /></DashboardLayout>} />
      <Route path='/signup' element = {<Signup />} />
      <Route path='/login' element = {<Login />} />
      <Route path='/dashboard/:userId' element = {<PublicDashboard />} />
      <Route path='/add-profile' element = {<ProtectedRoute><AddProfile/></ProtectedRoute>} />
    </Routes>
  );
}

export default App;
