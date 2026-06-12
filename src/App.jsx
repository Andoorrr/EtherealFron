// src/App.jsx
import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider }  from './context/AuthContext';
import RutaProtegida     from './components/RutaProtegida';
import SplashScreen         from './components/SplashScreen';
import ScrollProgressBar   from './components/ScrollProgressBar';

import Navbar            from './components/Navbar';
import BackToTop         from './components/BackToTop';
import HeroSection       from './components/HeroSection';
import Collections       from './components/Collections';
import ComoFunciona      from './components/ComoFunciona';
import Footer            from './components/Footer';
import BeyondTheStay     from './components/BeyondTheStay';
import LocalesDestacados from './components/LocalesDestacados';
import CTANegocios       from './components/CTANegocios';
import Testimonios       from './components/Testimonios';
import StatsSection      from './components/StatsSection';

import LoginPage          from './pages/Loginpage';
import Descubrir          from './pages/Descubrir';
import NegocioDetalle     from './pages/NegocioDetalle';
import DashboardNegocio   from './pages/DashboardNegocio';
import NuevaReserva       from './pages/NuevaReserva';
import ReservaManual      from './pages/ReservaManual';
import PerfilUsuario      from './pages/PerfilUsuario';
import MisReservas        from './pages/MisReservas';
import MisTickets         from './pages/MisTickets';
import MisNotificaciones  from './pages/MisNotificaciones';
import AdminPanel         from './pages/AdminPanel';
import CuentaBloqueada    from './pages/CuentaBloqueada';
import NotFound           from './pages/NotFound';
import GoogleCallback     from './pages/GoogleCallback';
import Checkout           from './pages/Checkout';
import PoliticaPrivacidad from './pages/PoliticaPrivacidad';
import TerminosServicio   from './pages/TerminosServicio';
import CentroAyuda        from './pages/CentroAyuda';
import Contacto           from './pages/Contacto';

function App() {
  // Mostrar splash solo en la primera carga de la sesión
  const [splashDone, setSplashDone] = useState(() => {
    return sessionStorage.getItem('splash_done') === 'true';
  });

  const handleSplashComplete = () => {
    sessionStorage.setItem('splash_done', 'true');
    setSplashDone(true);
  };

  return (
    <AuthProvider>
      {/* Splash screen — solo aparece una vez por sesión */}
      {!splashDone && <SplashScreen onComplete={handleSplashComplete} />}

      {/* App principal — se monta debajo del splash */}
      <div style={{ visibility: splashDone ? 'visible' : 'hidden' }}>
        <Routes>
          {/* Landing */}
          <Route path="/" element={
            <>
              <ScrollProgressBar />
              <Navbar />
              <HeroSection />
              <LocalesDestacados />
              <Collections />
              <ComoFunciona />
              <CTANegocios />
              <BeyondTheStay />
              <Testimonios />
              <Footer />
              <BackToTop />
            </>
          } />

          {/* Auth */}
          <Route path="/login"               element={<LoginPage />} />
          <Route path="/auth/google/success" element={<GoogleCallback />} />
          <Route path="/cuenta-bloqueada"    element={<CuentaBloqueada />} />
          <Route path="/privacidad"          element={<PoliticaPrivacidad />} />
          <Route path="/terminos"            element={<TerminosServicio />} />
          <Route path="/ayuda"               element={<CentroAyuda />} />
          <Route path="/contacto"            element={<Contacto />} />

          {/* Cliente */}
          <Route path="/descubrir" element={<RutaProtegida><Descubrir /></RutaProtegida>} />
          <Route path="/negocio/:id" element={<RutaProtegida><NegocioDetalle /></RutaProtegida>} />
          <Route path="/mi-cuenta" element={<RutaProtegida><MisReservas /></RutaProtegida>} />
          <Route path="/mis-reservas" element={<RutaProtegida><MisReservas /></RutaProtegida>} />
          <Route path="/mis-tickets" element={<RutaProtegida><MisTickets /></RutaProtegida>} />
          <Route path="/mis-notificaciones" element={<RutaProtegida><MisNotificaciones /></RutaProtegida>} />
          <Route path="/perfil" element={<RutaProtegida><PerfilUsuario /></RutaProtegida>} />
          <Route path="/checkout" element={<RutaProtegida><Checkout /></RutaProtegida>} />

          {/* Negocio */}
          <Route path="/panel" element={<RutaProtegida rol="negocio"><DashboardNegocio /></RutaProtegida>} />
          <Route path="/panel/nueva-reserva" element={<RutaProtegida rol="negocio"><NuevaReserva /></RutaProtegida>} />
          <Route path="/panel/reserva-manual" element={<RutaProtegida rol="negocio"><ReservaManual /></RutaProtegida>} />

          {/* Admin */}
          <Route path="/admin-panel" element={<RutaProtegida rol="admin"><AdminPanel /></RutaProtegida>} />

          {/* Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </AuthProvider>
  );
}

export default App;