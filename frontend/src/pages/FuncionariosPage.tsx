import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, UserX, UserCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import api from '@/lib/api';
import { Funcionario, Cargo } from '@/types';
import { toast } from '@/hooks/use-toast';

const CARGOS: Cargo[] = ['VETERINARIO', 'RECEPCIONISTA', 'TOSADOR'];
const emptyForm = { nome: '', cargo: 'RECEPCIONISTA' as Cargo, email: '', senha: '', telefone: '', ativo: true };

export default function FuncionariosPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Funcionario | null>(null);
  const [form, setForm] = useState(emptyForm);

  const { data: funcionarios = [], isLoading } = useQuery<Funcionario[]>({
    queryKey: ['funcionarios'],
    queryFn: () => api.get('/funcionarios').then((r) => r.data),
  });

  const save = useMutation({
    mutationFn: (data: typeof emptyForm) =>
      editing ? api.put(`/funcionarios/${editing.id}`, data) : api.post('/funcionarios', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['funcionarios'] });
      toast({ title: editing ? 'Funcionário atualizado' : 'Funcionário criado' });
      setOpen(false);
      setEditing(null);
      setForm(emptyForm);
    },
    onError: () => toast({ variant: 'destructive', title: 'Erro ao salvar funcionário' }),
  });

  const toggleAtivo = useMutation({
    mutationFn: ({ id, ativo }: { id: number; ativo: boolean }) => api.put(`/funcionarios/${id}`, { ativo }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['funcionarios'] }); toast({ title: 'Status atualizado' }); },
  });

  function openEdit(f: Funcionario) {
    setEditing(f);
    setForm({ nome: f.nome, cargo: f.cargo, email: f.email, senha: '', telefone: f.telefone ?? '', ativo: f.ativo });
    setOpen(true);
  }

  const cargoColors: Record<string, string> = {
    VETERINARIO: 'info',
    RECEPCIONISTA: 'secondary',
    TOSADOR: 'warning',
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Funcionários</h1>
        <Button onClick={() => { setEditing(null); setForm(emptyForm); setOpen(true); }}>
          <Plus className="h-4 w-4 mr-2" />Novo Funcionário
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Cargo</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Telefone</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={6} className="text-center">Carregando...</TableCell></TableRow>
              ) : funcionarios.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground">Nenhum funcionário cadastrado</TableCell></TableRow>
              ) : funcionarios.map((f) => (
                <TableRow key={f.id}>
                  <TableCell className="font-medium">{f.nome}</TableCell>
                  <TableCell>
                    <Badge variant={cargoColors[f.cargo] as any} className="text-xs">{f.cargo}</Badge>
                  </TableCell>
                  <TableCell>{f.email}</TableCell>
                  <TableCell>{f.telefone ?? '—'}</TableCell>
                  <TableCell>
                    <Badge variant={f.ativo ? 'success' : 'destructive'} className="text-xs">
                      {f.ativo ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(f)}><Edit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon"
                        onClick={() => toggleAtivo.mutate({ id: f.id, ativo: !f.ativo })}
                        title={f.ativo ? 'Desativar' : 'Ativar'}>
                        {f.ativo ? <UserX className="h-4 w-4 text-red-400" /> : <UserCheck className="h-4 w-4 text-green-500" />}
                      </Button>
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
          <DialogHeader><DialogTitle>{editing ? 'Editar Funcionário' : 'Novo Funcionário'}</DialogTitle></DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); save.mutate(form); }} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 space-y-1">
                <Label>Nome *</Label>
                <Input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} required />
              </div>
              <div className="space-y-1">
                <Label>Cargo *</Label>
                <Select value={form.cargo} onValueChange={(v) => setForm({ ...form, cargo: v as Cargo })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CARGOS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Telefone</Label>
                <Input value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} />
              </div>
              <div className="col-span-2 space-y-1">
                <Label>Email *</Label>
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div className="col-span-2 space-y-1">
                <Label>{editing ? 'Nova senha (deixe em branco para não alterar)' : 'Senha *'}</Label>
                <Input type="password" value={form.senha} onChange={(e) => setForm({ ...form, senha: e.target.value })} required={!editing} minLength={6} />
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