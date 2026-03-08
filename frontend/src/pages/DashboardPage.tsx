import { useQuery } from '@tanstack/react-query';
import { Calendar, Users, PawPrint, DollarSign, Syringe, Bell } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';
import { DashboardData } from '@/types';
import { formatDateTime, formatCurrency, formatDate } from '@/lib/utils';
import { Link } from 'react-router-dom';

export default function DashboardPage() {
  const { data, isLoading } = useQuery<DashboardData>({
    queryKey: ['dashboard'],
    queryFn: () => api.get('/dashboard').then((r) => r.data),
    refetchInterval: 60_000,
  });

  if (isLoading) {
    return <div className="flex items-center justify-center h-64 text-muted-foreground">Carregando...</div>;
  }

  const stats = data?.stats;

  const statusColors: Record<string, string> = {
    AGENDADA: 'info',
    EM_ANDAMENTO: 'warning',
    CONCLUIDA: 'success',
    CANCELADA: 'destructive',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-muted-foreground">
          {new Intl.DateTimeFormat('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(new Date())}
        </p>
      </div>
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <Card><CardContent className="pt-6"><div className="flex flex-col gap-1">
              <Calendar className="h-5 w-5 text-blue-600" />
              <span className="text-2xl font-bold">{stats?.consultasAgendadasHoje ?? 0}</span>
              <span className="text-xs text-muted-foreground">Consultas Hoje</span>
        </div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex flex-col gap-1">
              <Syringe className="h-5 w-5 text-orange-500" />
              <span className="text-2xl font-bold">{stats?.vacinasVencendoCount ?? 0}</span>
              <span className="text-xs text-muted-foreground">Vacinas Vencendo</span>
        </div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex flex-col gap-1">
              <DollarSign className="h-5 w-5 text-green-600" />
              <span className="text-2xl font-bold">{formatCurrency(stats?.receitaHoje ?? 0)}</span>
              <span className="text-xs text-muted-foreground">Receita Hoje</span>
        </div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex flex-col gap-1">
              <Users className="h-5 w-5 text-purple-600" />
              <span className="text-2xl font-bold">{stats?.totalClientes ?? 0}</span>
              <span className="text-xs text-muted-foreground">Clientes</span>
        </div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex flex-col gap-1">
              <PawPrint className="h-5 w-5 text-pink-600" />
              <span className="text-2xl font-bold">{stats?.totalPets ?? 0}</span>
              <span className="text-xs text-muted-foreground">Pets</span>
        </div></CardContent></Card>
        <Card><CardContent className="pt-6"><div className="flex flex-col gap-1">
              <Bell className="h-5 w-5 text-yellow-600" />
              <span className="text-2xl font-bold">{stats?.notificacoesNaoLidas ?? 0}</span>
              <span className="text-xs text-muted-foreground">Notificações</span>
        </div></CardContent></Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Today's consultations */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Consultas de Hoje</CardTitle>
            <Link to="/agenda">
              <Button variant="ghost" size="sm">Ver agenda</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {!data?.consultasHoje?.length ? (
              <p className="text-sm text-muted-foreground text-center py-4">Nenhuma consulta hoje</p>
            ) : (
              <div className="space-y-3">
                {data.consultasHoje.map((c) => (
                  <div key={c.id} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{c.pet?.nome}</span>
                        <Badge variant={statusColors[c.status] as any} className="text-xs">
                          {c.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{c.pet?.cliente?.nome}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDateTime(c.dataHora)} • Dr(a). {c.veterinario?.nome}
                      </p>
                    </div>
                    <Link to={`/atendimentos/${c.id}`}>
                      <Button size="sm" variant="outline">Abrir</Button>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Vaccines expiring */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Vacinas Vencendo (30 dias)</CardTitle>
            <Link to="/vacinas">
              <Button variant="ghost" size="sm">Ver todas</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {!data?.vacinasVencendo?.length ? (
              <p className="text-sm text-muted-foreground text-center py-4">Nenhuma vacina vencendo</p>
            ) : (
              <div className="space-y-3">
                {data.vacinasVencendo.slice(0, 5).map((v) => (
                  <div key={v.id} className="flex items-center gap-3 p-3 rounded-lg bg-orange-50">
                    <Syringe className="h-4 w-4 text-orange-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{v.nome}</p>
                      <p className="text-xs text-muted-foreground">
                        {v.pet?.nome} • {v.pet?.cliente?.nome}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-orange-600 whitespace-nowrap">
                      {v.proximaDose ? formatDate(v.proximaDose) : '—'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}