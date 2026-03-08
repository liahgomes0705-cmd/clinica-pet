import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCircle, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import api from '@/lib/api';
import { Notificacao } from '@/types';
import { toast } from '@/hooks/use-toast';
import { formatDate } from '@/lib/utils';
import { cn } from '@/lib/utils';

const tipoColors: Record<string, string> = {
  CONSULTA: 'info',
  VACINA: 'warning',
  RETORNO: 'secondary',
};

export default function NotificacoesPage() {
  const qc = useQueryClient();

  const { data: notificacoes = [], isLoading } = useQuery<Notificacao[]>({
    queryKey: ['notificacoes'],
    queryFn: () => api.get('/notificacoes').then((r) => r.data),
  });

  const marcarLida = useMutation({
    mutationFn: (id: number) => api.patch(`/notificacoes/${id}/lida`, {}),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notificacoes'] }),
  });

  const remove = useMutation({
    mutationFn: (id: number) => api.delete(`/notificacoes/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['notificacoes'] }); toast({ title: 'Notificação removida' }); },
  });

  const naoLidas = notificacoes.filter((n) => !n.lida);

  return (
    <div className="space-y-4 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Notificações</h1>
          {naoLidas.length > 0 && (
            <p className="text-sm text-muted-foreground">{naoLidas.length} não lida{naoLidas.length !== 1 ? 's' : ''}</p>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Carregando...</div>
      ) : notificacoes.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Bell className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-30" />
            <p className="text-muted-foreground">Nenhuma notificação</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {notificacoes.map((n) => (
            <Card key={n.id} className={cn(!n.lida && 'border-blue-200 bg-blue-50/30')}>
              <CardContent className="pt-4">
                <div className="flex items-start gap-3">
                  <Bell className={cn('h-5 w-5 mt-0.5 flex-shrink-0', !n.lida ? 'text-blue-500' : 'text-muted-foreground')} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={tipoColors[n.tipo] as any} className="text-xs">{n.tipo}</Badge>
                      {!n.lida && <span className="w-2 h-2 rounded-full bg-blue-500 inline-block" />}
                    </div>
                    <p className="text-sm font-medium">{n.mensagem}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {n.cliente?.nome} • {formatDate(n.createdAt)}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    {!n.lida && (
                      <Button variant="ghost" size="icon" onClick={() => marcarLida.mutate(n.id)} title="Marcar como lida">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" onClick={() => { if (confirm('Remover notificação?')) remove.mutate(n.id); }}>
                      <Trash2 className="h-4 w-4 text-red-400" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}