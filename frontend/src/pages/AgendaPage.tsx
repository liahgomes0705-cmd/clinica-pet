import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, ChevronLeft, ChevronRight, Calendar, Clock, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import api from '@/lib/api';
import { Consulta, Pet, Funcionario } from '@/types';
import { toast } from '@/hooks/use-toast';
import { formatDateTime, formatDate } from '@/lib/utils';
import { Link } from 'react-router-dom';
import { format, addDays, subDays, startOfWeek, addWeeks, subWeeks } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const statusColors: Record<string, string> = {
  AGENDADA: 'info',
  EM_ANDAMENTO: 'warning',
  CONCLUIDA: 'success',
  CANCELADA: 'destructive',
};

const emptyForm = {
  petId: '', veterinarioId: '', tipoAtendimento: 'CONSULTA', dataHora: '', observacoes: '',
};

export default function AgendaPage() {
  const qc = useQueryClient();
  const [viewDate, setViewDate] = useState(new Date());
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Consulta | null>(null);
  const [form, setForm] = useState(emptyForm);

  const dateStr = format(viewDate, 'yyyy-MM-dd');

  const { data: consultas = [], isLoading } = useQuery<Consulta[]>({
    queryKey: ['consultas', dateStr],
    queryFn: () => api.get('/consultas', { params: { data: dateStr } }).then((r) => r.data),
  });

  const { data: pets = [] } = useQuery<Pet[]>({
    queryKey: ['pets'],
    queryFn: () => api.get('/pets').then((r) => r.data),
  });

  const { data: veterinarios = [] } = useQuery<Funcionario[]>({
    queryKey: ['funcionarios-vet'],
    queryFn: () => api.get('/funcionarios', { params: { cargo: 'VETERINARIO', ativo: true } }).then((r) => r.data),
  });

  const save = useMutation({
    mutationFn: (data: typeof emptyForm) =>
      editing ? api.put(`/consultas/${editing.id}`, data) : api.post('/consultas', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['consultas'] });
      toast({ title: editing ? 'Consulta atualizada' : 'Consulta agendada' });
      setOpen(false);
      setEditing(null);
      setForm(emptyForm);
    },
    onError: () => toast({ variant: 'destructive', title: 'Erro ao salvar consulta' }),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      api.patch(`/consultas/${id}/status`, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['consultas'] });
      toast({ title: 'Status atualizado' });
    },
  });

  function openNew() {
    setEditing(null);
    const defaultTime = format(viewDate, 'yyyy-MM-dd') + 'T08:00';
    setForm({ ...emptyForm, dataHora: defaultTime });
    setOpen(true);
  }

  function openEdit(c: Consulta) {
    setEditing(c);
    setForm({
      petId: c.petId.toString(),
      veterinarioId: c.veterinarioId.toString(),
      tipoAtendimento: c.tipoAtendimento,
      dataHora: c.dataHora.slice(0, 16),
      observacoes: c.observacoes ?? '',
    });
    setOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    save.mutate({
      ...form,
      petId: Number(form.petId) as any,
      veterinarioId: Number(form.veterinarioId) as any,
    } as any);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Agenda</h1>
        <Button onClick={openNew}><Plus className="h-4 w-4 mr-2" />Nova Consulta</Button>
      </div>

      {/* Date navigation */}
      <div className="flex items-center gap-3">
        <Button variant="outline" size="icon" onClick={() => setViewDate(subDays(viewDate, 1))}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="text-center">
          <p className="font-semibold capitalize">
            {format(viewDate, "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })}
          </p>
        </div>
        <Button variant="outline" size="icon" onClick={() => setViewDate(addDays(viewDate, 1))}>
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="sm" onClick={() => setViewDate(new Date())}>Hoje</Button>
      </div>

      {/* Consultations list */}
      {isLoading ? (
        <div className="text-center py-12 text-muted-foreground">Carregando...</div>
      ) : consultas.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <Calendar className="h-12 w-12 mx-auto mb-4 opacity-30" />
            <p>Nenhuma consulta agendada para este dia</p>
            <Button className="mt-4" onClick={openNew}>Agendar consulta</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {consultas.map((c) => (
            <Card key={c.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-4">
                <div className="flex items-start gap-4">
                  <div className="flex flex-col items-center bg-blue-50 rounded-lg p-3 min-w-[80px]">
                    <Clock className="h-4 w-4 text-blue-600 mb-1" />
                    <span className="text-sm font-bold text-blue-600">
                      {format(new Date(c.dataHora), 'HH:mm')}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold">{c.pet?.nome}</span>
                      <Badge variant={statusColors[c.status] as any} className="text-xs">{c.status.replace('_', ' ')}</Badge>
                      <Badge variant="outline" className="text-xs">{c.tipoAtendimento}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{c.pet?.cliente?.nome} • {c.pet?.cliente?.telefone}</p>
                    <p className="text-sm text-muted-foreground">Dr(a). {c.veterinario?.nome}</p>
                    {c.observacoes && <p className="text-sm mt-1 text-gray-600">{c.observacoes}</p>}
                  </div>
                  <div className="flex flex-col gap-2">
                    {c.status === 'AGENDADA' && (
                      <Button size="sm" onClick={() => updateStatus.mutate({ id: c.id, status: 'EM_ANDAMENTO' })}>
                        Iniciar
                      </Button>
                    )}
                    {c.status === 'EM_ANDAMENTO' && (
                      <Link to={`/atendimentos/${c.id}`}><Button size="sm">Atender</Button></Link>
                    )}
                    <Button size="sm" variant="outline" onClick={() => openEdit(c)}>Editar</Button>
                    {c.status === 'AGENDADA' && (
                      <Button size="sm" variant="outline" className="text-red-500"
                        onClick={() => updateStatus.mutate({ id: c.id, status: 'CANCELADA' })}>
                        Cancelar
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* New/Edit dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar Consulta' : 'Nova Consulta'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1">
              <Label>Pet *</Label>
              <Select value={form.petId} onValueChange={(v) => setForm({ ...form, petId: v })} required>
                <SelectTrigger><SelectValue placeholder="Selecione o pet" /></SelectTrigger>
                <SelectContent>
                  {pets.map((p) => (
                    <SelectItem key={p.id} value={p.id.toString()}>
                      {p.nome} ({p.cliente?.nome})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Veterinário *</Label>
              <Select value={form.veterinarioId} onValueChange={(v) => setForm({ ...form, veterinarioId: v })} required>
                <SelectTrigger><SelectValue placeholder="Selecione o veterinário" /></SelectTrigger>
                <SelectContent>
                  {veterinarios.map((f) => (
                    <SelectItem key={f.id} value={f.id.toString()}>{f.nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Tipo</Label>
                <Select value={form.tipoAtendimento} onValueChange={(v) => setForm({ ...form, tipoAtendimento: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CONSULTA">Consulta</SelectItem>
                    <SelectItem value="RETORNO">Retorno</SelectItem>
                    <SelectItem value="EMERGENCIA">Emergência</SelectItem>
                    <SelectItem value="CIRURGIA">Cirurgia</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Data e Hora *</Label>
                <Input type="datetime-local" value={form.dataHora} onChange={(e) => setForm({ ...form, dataHora: e.target.value })} required />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Observações</Label>
              <Textarea value={form.observacoes} onChange={(e) => setForm({ ...form, observacoes: e.target.value })} rows={2} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
              <Button type="submit" disabled={save.isPending}>{save.isPending ? 'Salvando...' : 'Salvar'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
