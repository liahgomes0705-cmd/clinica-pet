import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, DollarSign, TrendingUp, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import api from '@/lib/api';
import { Financeiro, FormaPagamento, StatusPagamento } from '@/types';
import { toast } from '@/hooks/use-toast';
import { formatDate, formatCurrency } from '@/lib/utils';

const FORMAS: FormaPagamento[] = ['DINHEIRO', 'CARTAO_CREDITO', 'CARTAO_DEBITO', 'PIX', 'CONVENIO'];
const STATUS: StatusPagamento[] = ['PENDENTE', 'PAGO', 'CANCELADO'];

const emptyForm = {
  descricao: '', valor: '', formaPagamento: 'DINHEIRO' as FormaPagamento,
  status: 'PENDENTE' as StatusPagamento, data: new Date().toISOString().split('T')[0], observacoes: '',
};

export default function FinanceiroPage() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Financeiro | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [filtroStatus, setFiltroStatus] = useState('');

  const { data: registros = [], isLoading } = useQuery<Financeiro[]>({
    queryKey: ['financeiro', filtroStatus],
    queryFn: () => api.get('/financeiro', { params: filtroStatus ? { status: filtroStatus } : {} }).then((r) => r.data),
  });

  const { data: resumo } = useQuery({
    queryKey: ['financeiro-resumo'],
    queryFn: () => api.get('/financeiro/resumo').then((r) => r.data),
    refetchInterval: 30_000,
  });

  const save = useMutation({
    mutationFn: (data: typeof emptyForm) =>
      editing ? api.put(`/financeiro/${editing.id}`, { ...data, valor: Number(data.valor) }) : api.post('/financeiro', { ...data, valor: Number(data.valor) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['financeiro'] });
      qc.invalidateQueries({ queryKey: ['financeiro-resumo'] });
      toast({ title: editing ? 'Registro atualizado' : 'Lançamento criado' });
      setOpen(false);
      setEditing(null);
      setForm(emptyForm);
    },
    onError: () => toast({ variant: 'destructive', title: 'Erro ao salvar lançamento' }),
  });

  const remove = useMutation({
    mutationFn: (id: number) => api.delete(`/financeiro/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['financeiro'] }); qc.invalidateQueries({ queryKey: ['financeiro-resumo'] }); toast({ title: 'Lançamento removido' }); },
    onError: () => toast({ variant: 'destructive', title: 'Erro ao remover lançamento' }),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: StatusPagamento }) =>
      api.put(`/financeiro/${id}`, { status }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['financeiro'] }); qc.invalidateQueries({ queryKey: ['financeiro-resumo'] }); },
  });

  function openEdit(r: Financeiro) {
    setEditing(r);
    setForm({
      descricao: r.descricao,
      valor: r.valor.toString(),
      formaPagamento: r.formaPagamento,
      status: r.status,
      data: r.data.split('T')[0],
      observacoes: r.observacoes ?? '',
    });
    setOpen(true);
  }

  const statusColors: Record<string, string> = {
    PAGO: 'success',
    PENDENTE: 'warning',
    CANCELADO: 'destructive',
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Financeiro</h1>
        <Button onClick={() => { setEditing(null); setForm(emptyForm); setOpen(true); }}>
          <Plus className="h-4 w-4 mr-2" />Novo Lançamento
        </Button>
      </div>

      {/* Summary cards */}
      {resumo && (
        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <DollarSign className="h-8 w-8 text-green-500 opacity-80" />
                <div>
                  <p className="text-xs text-muted-foreground">Receita Hoje</p>
                  <p className="text-xl font-bold text-green-600">{formatCurrency(resumo.dia.total)}</p>
                  <p className="text-xs text-muted-foreground">{resumo.dia.count} pagamentos</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <TrendingUp className="h-8 w-8 text-blue-500 opacity-80" />
                <div>
                  <p className="text-xs text-muted-foreground">Receita do Mês</p>
                  <p className="text-xl font-bold text-blue-600">{formatCurrency(resumo.mes.total)}</p>
                  <p className="text-xs text-muted-foreground">{resumo.mes.count} pagamentos</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Clock className="h-8 w-8 text-orange-500 opacity-80" />
                <div>
                  <p className="text-xs text-muted-foreground">Pendentes</p>
                  <p className="text-xl font-bold text-orange-600">{formatCurrency(resumo.pendentes.total)}</p>
                  <p className="text-xs text-muted-foreground">{resumo.pendentes.count} lançamentos</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filter */}
      <div className="flex gap-2">
        {['', 'PENDENTE', 'PAGO', 'CANCELADO'].map((s) => (
          <Button key={s} variant={filtroStatus === s ? 'default' : 'outline'} size="sm" onClick={() => setFiltroStatus(s)}>
            {s || 'Todos'}
          </Button>
        ))}
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Descrição</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Forma</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Data</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={6} className="text-center">Carregando...</TableCell></TableRow>
              ) : registros.length === 0 ? (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground">Nenhum lançamento encontrado</TableCell></TableRow>
              ) : registros.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.descricao}</TableCell>
                  <TableCell className="font-semibold">{formatCurrency(r.valor)}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">{r.formaPagamento.replace('_', ' ')}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusColors[r.status] as any} className="text-xs">{r.status}</Badge>
                  </TableCell>
                  <TableCell>{formatDate(r.data)}</TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      {r.status === 'PENDENTE' && (
                        <Button size="sm" variant="outline" className="text-green-600 text-xs h-7"
                          onClick={() => updateStatus.mutate({ id: r.id, status: 'PAGO' })}>
                          Marcar Pago
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" onClick={() => openEdit(r)}><Edit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => { if (confirm('Remover lançamento?')) remove.mutate(r.id); }}><Trash2 className="h-4 w-4 text-red-500" /></Button>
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
          <DialogHeader><DialogTitle>{editing ? 'Editar Lançamento' : 'Novo Lançamento'}</DialogTitle></DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); save.mutate(form); }} className="space-y-3">
            <div className="space-y-1">
              <Label>Descrição *</Label>
              <Input value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Valor (R$) *</Label>
                <Input type="number" step="0.01" value={form.valor} onChange={(e) => setForm({ ...form, valor: e.target.value })} required />
              </div>
              <div className="space-y-1">
                <Label>Data *</Label>
                <Input type="date" value={form.data} onChange={(e) => setForm({ ...form, data: e.target.value })} required />
              </div>
              <div className="space-y-1">
                <Label>Forma de Pagamento</Label>
                <Select value={form.formaPagamento} onValueChange={(v) => setForm({ ...form, formaPagamento: v as FormaPagamento })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {FORMAS.map((f) => <SelectItem key={f} value={f}>{f.replace('_', ' ')}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as StatusPagamento })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {STATUS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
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