import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save, CheckCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import api from '@/lib/api';
import { Consulta, Atendimento } from '@/types';
import { toast } from '@/hooks/use-toast';
import { formatDateTime, calcIdade } from '@/lib/utils';

const statusColors: Record<string, string> = {
  AGENDADA: 'info',
  EM_ANDAMENTO: 'warning',
  CONCLUIDA: 'success',
  CANCELADA: 'destructive',
};

export default function AtendimentoPage() {
  const { consultaId } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [form, setForm] = useState({
    sintomas: '', diagnostico: '', prescricao: '', observacoes: '', peso: '', temperatura: '',
  });

  const { data: consulta, isLoading: loadingConsulta } = useQuery<Consulta>({
    queryKey: ['consulta', consultaId],
    queryFn: () => api.get(`/consultas/${consultaId}`).then((r) => r.data),
  });

  const { data: atendimento } = useQuery<Atendimento>({
    queryKey: ['atendimento', consultaId],
    queryFn: () => api.get(`/atendimentos/${consultaId}`).then((r) => r.data).catch(() => null),
  });

  useEffect(() => {
    if (atendimento) {
      setForm({
        sintomas: atendimento.sintomas ?? '',
        diagnostico: atendimento.diagnostico ?? '',
        prescricao: atendimento.prescricao ?? '',
        observacoes: atendimento.observacoes ?? '',
        peso: atendimento.peso?.toString() ?? '',
        temperatura: atendimento.temperatura?.toString() ?? '',
      });
    }
  }, [atendimento]);

  const save = useMutation({
    mutationFn: (data: typeof form) =>
      api.post(`/atendimentos/${consultaId}`, {
        ...data,
        peso: data.peso ? Number(data.peso) : undefined,
        temperatura: data.temperatura ? Number(data.temperatura) : undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['consulta', consultaId] });
      qc.invalidateQueries({ queryKey: ['atendimento', consultaId] });
      toast({ title: 'Atendimento salvo' });
    },
    onError: () => toast({ variant: 'destructive', title: 'Erro ao salvar atendimento' }),
  });

  const concluir = useMutation({
    mutationFn: () => api.patch(`/consultas/${consultaId}/status`, { status: 'CONCLUIDA' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['consulta', consultaId] });
      toast({ title: 'Consulta concluída!' });
      navigate('/agenda');
    },
  });

  if (loadingConsulta) return <div className="text-center py-12">Carregando...</div>;
  if (!consulta) return <div className="text-center py-12">Consulta não encontrada</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Link to="/agenda"><Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button></Link>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">Ficha de Atendimento</h1>
            <Badge variant={statusColors[consulta.status] as any}>{consulta.status.replace('_', ' ')}</Badge>
          </div>
          <p className="text-muted-foreground text-sm">{formatDateTime(consulta.dataHora)}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => save.mutate(form)} disabled={save.isPending}>
            <Save className="h-4 w-4 mr-2" />
            {save.isPending ? 'Salvando...' : 'Salvar'}
          </Button>
          {consulta.status !== 'CONCLUIDA' && (
            <Button onClick={() => { save.mutate(form); setTimeout(() => concluir.mutate(), 500); }}>
              <CheckCircle className="h-4 w-4 mr-2" />Concluir
            </Button>
          )}
        </div>
      </div>

      {/* Patient info */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base">Paciente</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Nome</span><span className="font-medium">{consulta.pet?.nome}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Espécie</span><span>{consulta.pet?.especie}</span></div>
            {consulta.pet?.raca && <div className="flex justify-between"><span className="text-muted-foreground">Raça</span><span>{consulta.pet.raca}</span></div>}
            {consulta.pet?.dataNascimento && <div className="flex justify-between"><span className="text-muted-foreground">Idade</span><span>{calcIdade(consulta.pet.dataNascimento)}</span></div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Tutor</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Nome</span><span className="font-medium">{(consulta.pet as any)?.cliente?.nome}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Telefone</span><span>{(consulta.pet as any)?.cliente?.telefone}</span></div>
          </CardContent>
        </Card>
      </div>

      {/* Medical form */}
      <Card>
        <CardHeader><CardTitle className="text-base">Anamnese e Diagnóstico</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label>Peso atual (kg)</Label>
              <Input type="number" step="0.1" value={form.peso} onChange={(e) => setForm({ ...form, peso: e.target.value })} placeholder="Ex: 12.5" />
            </div>
            <div className="space-y-1">
              <Label>Temperatura (°C)</Label>
              <Input type="number" step="0.1" value={form.temperatura} onChange={(e) => setForm({ ...form, temperatura: e.target.value })} placeholder="Ex: 38.5" />
            </div>
          </div>
          <div className="space-y-1">
            <Label>Sintomas / Queixa principal</Label>
            <Textarea value={form.sintomas} onChange={(e) => setForm({ ...form, sintomas: e.target.value })} rows={3} placeholder="Descreva os sintomas observados..." />
          </div>
          <div className="space-y-1">
            <Label>Diagnóstico</Label>
            <Textarea value={form.diagnostico} onChange={(e) => setForm({ ...form, diagnostico: e.target.value })} rows={3} placeholder="Diagnóstico clínico..." />
          </div>
          <div className="space-y-1">
            <Label>Prescrição / Tratamento</Label>
            <Textarea value={form.prescricao} onChange={(e) => setForm({ ...form, prescricao: e.target.value })} rows={4} placeholder="Medicamentos, doses, orientações..." />
          </div>
          <div className="space-y-1">
            <Label>Observações adicionais</Label>
            <Textarea value={form.observacoes} onChange={(e) => setForm({ ...form, observacoes: e.target.value })} rows={2} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
