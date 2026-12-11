'use client';

import {
  User,
  CalendarDays,
  Scissors,
  History,
  Clock,
  CalendarClock,
  CalendarCheck,
  CheckCircle,
  ClipboardCheck,
  CalendarX,
  LoaderCircle,
} from 'lucide-react';

import { Status } from '@/app/api/types/status';
import { useAgendamentosHoook } from '../hook/useAgendamentos';
import { formatarData } from '../formatDate/fotmatDate';

// Formatação monetária reutilizável
const formatarValor = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

// Tipo extraído diretamente do retorno do hook
type Agendamento = NonNullable<ReturnType<typeof useAgendamentosHoook>['agendamentos']>[number];

interface AgendamentoCardProps {
  agendamento: Agendamento;
  finalizado: boolean;
}

// Componente reutilizável para os cards
function AgendamentoCard({ agendamento, finalizado }: AgendamentoCardProps) {
  const valorFormatado = formatarValor.format(agendamento.totalPrice || 0);

  const servicosFormatados = Array.isArray(agendamento.nomesDosServicos)
    ? agendamento.nomesDosServicos.join(', ')
    : agendamento.nomesDosServicos;

  return (
    <article
      className="
        overflow-hidden rounded-2xl
        border border-zinc-200 bg-white
        shadow-sm transition-all duration-200
        hover:shadow-md
      "
    >
      {/* STATUS DO AGENDAMENTO */}
      <div
        className={`
          flex items-center justify-between
          gap-2 border-b px-4 py-3
          ${
            finalizado
              ? 'border-green-100 bg-green-50 text-green-700'
              : 'border-amber-100 bg-amber-50 text-amber-800'
          }
        `}
      >
        <div className="flex items-center gap-2">
          {finalizado ? <CheckCircle size={18} /> : <Clock size={18} />}

          <span className="text-xs font-semibold sm:text-sm">
            {finalizado ? 'Atendimento finalizado' : 'Aguardando atendimento'}
          </span>
        </div>

        <CalendarCheck size={19} className="shrink-0" />
      </div>

      {/* INFORMAÇÕES DO AGENDAMENTO */}
      <div className="flex flex-col gap-4 p-4">
        {/* CLIENTE */}
        <div className="flex items-center gap-3">
          <div
            className="
              flex h-10 w-10 shrink-0
              items-center justify-center
              rounded-xl bg-zinc-100 text-zinc-600
            "
          >
            <User size={20} />
          </div>

          <div className="min-w-0">
            <p className="text-xs text-zinc-500">Cliente</p>

            <h3 className="break-words text-sm font-semibold text-zinc-800">
              {agendamento.clientName}
            </h3>
          </div>
        </div>

        {/* SERVIÇOS */}
        {servicosFormatados && (
          <div className="flex items-center gap-3">
            <div
              className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-xl bg-zinc-100 text-zinc-600
              "
            >
              <Scissors size={20} />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-zinc-500">Serviços</p>

              <p className="break-words text-sm font-semibold text-zinc-800">
                {servicosFormatados}
              </p>
            </div>
          </div>
        )}

        {/* DATA E HORÁRIO */}
        <div
          className="
            flex items-center gap-3
            rounded-xl border border-zinc-100
            bg-zinc-50 p-3
          "
        >
          <div
            className="
              flex h-10 w-10 shrink-0
              items-center justify-center
              rounded-xl bg-yellow-100 text-yellow-700
            "
          >
            <CalendarDays size={20} />
          </div>

          <div className="min-w-0">
            <p className="text-xs text-zinc-500">Data e horário</p>

            <p className="text-sm font-bold text-zinc-800">
              {formatarData(agendamento.scheduledAt)}
            </p>
          </div>
        </div>

        {/* VALOR TOTAL */}
        <div
          className="
            flex items-center justify-between
            gap-2 border-t border-zinc-100 pt-3
          "
        >
          <span className="text-sm font-medium text-zinc-500">Valor total</span>

          <span className="text-xl font-bold text-green-600">{valorFormatado}</span>
        </div>
      </div>
    </article>
  );
}

// Componente para listas vazias
function EmptyState({ finalizado }: { finalizado: boolean }) {
  return (
    <div
      className="
        flex flex-col items-center justify-center
        gap-3 rounded-2xl border border-dashed
        border-zinc-300 bg-white px-4 py-8
        text-center
      "
    >
      <div
        className="
          flex h-14 w-14 items-center justify-center
          rounded-full bg-zinc-100 text-zinc-400
        "
      >
        {finalizado ? <ClipboardCheck size={26} /> : <CalendarX size={26} />}
      </div>

      <h3 className="text-sm font-bold text-zinc-700">
        {finalizado ? 'Nenhum serviço finalizado' : 'Nenhum agendamento pendente'}
      </h3>

      <p className="max-w-xs text-xs leading-relaxed text-zinc-500">
        {finalizado
          ? 'Seus serviços concluídos aparecerão aqui.'
          : 'Quando você realizar um novo agendamento, ele aparecerá aqui.'}
      </p>
    </div>
  );
}

// COMPONENTE PRINCIPAL
export function Historico() {
  const { agendamentos, loading } = useAgendamentosHoook();

  const agendamentosPendentes = agendamentos?.filter((ag) => ag.status === Status.SCHEDULED) ?? [];

  const agendamentosFinalizados =
    agendamentos?.filter((ag) => ag.status === Status.COMPLETED) ?? [];

  // CARREGAMENTO
  if (loading) {
    return (
      <div
        role="status"
        className="
          flex min-h-[60vh] flex-col
          items-center justify-center
          gap-4 bg-zinc-50 p-6
        "
      >
        <div
          className="
            flex h-16 w-16 items-center justify-center
            rounded-2xl bg-yellow-100
          "
        >
          <LoaderCircle size={32} className="animate-spin text-yellow-600" />
        </div>

        <div className="text-center">
          <h2 className="text-sm font-bold text-zinc-800">Carregando agendamentos</h2>

          <p className="mt-1 text-xs text-zinc-500">Estamos buscando seu histórico...</p>
        </div>
      </div>
    );
  }
  //=================================
  return (
    <div
      className="
        flex min-h-screen w-full flex-col
        bg-zinc-50 px-3 py-4 text-zinc-900
        sm:px-6 sm:py-6
      "
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        {/* CABEÇALHO PRINCIPAL */}
        <header
          className="
            overflow-hidden rounded-2xl
            border-b-4 border-yellow-500
            bg-zinc-900 p-5 shadow-lg
            sm:p-6
          "
        >
          <div className="flex items-center gap-3">
            <div
              className="
                flex h-12 w-12 shrink-0
                items-center justify-center
                rounded-2xl bg-yellow-500
                text-zinc-900
                shadow-lg shadow-yellow-500/20
              "
            >
              <History size={26} />
            </div>

            <div className="min-w-0">
              <span
                className="
                  text-[10px] font-bold uppercase
                  tracking-[0.2em] text-yellow-400
                "
              >
                Fila Barber
              </span>

              <h1 className="text-lg font-bold text-white sm:text-2xl">Meus agendamentos</h1>

              <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
                Acompanhe seu histórico de serviços
              </p>
            </div>
          </div>

          {/* RESUMO DOS AGENDAMENTOS */}
          <div className="mt-5 grid grid-cols-2 gap-3">
            {/* PENDENTES */}
            <div
              className="
                rounded-xl border border-white/10
                bg-white/5 p-3 sm:p-4
              "
            >
              <div className="flex items-center gap-2">
                <Clock size={17} className="shrink-0 text-yellow-400" />

                <span className="text-xs text-zinc-300">Pendentes</span>
              </div>

              <p className="mt-2 text-3xl font-bold text-white">{agendamentosPendentes.length}</p>
            </div>

            {/* FINALIZADOS */}
            <div
              className="
                rounded-xl border border-white/10
                bg-white/5 p-3 sm:p-4
              "
            >
              <div className="flex items-center gap-2">
                <CheckCircle size={17} className="shrink-0 text-green-400" />

                <span className="text-xs text-zinc-300">Finalizados</span>
              </div>

              <p className="mt-2 text-3xl font-bold text-white">{agendamentosFinalizados.length}</p>
            </div>
          </div>
        </header>

        {/* AGENDAMENTOS PENDENTES */}
        <section className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div
              className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-xl bg-yellow-100
                text-yellow-700
              "
            >
              <CalendarClock size={21} />
            </div>

            <div>
              <h2 className="text-base font-bold text-zinc-800 sm:text-lg">
                Próximos agendamentos
              </h2>

              <p className="text-xs text-zinc-500">Serviços aguardando atendimento</p>
            </div>
          </div>

          {agendamentosPendentes.length === 0 ? (
            <EmptyState finalizado={false} />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {agendamentosPendentes.map((agendamento) => (
                <AgendamentoCard
                  key={String(agendamento._id)}
                  agendamento={agendamento}
                  finalizado={false}
                />
              ))}
            </div>
          )}
        </section>

        {/* DIVISÓRIA */}
        <div className="h-px w-full bg-zinc-200" />

        {/* AGENDAMENTOS FINALIZADOS */}
        <section className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div
              className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-xl bg-green-100
                text-green-700
              "
            >
              <ClipboardCheck size={21} />
            </div>

            <div>
              <h2 className="text-base font-bold text-zinc-800 sm:text-lg">Serviços finalizados</h2>

              <p className="text-xs text-zinc-500">Seu histórico de atendimentos</p>
            </div>
          </div>

          {agendamentosFinalizados.length === 0 ? (
            <EmptyState finalizado={true} />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {agendamentosFinalizados.map((agendamento) => (
                <AgendamentoCard
                  key={String(agendamento._id)}
                  agendamento={agendamento}
                  finalizado={true}
                />
              ))}
            </div>
          )}
        </section>

        {/* RODAPÉ */}
        <footer className="flex flex-col items-center gap-2 py-6">
          <Scissors size={22} className="text-yellow-600" />

          <p className="text-xs font-bold uppercase tracking-widest text-zinc-600">Fila Barber</p>

          <p className="text-[11px] text-zinc-400">Seu estilo, seu horário.</p>
        </footer>
      </div>
    </div>
  );
}
