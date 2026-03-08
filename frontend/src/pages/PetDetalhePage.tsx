import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Calendar, Syringe, Scissors, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import api from '@/lib/api';
import { Pet } from '@/types';
import { formatDate, formatDateTime, calcIdade } from '@/lib/utils';

export default function PetDetalhePage() {
  const { id } = useParams();

  const { data: pet, isLoading } = useQuery<Pet & {
    consultas: any[];
    vacinas: any[];
    procedimentos: any[];
    cliente: any;
  }>({
    queryKey: ['pet-historico', id],
    queryFn: () => api.get(`/pets/${id}/historico`).then((r) => r.data),
  });

  if (isLoading) return <div className="text-center py-12">Carregando...</div>;
  if (!pet) return <div className="text-center py-12">Pet não encontrado</div>;

  const statusColors: Record<string, string> = {
    AGENDADA: 'info',
    EM_ANDAMENTO: 'warning',
    CONCLUIDA: 'success',
    CANCELADA: 'destructive',
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Link to="/pets"><Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button></Link>
        <div>
          <h1 className="text-2xl font-bold">{pet.nome}</h1>
          <p className="text-muted-foreground text-sm">Tutor: {pet.cliente?.nome} • {pet.cliente?.telefone}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Espécie</span><span>{pet.especie}</span></div>
            {pet.raca && <div className="flex justify-between"><span className="text-muted-foreground">Raça</span><span>{pet.raca}</span></div>}
            {pet.sexo && <div className="flex justify-between"><span className="text-muted-foreground">Sexo</span><span>{pet.sexo}</span></div>}
            {pet.dataNascimento && <div className="flex justify-between"><span className="text-muted-foreground">Idade</span><span>{calcIdade(pet.dataNascimento)}</span></div>}
            {pet.peso && <div className="flex justify-between"><span className="text-muted-foreground">Peso</span><span>{pet.peso} kg</span></div>}
            {pet.pelagem && <div className="flex justify-between"><span className="text-muted-foreground">Pelagem</span><span>{pet.pelagem}</span></div>}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 flex flex-col items-center justify-center gap-2">
            <Calendar className="h-8 w-8 text-blue-500" />
            <span className="text-2xl font-bold">{pet.consultas?.length ?? 0}</span>
            <span className="text-sm text-muted-foreground">Consultas</span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 flex flex-col items-center justify-center gap-2">
            <Syringe className="h-8 w-8 text-orange-500" />
            <span className="text-2xl font-bold">{pet.vacinas?.length ?? 0}</span>
            <span className="text-sm text-muted-foreground">Vacinas</span>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="consultas">
        <TabsList>
          <TabsTrigger value="consultas">Consultas</TabsTrigger>
          <TabsTrigger value="vacinas">Vacinas</TabsTrigger>
          <TabsTrigger value="procedimentos">Procedimentos</TabsTrigger>
        </TabsList>

        <TabsContent value="consultas" className="space-y-3 mt-4">
          <div className="flex justify-end">
            <Link to={`/agenda?petId=${pet.id}`}><Button size="sm"><Plus className="h-3 w-3 mr-1" />Nova Consulta</Button></Link>
          </div>
          {!pet.consultas?.length ? (
            <p className="text-sm text-muted-foreground text-center py-4">Nenhuma consulta registrada</p>
          ) : pet.consultas.map((c: any) => (
            <Card key={c.id}>
              <CardContent className="pt-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">{formatDateTime(c.dataHora)}</span>
                      <Badge variant={statusColors[c.status] as any} className="text-xs">{c.status.replace('_', ' ')}</Badge>
                      <Badge variant="outline" className="text-xs">{c.tipoAtendimento}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">Dr(a). {c.veterinario?.nome}</p>
                    {c.atendimento?.diagnostico && (
                      <p className="text-sm mt-2"><span className="font-medium">Diagnóstico: </span>{c.atendimento.diagnostico}</p>
                    )}
                    {c.atendimento?.prescricao && (
                      <p className="text-sm"><span className="font-medium">Prescrição: </span>{c.atendimento.prescricao}</p>
                    )}
                  </div>
                  <Link to={`/atendimentos/${c.id}`}><Button variant="outline" size="sm">Abrir</Button></Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="vacinas" className="space-y-3 mt-4">
          <div className="flex justify-end">
            <Link to={`/vacinas?petId=${pet.id}`}><Button size="sm"><Plus className="h-3 w-3 mr-1" />Registrar Vacina</Button></Link>
          </div>
          {!pet.vacinas?.length ? (
            <p className="text-sm text-muted-foreground text-center py-4">Nenhuma vacina registrada</p>
          ) : pet.vacinas.map((v: any) => (
            <Card key={v.id}>
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{v.nome}</p>
                    <p className="text-xs text-muted-foreground">
                      Aplicada: {formatDate(v.dataAplicacao)}
                      {v.proximaDose && ` • Próxima dose: ${formatDate(v.proximaDose)}`}
                    </p>
                    {v.lote && <p className="text-xs text-muted-foreground">Lote: {v.lote}</p>}
                  </div>
                  {v.proximaDose && new Date(v.proximaDose) <= new Date(Date.now() + 30 * 86400000) && (
                    <Badge variant="warning" className="text-xs">Vencendo</Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="procedimentos" className="space-y-3 mt-4">
          <div className="flex justify-end">
            <Link to={`/procedimentos?petId=${pet.id}`}><Button size="sm"><Plus className="h-3 w-3 mr-1" />Registrar Procedimento</Button></Link>
          </div>
          {!pet.procedimentos?.length ? (
            <p className="text-sm text-muted-foreground text-center py-4">Nenhum procedimento registrado</p>
          ) : pet.procedimentos.map((p: any) => (
            <Card key={p.id}>
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">{p.tipo}</Badge>
                      <span className="text-sm font-medium">{formatDate(p.data)}</span>
                    </div>
                    {p.descricao && <p className="text-sm mt-1">{p.descricao}</p>}
                    {p.funcionario && <p className="text-xs text-muted-foreground">{p.funcionario.nome}</p>}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
