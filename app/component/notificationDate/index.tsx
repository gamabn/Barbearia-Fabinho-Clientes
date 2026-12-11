'use client';

import { useAgendamentosHoook } from '../hook/useAgendamentos';
import { Status } from '@/app/api/types/status';
import { differenceInDays, differenceInHours, parseISO, isAfter, format } from 'date-fns';
import { useState, useEffect, useMemo } from 'react';
import { X, User, Scissors, BellRing, CalendarDays, Clock, CheckCircle } from 'lucide-react';
//import { FormatPart } from 'date-fns';

export function Notification({ children }: { children: React.ReactNode }) {
  const { agendamentos } = useAgendamentosHoook();
  const [active, setActive] = useState<boolean>(true);

  // 1. Filtra APENAS agendamentos confirmados cuja data é no futuro
  const notificacoesFuturas = useMemo(() => {
    if (!agendamentos || agendamentos.length === 0) return [];

    const agora = new Date();
    return agendamentos
      .filter((ag) => ag.status === Status.SCHEDULED)
      .filter((ag) => {
        const dataAgendamento =
          typeof ag.scheduledAt === 'string' ? parseISO(ag.scheduledAt) : ag.scheduledAt;
        return isAfter(dataAgendamento, agora);
      });
  }, [agendamentos]);

  // 2. Fecha automaticamente após 4 segundos somente se houver notificações
  useEffect(() => {
    if (active && notificacoesFuturas.length > 0) {
      const timer = setTimeout(() => {
        setActive(false);
      }, 6000);

      return () => clearTimeout(timer);
    }
  }, [active, notificacoesFuturas.length]);

  return (
    <div className="flex min-h-screen w-full flex-col">
      {/* Modal de notificações de agendamentos futuros */}
      {active && notificacoesFuturas.length > 0 && (
        <div
          className="
          fixed inset-0 z-50
          flex items-center justify-center
          bg-black/70 backdrop-blur-sm
          p-4
        "
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="notification-title"
            className="
            relative flex w-full max-w-md flex-col
            max-h-[90dvh]
            overflow-hidden rounded-3xl
            bg-white text-zinc-900
            shadow-2xl
          "
          >
            {/* CABEÇALHO */}
            <header
              className="
              relative flex items-center gap-3
              bg-zinc-900 p-5
              border-b-4 border-yellow-500
            "
            >
              {/* Ícone da notificação */}
              <div
                className="
                flex h-12 w-12 shrink-0
                items-center justify-center
                rounded-2xl bg-yellow-500
                text-zinc-900
                shadow-lg shadow-yellow-500/20
              "
              >
                <BellRing size={25} />
              </div>

              {/* Título */}
              <div className="flex flex-1 flex-col pr-7">
                <span
                  className="
                  text-[10px] font-bold uppercase
                  tracking-[0.2em] text-yellow-400
                "
                >
                  Fabinho Barbearia
                </span>

                <h2 id="notification-title" className="text-lg font-bold text-white sm:text-xl">
                  Seus agendamentos
                </h2>

                <p className="mt-1 text-xs text-zinc-400">
                  Você tem {notificacoesFuturas.length}{' '}
                  {notificacoesFuturas.length === 1 ? 'agendamento futuro' : 'agendamentos futuros'}
                </p>
              </div>

              {/* Botão fechar */}
              <button
                type="button"
                onClick={() => setActive(false)}
                className="
                absolute right-3 top-3
                flex h-8 w-8 items-center justify-center
                rounded-full bg-white/10
                text-zinc-300
                cursor-pointer transition-colors
                hover:bg-white/20 hover:text-white
              "
                title="Fechar aviso"
                aria-label="Fechar aviso"
              >
                <X size={18} />
              </button>
            </header>

            {/* LISTA DE AGENDAMENTOS */}
            <div
              className="
              min-h-0 flex-1
              space-y-4 overflow-y-auto
              overscroll-contain p-4
            "
            >
              {notificacoesFuturas.map((ag) => {
                const dataAgendamento =
                  typeof ag.scheduledAt === 'string' ? parseISO(ag.scheduledAt) : ag.scheduledAt;

                const agora = new Date();

                const diasFaltando = differenceInDays(dataAgendamento, agora);

                const horasFaltando = differenceInHours(dataAgendamento, agora);

                // Mensagem do lembrete
                let mensagem = '';

                if (diasFaltando > 0) {
                  mensagem =
                    diasFaltando === 1
                      ? 'Falta 1 dia para o seu serviço agendado.'
                      : `Faltam ${diasFaltando} dias para o seu serviço agendado.`;
                } else if (horasFaltando > 0) {
                  mensagem = `Seu serviço começa em ${horasFaltando} ${
                    horasFaltando === 1 ? 'hora' : 'horas'
                  }!`;
                } else {
                  mensagem = 'Seu serviço começará em menos de uma hora! Fique atento.';
                }

                // Formatação do preço
                const itemTotal = new Intl.NumberFormat('pt-BR', {
                  style: 'currency',
                  currency: 'BRL',
                }).format(ag.totalPrice || 0);

                // Formatação dos serviços
                const servicosFormatados = Array.isArray(ag.nomesDosServicos)
                  ? ag.nomesDosServicos.join(', ')
                  : ag.nomesDosServicos;

                // Formatação da data e horário
                const dataFormatada = format(dataAgendamento, 'dd/MM/yyyy');

                const horarioFormatado = format(dataAgendamento, 'HH:mm');

                const urgente = horasFaltando < 1;

                return (
                  <article
                    key={String(ag._id)}
                    className="
                    overflow-hidden rounded-2xl
                    border border-zinc-200
                    bg-white shadow-sm
                    transition-shadow hover:shadow-md
                  "
                  >
                    {/* MENSAGEM DO LEMBRETE */}
                    <div
                      className={`
                      flex items-center gap-2
                      border-b px-4 py-3
                      ${
                        urgente
                          ? 'border-red-100 bg-red-50 text-red-700'
                          : 'border-amber-100 bg-amber-50 text-amber-800'
                      }
                    `}
                    >
                      <Clock size={19} className="shrink-0" />

                      <p className="text-xs font-semibold leading-relaxed sm:text-sm">{mensagem}</p>
                    </div>

                    {/* INFORMAÇÕES DO AGENDAMENTO */}
                    <div className="flex flex-col gap-4 p-4">
                      {/* Cliente */}
                      <div className="flex items-center gap-3">
                        <div
                          className="
                          flex h-10 w-10 shrink-0
                          items-center justify-center
                          rounded-xl bg-zinc-100 text-zinc-600
                        "
                        >
                          <User size={19} />
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs text-zinc-500">Cliente</p>

                          <p className="break-words text-sm font-semibold text-zinc-800">
                            {ag.clientName}
                          </p>
                        </div>
                      </div>

                      {/* Serviços */}
                      {servicosFormatados && (
                        <div className="flex items-center gap-3">
                          <div
                            className="
                            flex h-10 w-10 shrink-0
                            items-center justify-center
                            rounded-xl bg-zinc-100 text-zinc-600
                          "
                          >
                            <Scissors size={19} />
                          </div>

                          <div className="min-w-0">
                            <p className="text-xs text-zinc-500">Serviço agendado</p>

                            <p className="break-words text-sm font-semibold text-zinc-800">
                              {servicosFormatados}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* DATA E HORÁRIO */}
                      <div className="grid grid-cols-2 gap-3">
                        {/* Data */}
                        <div
                          className="
                          rounded-xl border border-zinc-100
                          bg-zinc-50 p-3
                        "
                        >
                          <div className="mb-1 flex items-center gap-2">
                            <CalendarDays size={16} className="text-yellow-600" />

                            <span className="text-xs text-zinc-500">Data</span>
                          </div>

                          <p className="text-sm font-bold text-zinc-800">{dataFormatada}</p>
                        </div>

                        {/* Horário */}
                        <div
                          className="
                          rounded-xl border border-zinc-100
                          bg-zinc-50 p-3
                        "
                        >
                          <div className="mb-1 flex items-center gap-2">
                            <Clock size={16} className="text-yellow-600" />

                            <span className="text-xs text-zinc-500">Horário</span>
                          </div>

                          <p className="text-sm font-bold text-zinc-800">{horarioFormatado}</p>
                        </div>
                      </div>

                      {/* VALOR TOTAL */}
                      <div
                        className="
                        flex items-center justify-between
                        border-t border-zinc-100 pt-3
                      "
                      >
                        <span className="text-sm text-zinc-500">Valor do serviço</span>

                        <span className="text-xl font-bold text-green-600">{itemTotal}</span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* RODAPÉ DO MODAL */}
            <footer
              className="
              shrink-0 border-t border-zinc-100
              bg-white p-4
            "
            >
              <button
                type="button"
                onClick={() => setActive(false)}
                className="
                flex w-full items-center justify-center gap-2
                rounded-xl bg-yellow-500
                px-4 py-3.5
                text-sm font-bold text-zinc-900
                shadow-md shadow-yellow-500/20
                cursor-pointer transition-all duration-200
                hover:bg-yellow-400
                active:scale-[0.98]
              "
              >
                <CheckCircle size={19} />
                Entendi, obrigado!
              </button>

              <p
                className="
                mt-3 text-center
                text-[11px] text-zinc-400
              "
              >
                Fila Barber — Seu estilo, seu horário.
              </p>
            </footer>
          </div>
        </div>
      )}

      {/* Conteúdo principal do sistema */}
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
