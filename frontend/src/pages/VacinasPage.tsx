import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Edit, Trash2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import api from '@/lib/api';
import { Vacina, Pet } from '@/types';
import { toast } from '@/hooks/use-toast';
import { formatDate } from '@/lib/utils';
import { useSearchParams } from 'react-router-dom';

const emptyForm = { petId: '', nome: '', dataAplicacao: '', proximaDose: '', lote: '', fabricante: '', veterinario: '', observacoes: '' };

export default function VacinasPage() {
  const qc = useQueryClient();
  const [params] = useSearchParams();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Vacina | null>(null);
  const [form, setForm] = useState({ ...emptyForm, petId: params.get('petId') ?? '' });

  const { data: vacinas = [], isLoading } = useQuery<Vacina[]>({
    queryKey: ['vacinas', params.get('petId')],
    queryFn: () => api.get('/vacinas', { params: params.get('petId') ? { petId: params.get('petId') } : {} }).then((r) => r.data),
  });

  const { data: pets = [] } = useQuery<Pet[]>({
    queryKey: ['pets'],
    queryFn: () => api.get('/pets').then((r) => r.data),
  });

  const save = useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      editing ? api.put(`/vacinas/${editing.id}`, data) : api.post('/vacinas', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vacinas'] });
      toast({ title: editing ? 'Vacina atualizada' : 'Vacina registrada' });
      setOpen(false);
      setEditing(null);
      setForm(emptyForm);
    },
    onError: () => toast({ variant: 'destructive', title: 'Erro ao salvar vacina' }),
  });

  const remove = useMutation({
    mutationFn: (id: number) => api.delete(`/vacinas/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['vacinas'] }); toast({ title: 'Vacina removida' }); },
    onError: () => toast({ variant: 'destructive', title: 'Erro ao remover vacina' }),
  });

  function openNew() {
    setEditing(null);
    setForm({ ...emptyForm, petId: params.get('petId') ?? '' });
    setOpen(true);
  }

  function openEdit(v: Vacina) {
    setEditing(v);
    setForm({
      petId: v.petId.toString(),
      nome: v.nome,
      dataAplicacao: v.dataAplicacao.split('T')[0],
      proximaDose: v.proximaDose ? v.proximaDose.split('T')[0] : '',
      lote: v.lote ?? '',
      fabricante: v.fabricante ?? '',
      veterinario: v.veterinario ?? '',
      observacoes: v.observacoes ?? '',
    });
    setOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    save.mutate({ ...form, petId: Number(form.petId), proximaDose: form.proximaDose || undefined });
  }

  const hoje = new Date();
  const em30Dias = new Date(Date.now() + 30 * 86400000);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Vacinas</h1>
        <Button onClick={openNew}><Plus className="h-4 w-4 mr-2" />Registrar Vacina</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Vacina</TableHead>
                <TableHead>Pet / Tutor</TableHead>
                <TableHead>Aplicação</TableHead>
                <TableHead>Próxima Dose</TableHead>
                <TableHead>Lote</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={6} className="text-center">Carregando...</TableCell></TableRow>
              ) : vacinas.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground">Nenhuma vacina registrada</TableCell></TableRow>
              ) : vacinas.map((v) => {
                const vencendo = v.proximaDose && new Date(v.proximaDose) <= em30Dias && new Date(v.proximaDose) >= hoje;
                const vencida = v.proximaDose && new Date(v.proximaDose) < hoje;
                return (
                  <TableRow key={v.id}>
                    <TableCell className="font-medium">{v.nome}</TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium text-sm">{v.pet?.nome}</p>
                        <p className="text-xs text-muted-foreground">{v.pet?.cliente?.nome}</p>
                      </div>
                    </TableCell>
                    <TableCell>{formatDate(v.dataAplicacao)}</TableCell>
                    <TableCell>
                      {v.proximaDose ? (
                        <div className="flex items-center gap-1">
                          {(vencendo || vencida) && <AlertTriangle className="h-3 w-3 text-orange-500" />}
                          <span className={vencida ? 'text-red-600 font-medium' : vencendo ? 'text-orange-600 font-medium' : ''}>
                            {formatDate(v.proximaDose)}
                          </span>
                          {vencida && <Badge variant="destructive" className="text-xs ml-1">Vencida</Badge>}
                          {vencendo && !vencida && <Badge variant="warning" className="text-xs ml-1">Vencendo</Badge>}
                        </div>
                      ) : '—'}
                    </TableCell>
                    <TableCell>{v.lote ?? '—'}</TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(v)}><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => { if (confirm('Remover vacina?')) remove.mutate(v.id); }}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{editing ? 'Editar Vacina' : 'Registrar Vacina'}</DialogTitle></DialogHeader>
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
              <div className="col-span-2 space-y-1">
                <Label>Nome da Vacina *</Label>
                <Input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} required />
              </div>
              <div className="space-y-1">
                <Label>Data de Aplicação *</Label>
                <Input type="date" value={form.dataAplicacao} onChange={(e) => setForm({ ...form, dataAplicacao: e.target.value })} required />
              </div>
              <div className="space-y-1">
                <Label>Próxima Dose</Label>
                <Input type="date" value={form.proximaDose} onChange={(e) => setForm({ ...form, proximaDose: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Lote</Label>
                <Input value={form.lote} onChange={(e) => setForm({ ...form, lote: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Fabricante</Label>
                <Input value={form.fabricante} onChange={(e) => setForm({ ...form, fabricante: e.target.value })} />
              </div>
              <div className="col-span-2 space-y-1">
                <Label>Veterinário responsável</Label>
                <Input value={form.veterinario} onChange={(e) => setForm({ ...form, veterinario: e.target.value })} />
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
