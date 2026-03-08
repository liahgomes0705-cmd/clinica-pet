import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Eye, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import api from '@/lib/api';
import { Pet, Cliente } from '@/types';
import { toast } from '@/hooks/use-toast';
import { Link, useSearchParams } from 'react-router-dom';
import { formatDate, calcIdade } from '@/lib/utils';

const emptyForm = { nome: '', especie: '', raca: '', sexo: '', dataNascimento: '', peso: '', pelagem: '', observacoes: '', clienteId: '' };

export default function PetsPage() {
  const qc = useQueryClient();
  const [params] = useSearchParams();
  const [busca, setBusca] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Pet | null>(null);
  const [form, setForm] = useState({ ...emptyForm, clienteId: params.get('clienteId') ?? '' });

  const { data: pets = [], isLoading } = useQuery<Pet[]>({
    queryKey: ['pets', busca],
    queryFn: () => api.get('/pets', { params: busca ? { busca } : {} }).then((r) => r.data),
  });

  const { data: clientes = [] } = useQuery<Cliente[]>({
    queryKey: ['clientes'],
    queryFn: () => api.get('/clientes').then((r) => r.data),
  });

  const save = useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      editing ? api.put(`/pets/${editing.id}`, data) : api.post('/pets', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['pets'] });
      toast({ title: editing ? 'Pet atualizado' : 'Pet criado' });
      setOpen(false);
      setEditing(null);
      setForm(emptyForm);
    },
    onError: () => toast({ variant: 'destructive', title: 'Erro ao salvar pet' }),
  });

  const remove = useMutation({
    mutationFn: (id: number) => api.delete(`/pets/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['pets'] }); toast({ title: 'Pet removido' }); },
    onError: () => toast({ variant: 'destructive', title: 'Erro ao remover pet' }),
  });

  function openNew() {
    setEditing(null);
    setForm({ ...emptyForm, clienteId: params.get('clienteId') ?? '' });
    setOpen(true);
  }

  function openEdit(p: Pet) {
    setEditing(p);
    setForm({
      nome: p.nome, especie: p.especie, raca: p.raca ?? '', sexo: p.sexo ?? '',
      dataNascimento: p.dataNascimento ? p.dataNascimento.split('T')[0] : '',
      peso: p.peso?.toString() ?? '', pelagem: p.pelagem ?? '', observacoes: p.observacoes ?? '',
      clienteId: p.clienteId.toString(),
    });
    setOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    save.mutate({
      ...form,
      clienteId: Number(form.clienteId),
      peso: form.peso ? Number(form.peso) : undefined,
      dataNascimento: form.dataNascimento || undefined,
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Pets</h1>
        <Button onClick={openNew}><Plus className="h-4 w-4 mr-2" />Novo Pet</Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Buscar por nome..." className="pl-9" value={busca} onChange={(e) => setBusca(e.target.value)} />
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Espécie / Raça</TableHead>
                <TableHead>Tutor</TableHead>
                <TableHead>Idade</TableHead>
                <TableHead>Peso</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={6} className="text-center">Carregando...</TableCell></TableRow>
              ) : pets.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground">Nenhum pet encontrado</TableCell></TableRow>
              ) : pets.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.nome}</TableCell>
                  <TableCell>
                    <div>
                      <Badge variant="outline" className="text-xs">{p.especie}</Badge>
                      {p.raca && <span className="text-xs text-muted-foreground ml-1">{p.raca}</span>}
                    </div>
                  </TableCell>
                  <TableCell>{p.cliente?.nome}</TableCell>
                  <TableCell>{p.dataNascimento ? calcIdade(p.dataNascimento) : '—'}</TableCell>
                  <TableCell>{p.peso ? `${p.peso} kg` : '—'}</TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Link to={`/pets/${p.id}`}><Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button></Link>
                      <Button variant="ghost" size="icon" onClick={() => openEdit(p)}><Edit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => { if (confirm('Remover pet?')) remove.mutate(p.id); }}><Trash2 className="h-4 w-4 text-red-500" /></Button>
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
          <DialogHeader><DialogTitle>{editing ? 'Editar Pet' : 'Novo Pet'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 space-y-1">
                <Label>Tutor *</Label>
                <Select value={form.clienteId} onValueChange={(v) => setForm({ ...form, clienteId: v })} required>
                  <SelectTrigger><SelectValue placeholder="Selecione o tutor" /></SelectTrigger>
                  <SelectContent>
                    {clientes.map((c) => <SelectItem key={c.id} value={c.id.toString()}>{c.nome}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2 space-y-1">
                <Label>Nome *</Label>
                <Input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} required />
              </div>
              <div className="space-y-1">
                <Label>Espécie *</Label>
                <Input value={form.especie} onChange={(e) => setForm({ ...form, especie: e.target.value })} placeholder="Cão, Gato..." required />
              </div>
              <div className="space-y-1">
                <Label>Raça</Label>
                <Input value={form.raca} onChange={(e) => setForm({ ...form, raca: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Sexo</Label>
                <Select value={form.sexo} onValueChange={(v) => setForm({ ...form, sexo: v })}>
                  <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Macho">Macho</SelectItem>
                    <SelectItem value="Fêmea">Fêmea</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Data de Nascimento</Label>
                <Input type="date" value={form.dataNascimento} onChange={(e) => setForm({ ...form, dataNascimento: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Peso (kg)</Label>
                <Input type="number" step="0.1" value={form.peso} onChange={(e) => setForm({ ...form, peso: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label>Pelagem</Label>
                <Input value={form.pelagem} onChange={(e) => setForm({ ...form, pelagem: e.target.value })} />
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