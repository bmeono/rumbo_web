// ============================================================
//  src/router/AppRouter.jsx
// ============================================================
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "../components/layout/Layout";
import AdminLayout from "../components/admin/AdminLayout";
import Inicio from "../pages/Inicio";
import Explorar from "../pages/Explorar";
import LugarDetalle from "../pages/lugares/LugarDetalle";
import LugarForm from "../pages/lugares/LugarForm";
import MisDescubrimientos from "../pages/lugares/MisDescubrimientos";
import ItinerarioDetalle from "../pages/itinerarios/ItinerarioDetalle";
import ItinerarioForm from "../pages/itinerarios/ItinerarioForm";
import MisItinerarios from "../pages/itinerarios/MisItinerarios";
import TallerDetalle from "../pages/talleres/TallerDetalle";
import TallerForm from "../pages/talleres/TallerForm";
import SubmitTaller from "../pages/talleres/SubmitTaller";
import Perfil from "../pages/perfil/Perfil";
import Alertas from "../pages/Alertas";
import Mapa from "../pages/Mapa";
import Login from "../pages/auth/Login";
import Registro from "../pages/auth/Registro";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminLugares from "../pages/admin/AdminLugares";
import AdminCategorias from "../pages/admin/AdminCategorias";
import AdminUbigeos from "../pages/admin/AdminUbigeos";
import AdminTalleres from "../pages/admin/AdminTalleres";
import AdminSugerencias from "../pages/admin/AdminSugerencias";
import AdminUsuarios from "../pages/admin/AdminUsuarios";
import AdminItinerarios from "../pages/admin/AdminItinerarios";
import Sugerencias from "../pages/lugares/Sugerencias";
import Festivales from "../pages/Festivales";
import FestivalDetalle from "../pages/festivales/FestivalDetalle";
import FestivalForm from "../pages/festivales/FestivalForm";
import AdminFestivales from "../pages/admin/AdminFestivales";
import MisTours from "../pages/tours/MisTours";
import MisSolicitudes from "../pages/tours/MisSolicitudes";
import TourDetalle from "../pages/tours/TourDetalle";
import TourForm from "../pages/tours/TourForm";
import AdminTours from "../pages/admin/AdminTours";
import Tours from "../pages/tours/Tours";
import TourPublico from "../pages/tours/TourPublico";
import { useAuth } from "../context/AuthContext";

function AdminRoute({ children }) {
  const { usuario } = useAuth();
  if (!usuario) return <Navigate to="/login" />;
  if (usuario.rol !== "admin") return <Navigate to="/sugerencias" />;
  return children;
}

function AuthRoute({ children }) {
  const { usuario } = useAuth();
  if (!usuario) return <Navigate to="/login" />;
  return children;
}

function AgencyRoute({ children }) {
  const { usuario } = useAuth();
  if (!usuario) return <Navigate to="/login" />;
  if (usuario.rol !== "agencia") return <Navigate to="/sugerencias" />;
  return children;
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login"    element={<Login />} />
        <Route path="/registro" element={<Registro />} />

        <Route element={<Layout />}>
          <Route path="/"                         element={<Inicio />} />
          <Route path="/explorar"                 element={<Explorar />} />
          <Route path="/lugares/:id"              element={<LugarDetalle />} />
          <Route path="/itinerarios/:id"          element={<ItinerarioDetalle />} />
          <Route path="/crear" element={
            <AuthRoute><ItinerarioForm /></AuthRoute>
          } />
          <Route path="/itinerarios/editar/:id" element={
            <AuthRoute><ItinerarioForm /></AuthRoute>
          } />
          <Route path="/mis-itinerarios" element={
            <AuthRoute><MisItinerarios /></AuthRoute>
          } />
          <Route path="/talleres/:id"             element={<TallerDetalle />} />
          <Route path="/nuevo-taller" element={
            <AuthRoute><SubmitTaller /></AuthRoute>
          } />
          <Route path="/talleres/editar/:id" element={
            <AdminRoute><SubmitTaller /></AdminRoute>
          } />
          <Route path="/perfil"                   element={<Perfil />} />
          <Route path="/alertas"                  element={<Alertas />} />
          <Route path="/festivales"               element={<Festivales />} />
          <Route path="/festivales/:id"          element={<FestivalDetalle />} />
          
          {/* Tours públicos */}
          <Route path="/tours"                  element={<Tours />} />
          <Route path="/tours/:id"              element={<TourPublico />} />
          <Route path="/mis-solicitudes" element={
            <AuthRoute><MisSolicitudes /></AuthRoute>
          } />
          <Route path="/festivales/nuevo" element={
            <AdminRoute><FestivalForm /></AdminRoute>
          } />
          <Route path="/festivales/editar/:id" element={
            <AdminRoute><FestivalForm /></AdminRoute>
          } />
          
          {/* Rutas de Agencia */}
          <Route path="/mi-agencia" element={
            <AgencyRoute><MisTours /></AgencyRoute>
          } />
          <Route path="/mi-agencia/tours" element={
            <AgencyRoute><MisTours /></AgencyRoute>
          } />
          <Route path="/mi-agencia/tours/nuevo" element={
            <AgencyRoute><TourForm /></AgencyRoute>
          } />
          <Route path="/mi-agencia/tours/editar/:id" element={
            <AgencyRoute><TourForm /></AgencyRoute>
          } />
          <Route path="/mi-agencia/tours/:id" element={
            <AgencyRoute><TourDetalle /></AgencyRoute>
          } />
          
          <Route path="/mapa"                     element={<Mapa />} />
          
          {/* Rutas de lugares para usuarios (sugerir/descubrir) */}
          <Route path="/descubrir-lugar" element={
            <AuthRoute><LugarForm /></AuthRoute>
          } />
          <Route path="/mis-descubrimientos" element={
            <AuthRoute><MisDescubrimientos /></AuthRoute>
          } />
          
          {/* Solo admins pueden crear/editar lugares directamente */}
          <Route path="/agregar-lugar" element={
            <AdminRoute><LugarForm /></AdminRoute>
          } />
          <Route path="/lugares/editar/:id" element={
            <AdminRoute><LugarForm /></AdminRoute>
          } />
          
          <Route path="*"                         element={<Navigate to="/" />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index                element={<AdminDashboard />} />
          <Route path="lugares"      element={<AdminLugares />} />
          <Route path="categorias"    element={<AdminCategorias />} />
          <Route path="ubigeos"       element={<AdminUbigeos />} />
          <Route path="talleres"      element={<AdminTalleres />} />
          <Route path="sugerencias"   element={<AdminSugerencias />} />
          <Route path="usuarios"      element={<AdminUsuarios />} />
          <Route path="itinerarios"   element={<AdminItinerarios />} />
          <Route path="festivales"   element={<AdminFestivales />} />
          <Route path="tours"   element={<AdminTours />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
