import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import api from '@/lib/api';
import { Procedimento, Pet, Funcionario, TipoProcedimento } from '@/types';
import { toast } from '@/hooks/use-toast';
import { formatDate } from '@/lib/utils';
import { useSearchParams } from 'react-router-dom';

const TIPOS: TipoProcedimento[] = ['BANHO', 'TOSA', 'CIRURGIA', 'EXAME', 'OUTRO'];
const emptyForm = { petId: '', funcionarioId: '', tipo: 'BANHO' as TipoProcedimento, descricao: '', data: '', observacoes: '' };

export default function ProcedimentosPage() {
  const qc = useQueryClient();
  const [params] = useSearchParams();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Procedimento | null>(null);
  const [form, setForm] = useState({ ...emptyForm, petId: params.get('petId') ?? '' });

  const { data: procedimentos = [], isLoading } = useQuery<Procedimento[]>({
    queryKey: ['procedimentos', params.get('petId')],
    queryFn: () => api.get('/procedimentos', { params: params.get('petId') ? { petId: params.get('petId') } : {} }).then((r) => r.data),
  });

  const { data: pets = [] } = useQuery<Pet[]>({
    queryKey: ['pets'],
    queryFn: () => api.get('/pets').then((r) => r.data),
  });

  const { data: funcionarios = [] } = useQuery<Funcionario[]>({
    queryKey: ['funcionarios'],
    queryFn: () => api.get('/funcionarios', { params: { ativo: true } }).then((r) => r.data),
  });

  const save = useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      editing ? api.put(`/procedimentos/${editing.id}`, data) : api.post('/procedimentos', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['procedimentos'] });
      toast({ title: editing ? 'Procedimento atualizado' : 'Procedimento registrado' });
      setOpen(false);
      setEditing(null);
      setForm(emptyForm);
    },
    onError: () => toast({ variant: 'destructive', title: 'Erro ao salvar procedimento' }),
  });

  const remove = useMutation({
    mutationFn: (id: number) => api.delete(`/procedimentos/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['procedimentos'] }); toast({ title: 'Procedimento removido' }); },
    onError: () => toast({ variant: 'destructive', title: 'Erro ao remover procedimento' }),
  });

  function openNew() {
    setEditing(null);
    setForm({ ...emptyForm, petId: params.get('petId') ?? '', data: new Date().toISOString().split('T')[0] });
    setOpen(true);
  }

  function openEdit(p: Procedimento) {
    setEditing(p);
    setForm({
      petId: p.petId.toString(),
      funcionarioId: p.funcionarioId?.toString() ?? '',
      tipo: p.tipo,
      descricao: p.descricao ?? '',
      data: p.data.split('T')[0],
      observacoes: p.observacoes ?? '',
    });
    setOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    save.mutate({
      ...form,
      petId: Number(form.petId),
      funcionarioId: form.funcionarioId ? Number(form.funcionarioId) : undefined,
    });
  }

  const tipoBadgeVariant: Record<string, string> = {
    BANHO: 'info',
    TOSA: 'secondary',
    CIRURGIA: 'destructive',
    EXAME: 'warning',
    OUTRO: 'outline',
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Procedimentos</h1>
        <Button onClick={openNew}><Plus className="h-4 w-4 mr-2" />Registrar Procedimento</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tipo</TableHead>
                <TableHead>Pet / Tutor</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Responsável</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={6} className="text-center">Carregando...</TableCell></TableRow>
              ) : procedimentos.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground">Nenhum procedimento registrado</TableCell></TableRow>
              ) : procedimentos.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <Badge variant={tipoBadgeVariant[p.tipo] as any} className="text-xs">{p.tipo}</Badge>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-sm">{p.pet?.nome}</p>
                      <p className="text-xs text-muted-foreground">{p.pet?.cliente?.nome}</p>
                    </div>
                  </TableCell>
                  <TableCell>{formatDate(p.data)}</TableCell>
                  <TableCell>{p.funcionario?.nome ?? '—'}</TableCell>
                  <TableCell className="max-w-[200px] truncate">{p.descricao ?? '—'}</TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(p)}><Edit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => { if (confirm('Remover procedimento?')) remove.mutate(p.id); }}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{editing ? 'Editar Procedimento' : 'Registrar Procedimento'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1">
              <Label>Pet *</Label>
              <Select value={form.petId} onValueChange={(v) => setForm({ ...form, petId: v })} required>
                <SelectTrigger><SelectValue placeholder="Selecione o pet" /></SelectTrigger>
                <SelectContent>
                  {pets.map((p) => <SelectItem key={p.id} value={p.id.toString()}>{p.nome} ({p.cliente?.nome})</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Tipo *</Label>
                <Select value={form.tipo} onValueChange={(v) => setForm({ ...form, tipo: v as TipoProcedimento })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {TIPOS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Data *</Label>
                <Input type="date" value={form.data} onChange={(e) => setForm({ ...form, data: e.target.value })} required />
              </div>
              <div className="col-span-2 space-y-1">
                <Label>Responsável</Label>
                <Select value={form.funcionarioId} onValueChange={(v) => setForm({ ...form, funcionarioId: v })}>
                  <SelectTrigger><SelectValue placeholder="Selecione o responsável" /></SelectTrigger>
                  <SelectContent>
                    {funcionarios.map((f) => <SelectItem key={f.id} value={f.id.toString()}>{f.nome} ({f.cargo})</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2 space-y-1">
                <Label>Descrição</Label>
                <Input value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} />
              </div>
              <div className="col-span-2 space-y-1">
                <Label>Observações</Label>
                <Textarea value={form.observacoes} onChange={(e) => setForm({ ...form, observacoes: e.target.value })} rows={2} />
              </div>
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