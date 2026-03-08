import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, PawPrint, Phone, Mail, MapPin, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import api from '@/lib/api';
import { Cliente } from '@/types';
import { formatDate } from '@/lib/utils';

export default function ClienteDetalhePage() {
  const { id } = useParams();

  const { data: cliente, isLoading } = useQuery<Cliente>({
    queryKey: ['cliente', id],
    queryFn: () => api.get(`/clientes/${id}`).then((r) => r.data),
  });

  if (isLoading) return <div className="text-center py-12">Carregando...</div>;
  if (!cliente) return <div className="text-center py-12">Cliente não encontrado</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center gap-3">
        <Link to="/clientes">
          <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <h1 className="text-2xl font-bold">{cliente.nome}</h1>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-base">Informações</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {cliente.cpf && <div className="flex justify-between text-sm"><span className="text-muted-foreground">CPF</span><span>{cliente.cpf}</span></div>}
            <div className="flex items-center gap-2 text-sm">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span>{cliente.telefone}</span>
            </div>
            {cliente.email && (
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{cliente.email}</span>
              </div>
            )}
            {cliente.endereco && (
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span>{cliente.endereco}{cliente.cidade ? `, ${cliente.cidade}` : ''}</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Cliente desde</span>
              <span>{formatDate(cliente.createdAt)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Pets</CardTitle>
            <Link to={`/pets?clienteId=${cliente.id}`}>
              <Button size="sm" variant="outline"><Plus className="h-3 w-3 mr-1" />Novo Pet</Button>
            </Link>
          </CardHeader>
          <CardContent>
            {!cliente.pets?.length ? (
              <p className="text-sm text-muted-foreground text-center py-4">Nenhum pet cadastrado</p>
            ) : (
              <div className="space-y-2">
                {cliente.pets.map((pet) => (
                  <Link key={pet.id} to={`/pets/${pet.id}`}>
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                      <PawPrint className="h-5 w-5 text-blue-500 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="font-medium text-sm">{pet.nome}</p>
                        <p className="text-xs text-muted-foreground">{pet.especie}{pet.raca ? ` • ${pet.raca}` : ''}</p>
                      </div>
                      <div className="flex gap-1">
                        <Badge variant="secondary" className="text-xs">{pet._count?.consultas ?? 0} consultas</Badge>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}