import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Layout } from '@/components/Layout';
import { Toaster } from '@/components/ui/toaster';

// Pages
import LoginPage from '@/pages/LoginPage';
import DashboardPage from '@/pages/DashboardPage';
import ClientesPage from '@/pages/ClientesPage';
import ClienteDetalhePage from '@/pages/ClienteDetalhePage';
import PetsPage from '@/pages/PetsPage';
import PetDetalhePage from '@/pages/PetDetalhePage';
import AgendaPage from '@/pages/AgendaPage';
import AtendimentoPage from '@/pages/AtendimentoPage';
import VacinasPage from '@/pages/VacinasPage';
import ProcedimentosPage from '@/pages/ProcedimentosPage';
import FinanceiroPage from '@/pages/FinanceiroPage';
import NotificacoesPage from '@/pages/NotificacoesPage';
import FuncionariosPage from '@/pages/FuncionariosPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
}

export default function App() {
  const { isAuthenticated } = useAuth();

  return (
    <BrowserRouter>
      <Toaster />
      <Routes>
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />}
        />
        <Route path="/" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/clientes" element={<ProtectedRoute><ClientesPage /></ProtectedRoute>} />
        <Route path="/clientes/:id" element={<ProtectedRoute><ClienteDetalhePage /></ProtectedRoute>} />
        <Route path="/pets" element={<ProtectedRoute><PetsPage /></ProtectedRoute>} />
        <Route path="/pets/:id" element={<ProtectedRoute><PetDetalhePage /></ProtectedRoute>} />
        <Route path="/agenda" element={<ProtectedRoute><AgendaPage /></ProtectedRoute>} />
        <Route path="/atendimentos/:consultaId" element={<ProtectedRoute><AtendimentoPage /></ProtectedRoute>} />
        <Route path="/vacinas" element={<ProtectedRoute><VacinasPage /></ProtectedRoute>} />
        <Route path="/procedimentos" element={<ProtectedRoute><ProcedimentosPage /></ProtectedRoute>} />
        <Route path="/financeiro" element={<ProtectedRoute><FinanceiroPage /></ProtectedRoute>} />
        <Route path="/notificacoes" element={<ProtectedRoute><NotificacoesPage /></ProtectedRoute>} />
        <Route path="/funcionarios" element={<ProtectedRoute><FuncionariosPage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
