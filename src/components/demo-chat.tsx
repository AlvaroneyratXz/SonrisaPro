import { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  BookmarkCheck,
  CalendarCheck2,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Plus,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { getDemoReply, quickQuestions, services } from '@/lib/demo-assistant';

type Message = { role: 'assistant' | 'user'; text: string };
type BookingSyncStatus = 'CREADA' | 'MODIFICADA' | 'CANCELADA';
type BookingMode = 'new' | 'reschedule-same' | 'reschedule-service';

type CalendarSlotInfo = {
  value: string; // YYYY-MM-DD
  dayNum: number;
  weekdayShort: string;
  monthShort: string;
  label: string; // ej: "jue, 31 dic."
  status: 'open' | 'reduced' | 'blocked';
  reason?: string;
  shortReason?: string;
  times: string[];
};

type ConfirmedBooking = {
  ticketCode: string;
  estimatedWait: string;
  patientName: string;
  phone: string;
  queueAhead: number;
  service: string;
  dayValue: string;
  dayLabel: string;
  time: string;
  calendarUrl: string;
  status: BookingSyncStatus;
  whatsappEventLabel: string;
};

const HOLIDAYS_PE: Record<string, { reason: string; shortReason: string }> = {
  '12-25': { reason: 'Cerrado por feriado: Navidad', shortReason: 'Navidad' },
  '01-01': { reason: 'Cerrado por feriado: Año Nuevo', shortReason: 'Año Nuevo' },
  '05-01': { reason: 'Cerrado por feriado: Día del Trabajo', shortReason: 'Trabajo' },
  '06-29': { reason: 'Cerrado por feriado: San Pedro y San Pablo', shortReason: 'Feriado' },
  '07-28': { reason: 'Cerrado por feriado: Fiestas Patrias', shortReason: 'F. Patrias' },
  '07-29': { reason: 'Cerrado por feriado: Fiestas Patrias', shortReason: 'F. Patrias' },
  '08-30': { reason: 'Cerrado por feriado: Santa Rosa de Lima', shortReason: 'Sta. Rosa' },
  '10-08': { reason: 'Cerrado por feriado: Combate de Angamos', shortReason: 'Angamos' },
  '11-01': { reason: 'Cerrado por feriado: Todos los Santos', shortReason: 'Feriado' },
  '12-08': { reason: 'Cerrado por feriado: Inmaculada Concepción', shortReason: 'Feriado' },
};

const REDUCED_DATES: Record<string, { reason: string; shortReason: string; times: string[] }> = {
  '12-24': {
    reason: 'Solo atendemos hasta la 1:00 PM por víspera de Navidad',
    shortReason: 'Hasta 1 PM',
    times: ['09:00 AM', '11:00 AM'],
  },
  '12-31': {
    reason: 'Solo atendemos hasta la 1:00 PM por víspera de Año Nuevo',
    shortReason: 'Hasta 1 PM',
    times: ['09:00 AM', '11:00 AM'],
  },
};

const NORMAL_TIMES = ['09:00 AM', '11:00 AM', '04:00 PM', '06:00 PM'];
const SATURDAY_TIMES = ['09:00 AM', '11:00 AM'];

function buildMonthCalendarDays(year: number, monthIndex: number, minDate: Date): CalendarSlotInfo[] {
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const minDayStart = new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate());
  const result: CalendarSlotInfo[] = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, monthIndex, day, 12, 0, 0, 0);
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const mmdd = `${mm}-${dd}`;
    const value = `${year}-${mm}-${dd}`;
    const dayOfWeek = d.getDay();

    const weekdayShort = d.toLocaleDateString('es-PE', { weekday: 'short' }).replace('.', '');
    const monthShort = d.toLocaleDateString('es-PE', { month: 'short' }).replace('.', '');
    const label = `${weekdayShort}, ${d.getDate()} ${monthShort}.`;

    const dayStart = new Date(year, monthIndex, day, 0, 0, 0, 0);
    const isPast = dayStart < minDayStart;

    if (isPast) {
      result.push({
        value,
        dayNum: d.getDate(),
        weekdayShort,
        monthShort,
        label,
        status: 'blocked',
        reason: 'Fecha pasada: no disponible para nuevas reservas',
        shortReason: 'Pasado',
        times: [],
      });
    } else if (HOLIDAYS_PE[mmdd]) {
      result.push({
        value,
        dayNum: d.getDate(),
        weekdayShort,
        monthShort,
        label,
        status: 'blocked',
        reason: HOLIDAYS_PE[mmdd].reason,
        shortReason: HOLIDAYS_PE[mmdd].shortReason,
        times: [],
      });
    } else if (dayOfWeek === 0) {
      result.push({
        value,
        dayNum: d.getDate(),
        weekdayShort,
        monthShort,
        label,
        status: 'blocked',
        reason: 'Cerrado los domingos (día de descanso del equipo)',
        shortReason: 'Domingo',
        times: [],
      });
    } else if (REDUCED_DATES[mmdd]) {
      result.push({
        value,
        dayNum: d.getDate(),
        weekdayShort,
        monthShort,
        label,
        status: 'reduced',
        reason: REDUCED_DATES[mmdd].reason,
        shortReason: REDUCED_DATES[mmdd].shortReason,
        times: REDUCED_DATES[mmdd].times,
      });
    } else if (dayOfWeek === 6) {
      result.push({
        value,
        dayNum: d.getDate(),
        weekdayShort,
        monthShort,
        label,
        status: 'reduced',
        reason: 'Los sábados solo atendemos hasta la 1:00 PM (turno mañana)',
        shortReason: 'Hasta 1 PM',
        times: SATURDAY_TIMES,
      });
    } else {
      result.push({
        value,
        dayNum: d.getDate(),
        weekdayShort,
        monthShort,
        label,
        status: 'open',
        times: NORMAL_TIMES,
      });
    }
  }

  return result;
}

function formatGoogleUtcDate(date: Date) {
  if (Number.isNaN(date.getTime())) {
    return '20260101T140000Z';
  }
  return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
}

function getSimulatedQueueAhead(dayValue: string, timeLabel: string) {
  const seed = `${dayValue}-${timeLabel}`.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return seed % 4;
}

function getEstimatedWaitLabel(queueAhead: number) {
  if (queueAhead === 0) return 'Atención inmediata (~0 min)';
  const min = queueAhead * 12;
  const max = queueAhead * 20;
  return `Espera estimada: ~${min}–${max} min`;
}

function buildTicketCode(dayValue: string, timeLabel: string, indexOffset = 0) {
  const digits = `${dayValue}-${timeLabel}`.replace(/\D/g, '').slice(-4).padStart(4, '0');
  const suffix = indexOffset > 0 ? `-${indexOffset + 1}` : '';
  return `DEMO-${digits}${suffix}`;
}

function formatBookingSummary(b: ConfirmedBooking) {
  const queueLabel = b.queueAhead === 0 ? '0 antes' : `${b.queueAhead} antes (${b.estimatedWait})`;
  return `[${b.status}] #${b.ticketCode} · ${b.patientName} (${b.phone}) · ${b.service} · ${b.dayLabel} ${b.time} · ${queueLabel}`;
}

function buildWhatsAppUrl(b: ConfirmedBooking) {
  const actionText =
    b.status === 'CREADA'
      ? 'Confirmación de turno (demo)'
      : b.status === 'MODIFICADA'
        ? 'Reprogramación de turno (demo)'
        : 'Cancelación de turno (demo)';

  const lines = [
    `${actionText} — Sonrisa Pro Studio`,
    `Código: #${b.ticketCode}`,
    `Paciente: ${b.patientName} (${b.phone})`,
    `Servicio: ${b.service}`,
    `Horario: ${b.dayLabel} · ${b.time}`,
    `Fila previa: ${b.queueAhead} (${b.estimatedWait})`,
  ];

  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
}

function buildGoogleCalendarUrl(dayValue: string, timeLabel: string, serviceName: string, patientName: string) {
  const [year, month, day] = dayValue.split('-').map(Number);
  const match = timeLabel.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  let hours = 9;
  let minutes = 0;

  if (match) {
    const [, hourStr, minuteStr, period] = match;
    if (hourStr && minuteStr && period) {
      hours = Number(hourStr) % 12;
      minutes = Number(minuteStr);
      if (period.toUpperCase() === 'PM') hours += 12;
    }
  }

  const localStart = new Date(year || 2026, (month || 1) - 1, day || 1, hours, minutes, 0);
  const localEnd = new Date(localStart.getTime() + 45 * 60 * 1000);

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${serviceName} — Sonrisa Pro Studio (Demo)`,
    dates: `${formatGoogleUtcDate(localStart)}/${formatGoogleUtcDate(localEnd)}`,
    details: `Paciente (demo): ${patientName}. Recordatorio sugerido: 30 minutos antes.`,
    location: 'Av. Primavera, Santiago de Surco, Lima (Referencia demo)',
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function DemoChat({
  open,
  onOpenChange,
  request,
  onBookingConfirmed,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  request: { message: string } | null;
  onBookingConfirmed?: (booking: ConfirmedBooking | null) => void;
}) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', text: '¡Hola! Soy el asistente virtual de Sonrisa Pro Studio. ¿En qué te puedo ayudar hoy?' },
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [booking, setBooking] = useState(false);
  const [bookingMode, setBookingMode] = useState<BookingMode>('new');
  const [targetTicketCode, setTargetTicketCode] = useState<string | null>(null);
  const [rescheduleChoiceOpen, setRescheduleChoiceOpen] = useState(false);

  const now = new Date();
  const [calMonth, setCalMonth] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [dayNotice, setDayNotice] = useState<string | null>(null);

  const [service, setService] = useState('');
  const [dayItem, setDayItem] = useState<CalendarSlotInfo | null>(null);
  const [time, setTime] = useState('');
  const [patientName, setPatientName] = useState('');
  const [phone, setPhone] = useState('');
  const [sessionId, setSessionId] = useState('');

  const [bookings, setBookings] = useState<ConfirmedBooking[]>([]);
  const [activeTicketCode, setActiveTicketCode] = useState<string | null>(null);
  const [cancelledBookings, setCancelledBookings] = useState<ConfirmedBooking[]>([]);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [hasPostBookingReply, setHasPostBookingReply] = useState(false);
  const [autoOpenWhatsApp, setAutoOpenWhatsApp] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const ticketRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const choiceRef = useRef<HTMLDivElement>(null);
  const bookingPanelRef = useRef<HTMLDivElement>(null);
  const dayNoticeRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastRequestRef = useRef<{ message: string } | null>(null);

  useEffect(() => {
    setSessionId(crypto.randomUUID());
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    function onEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onOpenChange(false);
        launcherRef.current?.focus();
      }
    }
    document.addEventListener('keydown', onEscape);
    return () => document.removeEventListener('keydown', onEscape);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) return;
    if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);

    scrollTimerRef.current = setTimeout(() => {
      if (dayNotice) {
        dayNoticeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        return;
      }
      if (rescheduleChoiceOpen) {
        choiceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        return;
      }
      if (booking) {
        bookingPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        return;
      }
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 50);
  }, [messages, typing, booking, service, dayItem, dayNotice, time, bookings, hasPostBookingReply, rescheduleChoiceOpen, open]);

  useEffect(() => {
    if (!request || request === lastRequestRef.current) return;
    lastRequestRef.current = request;
    send(request.message);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request]);

  function close() {
    onOpenChange(false);
    launcherRef.current?.focus();
  }

  function jumpToBooking(code?: string) {
    const target = code || activeTicketCode || bookings[bookings.length - 1]?.ticketCode;
    if (!target) return;
    ticketRefs.current[target]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function triggerWhatsAppSync(updated: ConfirmedBooking) {
    if (!autoOpenWhatsApp) return;
    try {
      window.open(buildWhatsAppUrl(updated), '_blank', 'noopener,noreferrer');
    } catch {
      // Ignorado si el navegador bloquea ventanas emergentes
    }
  }

  function send(message: string) {
    const clean = message.trim();
    if (!clean || typing) return;

    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    setMessages(prev => [...prev, { role: 'user', text: clean }]);
    setInput('');
    setTyping(true);
    setBooking(false);
    setRescheduleChoiceOpen(false);
    const payload = { sessionId, message: clean };

    timeoutRef.current = setTimeout(() => {
      const reply = getDemoReply(payload.message);
      setMessages(prev => [...prev, { role: 'assistant', text: reply.text }]);
      setTyping(false);
      setBooking(reply.booking);
      setBookingMode('new');
      setTargetTicketCode(null);
      setService('');
      setDayItem(null);
      setDayNotice(null);
      setTime('');
      if (bookings.length > 0) setHasPostBookingReply(true);
    }, 900);
  }

  function openRescheduleMenu(item: ConfirmedBooking) {
    setTargetTicketCode(item.ticketCode);
    setActiveTicketCode(item.ticketCode);
    setBooking(false);
    setDayNotice(null);
    setRescheduleChoiceOpen(true);
  }

  function startRescheduleSameService(item: ConfirmedBooking) {
    setBookingMode('reschedule-same');
    setTargetTicketCode(item.ticketCode);
    setService(item.service);
    setPatientName(item.patientName);
    setPhone(item.phone);
    setDayItem(null);
    setDayNotice(null);
    setTime('');
    setRescheduleChoiceOpen(false);
    setBooking(true);
    setHasPostBookingReply(true);
    setMessages(prev => [
      ...prev,
      {
        role: 'assistant',
        text: `Reagendando #${item.ticketCode} (${item.service}) para otro día u hora. Al confirmar se actualizará el cuadro y el mensaje de WhatsApp.`,
      },
    ]);
  }

  function startRescheduleOtherService(item: ConfirmedBooking) {
    setBookingMode('reschedule-service');
    setTargetTicketCode(item.ticketCode);
    setService('');
    setPatientName(item.patientName);
    setPhone(item.phone);
    setDayItem(null);
    setDayNotice(null);
    setTime('');
    setRescheduleChoiceOpen(false);
    setBooking(true);
    setHasPostBookingReply(true);
    setMessages(prev => [
      ...prev,
      {
        role: 'assistant',
        text: `Cambiando el servicio del turno #${item.ticketCode}. Elige el nuevo servicio, día y hora.`,
      },
    ]);
  }

  function startAdditionalBooking(baseItem?: ConfirmedBooking) {
    setBookingMode('new');
    setTargetTicketCode(null);
    setService('');
    setPatientName(baseItem?.patientName || patientName);
    setPhone(baseItem?.phone || phone);
    setDayItem(null);
    setDayNotice(null);
    setTime('');
    setRescheduleChoiceOpen(false);
    setBooking(true);
    setHasPostBookingReply(true);
    setMessages(prev => [
      ...prev,
      {
        role: 'assistant',
        text: 'Perfecto, generaremos un cuadro de reserva adicional sin borrar tus turnos anteriores.',
      },
    ]);
  }

  function confirm() {
    const fallback = bookings.find(b => b.ticketCode === targetTicketCode) || bookings[bookings.length - 1];
    const cleanName = (patientName || fallback?.patientName || '').trim();
    const cleanPhone = (phone || fallback?.phone || '').trim();
    const phoneDigits = cleanPhone.replace(/\D/g, '');
    if (!service || !dayItem || !time || !cleanName || phoneDigits.length < 6) return;

    const isReschedule =
      (bookingMode === 'reschedule-same' || bookingMode === 'reschedule-service') && Boolean(targetTicketCode);

    const queueAhead = getSimulatedQueueAhead(dayItem.value, time);
    const estimatedWait = getEstimatedWaitLabel(queueAhead);
    const calendarUrl = buildGoogleCalendarUrl(dayItem.value, time, service, cleanName);

    if (isReschedule && targetTicketCode) {
      const updated: ConfirmedBooking = {
        ticketCode: targetTicketCode,
        estimatedWait,
        patientName: cleanName,
        phone: cleanPhone,
        queueAhead,
        service,
        dayValue: dayItem.value,
        dayLabel: dayItem.label,
        time,
        calendarUrl,
        status: 'MODIFICADA',
        whatsappEventLabel: 'WhatsApp sincronizado: modificación lista',
      };

      setBookings(prev => prev.map(b => (b.ticketCode === targetTicketCode ? updated : b)));
      setActiveTicketCode(targetTicketCode);
      setBooking(false);
      setBookingMode('new');
      setTargetTicketCode(null);
      setDayNotice(null);
      setHasPostBookingReply(false);
      onBookingConfirmed?.(updated);
      triggerWhatsAppSync(updated);

      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: `↻ ¡Gracias por actualizar tu reserva! Turno #${updated.ticketCode} cambiado a ${service} · ${dayItem.label} · ${time}. Cambio reflejado en su cuadro y para WhatsApp (demo).`,
        },
      ]);
      return;
    }

    const existingCodes = new Set(bookings.map(b => b.ticketCode));
    let ticketCode = buildTicketCode(dayItem.value, time, bookings.length);
    let offset = bookings.length + 1;
    while (existingCodes.has(ticketCode)) {
      ticketCode = buildTicketCode(dayItem.value, time, offset++);
    }

    const created: ConfirmedBooking = {
      ticketCode,
      estimatedWait,
      patientName: cleanName,
      phone: cleanPhone,
      queueAhead,
      service,
      dayValue: dayItem.value,
      dayLabel: dayItem.label,
      time,
      calendarUrl,
      status: 'CREADA',
      whatsappEventLabel: 'WhatsApp sincronizado: envío listo',
    };

    setBookings(prev => [...prev, created]);
    setActiveTicketCode(created.ticketCode);
    setBooking(false);
    setBookingMode('new');
    setTargetTicketCode(null);
    setDayNotice(null);
    setHasPostBookingReply(false);
    onBookingConfirmed?.(created);
    triggerWhatsAppSync(created);

    const queueText =
      queueAhead === 0
        ? 'No hay personas antes de tu atención (turno simulado).'
        : `Hay ${queueAhead} ${queueAhead === 1 ? 'persona' : 'personas'} antes de tu atención (${estimatedWait.toLowerCase()}).`;

    setMessages(prev => [
      ...prev,
      {
        role: 'assistant',
        text: `✓ ¡Gracias por tu reserva! Turno #${ticketCode} registrado para ${cleanName} (${cleanPhone}): ${service} · ${dayItem.label} a las ${time}. ${queueText} Recordatorio de Google Calendar opcional y resumen listo para WhatsApp.`,
      },
    ]);
  }

  function cancelBooking(ticketCode: string) {
    const found = bookings.find(b => b.ticketCode === ticketCode);
    if (!found) return;

    const cancelled: ConfirmedBooking = {
      ...found,
      status: 'CANCELADA',
      whatsappEventLabel: 'WhatsApp sincronizado: cancelación lista',
    };

    const remaining = bookings.filter(b => b.ticketCode !== ticketCode);
    setBookings(remaining);
    setCancelledBookings(prev => [cancelled, ...prev.filter(c => c.ticketCode !== ticketCode)]);
    setActiveTicketCode(remaining[remaining.length - 1]?.ticketCode ?? null);
    if (targetTicketCode === ticketCode) {
      setRescheduleChoiceOpen(false);
      setBooking(false);
      setTargetTicketCode(null);
      setDayNotice(null);
    }
    onBookingConfirmed?.(remaining[remaining.length - 1] ?? null);
    triggerWhatsAppSync(cancelled);

    setMessages(prev => [
      ...prev,
      {
        role: 'assistant',
        text: `✕ Turno #${cancelled.ticketCode} cancelado en la demo. Aviso de cancelación preparado para WhatsApp.`,
      },
    ]);
  }

  const monthDays = buildMonthCalendarDays(calMonth.year, calMonth.month, new Date());
  const monthTitle = new Date(calMonth.year, calMonth.month, 1).toLocaleDateString('es-PE', {
    month: 'long',
    year: 'numeric',
  });

  const fallbackBooking = bookings.find(b => b.ticketCode === targetTicketCode) || bookings[bookings.length - 1];
  const rawPhone = (phone || fallbackBooking?.phone || '').trim();
  const phoneDigits = rawPhone.replace(/\D/g, '');
  const canConfirm = Boolean(
    service &&
      dayItem &&
      time &&
      (patientName || fallbackBooking?.patientName || '').trim() &&
      phoneDigits.length >= 6,
  );
  const lastUserMessage = [...messages].reverse().find(m => m.role === 'user');
  const lastAssistantMessage = [...messages].reverse().find(m => m.role === 'assistant');
  const jumpBooking = bookings.find(b => b.ticketCode === activeTicketCode) || bookings[bookings.length - 1];
  const choiceBooking = bookings.find(b => b.ticketCode === targetTicketCode) || jumpBooking;

  return (
    <>
      {open && (
        <section className="chat-window" aria-label="Asistente virtual de Sonrisa Pro Studio">
          <header className="chat-header">
            <span className="chat-avatar">
              <img src="/logo-sonrisa.png" alt="Logo Sonrisa Pro Studio" />
            </span>
            <div>
              <strong>Tu asistente de sonrisa</strong>
              <span>
                <i className="status-dot" /> Disponible las 24 horas
              </span>
            </div>
            <button type="button" className="icon-button" onClick={close} aria-label="Cerrar chat">
              <X size={20} />
            </button>
          </header>

          <div className="chat-demo-label">
            <Sparkles size={12} /> Demo interactiva · Respuestas simuladas
          </div>

          {jumpBooking && (
            <div className="booking-jump-bar">
              <button type="button" onClick={() => jumpToBooking(jumpBooking.ticketCode)}>
                <BookmarkCheck size={13} />
                Ir a mi reserva #{jumpBooking.ticketCode} ({bookings.length}{' '}
                {bookings.length === 1 ? 'activa' : 'activas'})
              </button>
            </div>
          )}

          <div className="chat-messages" ref={scrollRef} role="log" aria-live="polite" aria-label="Conversación">
            {messages.map((message, index) => (
              <div key={index} className={`chat-message ${message.role}`}>
                {message.text}
              </div>
            ))}

            {typing && (
              <div className="chat-message assistant typing" aria-label="El asistente está escribiendo">
                <span />
                <span />
                <span />
                <small>Escribiendo…</small>
              </div>
            )}

            {bookings.map(item => {
              const waUrl = buildWhatsAppUrl(item);
              return (
                <div
                  key={item.ticketCode}
                  ref={el => {
                    ticketRefs.current[item.ticketCode] = el;
                  }}
                  className="booking-panel confirmed-card demo-ticket"
                >
                  <div className="demo-ticket__top">
                    <div className="booking-title">
                      <CalendarCheck2 size={16} />
                      <strong>Turno agendado en demo</strong>
                    </div>
                    <span className="demo-ticket__code">
                      #{item.ticketCode} · {item.status}
                    </span>
                  </div>

                  <div className="demo-ticket__meta">
                    <div>
                      <small>Paciente (muestra)</small>
                      <strong>{item.patientName}</strong>
                      <span>{item.phone}</span>
                    </div>
                    <div>
                      <small>Horario</small>
                      <strong>{item.dayLabel}</strong>
                      <span>{item.time}</span>
                    </div>
                  </div>

                  <div className="demo-ticket__service">{item.service}</div>

                  <div className="demo-queue-visual" aria-label="Fila simulada antes de tu atención">
                    <div className="demo-queue-visual__header">
                      <span>
                        <Users size={13} /> Fila previa (simulada)
                      </span>
                      <strong>{item.queueAhead === 0 ? '0 antes' : `${item.queueAhead} antes`}</strong>
                    </div>
                    <div className="demo-queue-track">
                      {Array.from({ length: item.queueAhead }).map((_, i) => (
                        <span key={i} className="demo-queue-pill is-waiting">
                          Turno {i + 1}
                        </span>
                      ))}
                      <span className="demo-queue-pill is-you">Tú · {item.time}</span>
                      <span className="demo-queue-pill is-next">Siguiente</span>
                    </div>
                    <small className="demo-ticket__wait">{item.estimatedWait}</small>
                  </div>

                  <small className="demo-ticket__sync">{item.whatsappEventLabel}</small>
                  <small className="demo-ticket__note">
                    {item.status === 'MODIFICADA'
                      ? '¡Gracias por actualizar tu reserva! Te esperamos en tu nuevo horario.'
                      : '¡Gracias por tu reserva! Te esperamos en el horario indicado.'}
                  </small>

                  <div className="demo-ticket__actions">
                    <a className="demo-btn demo-btn--accent" href={waUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink size={13} />{' '}
                      {item.status === 'MODIFICADA' ? 'Enviar cambio a WhatsApp' : 'Enviar a WhatsApp'}
                    </a>
                    <a className="demo-btn" href={item.calendarUrl} target="_blank" rel="noopener noreferrer">
                      Recordatorio Calendar
                    </a>
                  </div>

                  <label className="demo-wa-toggle">
                    <input
                      type="checkbox"
                      checked={autoOpenWhatsApp}
                      onChange={e => setAutoOpenWhatsApp(e.target.checked)}
                    />
                    <span>Intentar abrir WhatsApp al confirmar, cambiar o cancelar</span>
                  </label>

                  <div className="demo-ticket__tools">
                    <button
                      type="button"
                      className="demo-link-btn"
                      onClick={async () => {
                        try {
                          await navigator.clipboard?.writeText(formatBookingSummary(item));
                          setCopiedCode(item.ticketCode);
                          setTimeout(() => setCopiedCode(null), 1500);
                        } catch {
                          setCopiedCode(null);
                        }
                      }}
                    >
                      {copiedCode === item.ticketCode ? '¡Copiado!' : 'Copiar resumen'}
                    </button>
                    <div className="demo-ticket__manage">
                      <button type="button" className="demo-link-btn" onClick={() => startAdditionalBooking(item)}>
                        <Plus size={12} /> Otra reserva
                      </button>
                      <button type="button" className="demo-link-btn" onClick={() => openRescheduleMenu(item)}>
                        Reagendar
                      </button>
                      <button
                        type="button"
                        className="demo-link-btn is-danger"
                        onClick={() => cancelBooking(item.ticketCode)}
                      >
                        Cancelar turno
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {rescheduleChoiceOpen && choiceBooking && (
              <div ref={choiceRef} className="booking-panel">
                <div className="booking-title">
                  <CalendarDays size={16} />
                  <strong>¿Qué deseas hacer con #{choiceBooking.ticketCode}?</strong>
                </div>
                <p className="booking-summary">
                  Turno actual: {choiceBooking.service} · {choiceBooking.dayLabel} · {choiceBooking.time}
                </p>
                <button type="button" onClick={() => startRescheduleSameService(choiceBooking)}>
                  Reagendar para otro día / hora (mismo servicio)
                  <span>Actualizar</span>
                </button>
                <button type="button" onClick={() => startRescheduleOtherService(choiceBooking)}>
                  Reagendar cambiando de servicio
                  <span>Actualizar</span>
                </button>
                <button type="button" onClick={() => startAdditionalBooking(choiceBooking)}>
                  Reservar otro servicio adicional
                  <span>+ Nuevo cuadro</span>
                </button>
                <button type="button" className="booking-back" onClick={() => setRescheduleChoiceOpen(false)}>
                  Cerrar opciones
                </button>
              </div>
            )}

            {booking && (
              <div ref={bookingPanelRef} className="booking-panel">
                <div className="booking-title">
                  <CalendarDays size={16} />
                  <strong>
                    {bookingMode === 'reschedule-same'
                      ? `Reagendar #${targetTicketCode}`
                      : bookingMode === 'reschedule-service'
                        ? `Cambiar servicio #${targetTicketCode}`
                        : 'Agenda de demostración'}
                  </strong>
                </div>

                {!service ? (
                  <>
                    <p>1. Elige tu servicio</p>
                    {services.map(item => (
                      <button type="button" key={item.id} onClick={() => setService(item.name)}>
                        {item.name}
                        <span>{item.price}</span>
                      </button>
                    ))}
                  </>
                ) : !dayItem ? (
                  <>
                    {bookingMode !== 'reschedule-same' && (
                      <button type="button" className="booking-back" onClick={() => setService('')}>
                        <ChevronLeft size={14} /> Cambiar servicio
                      </button>
                    )}
                    <p>2. Elige un día · {service}</p>

                    <div className="mini-cal-nav">
                      <button
                        type="button"
                        aria-label="Mes anterior"
                        onClick={() => {
                          setDayNotice(null);
                          setCalMonth(prev =>
                            prev.month === 0
                              ? { year: prev.year - 1, month: 11 }
                              : { year: prev.year, month: prev.month - 1 },
                          );
                        }}
                      >
                        <ChevronLeft size={14} />
                      </button>
                      <strong>{monthTitle}</strong>
                      <button
                        type="button"
                        aria-label="Mes siguiente"
                        onClick={() => {
                          setDayNotice(null);
                          setCalMonth(prev =>
                            prev.month === 11
                              ? { year: prev.year + 1, month: 0 }
                              : { year: prev.year, month: prev.month + 1 },
                          );
                        }}
                      >
                        <ChevronRight size={14} />
                      </button>
                    </div>

                    <div className="mini-cal-grid">
                      {monthDays.map(item => (
                        <button
                          type="button"
                          key={item.value}
                          aria-disabled={item.status === 'blocked'}
                          title={item.reason || 'Horario normal'}
                          className={`mini-cal-day is-${item.status}`}
                          onClick={() => {
                            if (item.status === 'blocked') {
                              setDayNotice(`${item.label}: ${item.reason}`);
                              return;
                            }
                            setDayNotice(null);
                            setDayItem(item);
                          }}
                        >
                          <span className="mini-cal-weekday">{item.weekdayShort}</span>
                          <strong>{item.dayNum}</strong>
                          {item.shortReason ? (
                            <span className="mini-cal-reason">{item.shortReason}</span>
                          ) : (
                            <span className="mini-cal-month">{item.monthShort}</span>
                          )}
                          {item.status !== 'open' && <span className="mini-cal-dot" />}
                        </button>
                      ))}
                    </div>

                    {dayNotice && (
                      <div ref={dayNoticeRef} className="mini-cal-notice" role="status">
                        {dayNotice}
                      </div>
                    )}

                    <div className="mini-cal-legend">
                      <span><i className="is-open" /> Disponible</span>
                      <span><i className="is-reduced" /> Horario reducido</span>
                      <span><i className="is-blocked" /> Feriado / cerrado</span>
                    </div>
                    <small>Toca un día bloqueado o con horario reducido para ver el motivo exacto.</small>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="booking-back"
                      onClick={() => {
                        setDayItem(null);
                        setTime('');
                      }}
                    >
                      <ChevronLeft size={14} /> Cambiar día
                    </button>
                    <p>3. Elige una hora de muestra · {dayItem.label}</p>
                    {dayItem.reason && (
                      <div className="mini-cal-notice is-reduced">{dayItem.reason}</div>
                    )}
                    <div className="booking-options">
                      {dayItem.times.map(item => (
                        <button
                          type="button"
                          className={time === item ? 'selected' : ''}
                          key={item}
                          onClick={() => setTime(item)}
                        >
                          {item}
                        </button>
                      ))}
                    </div>

                    {time && (
                      <div className="booking-fields">
                        <p>4. Tus datos de muestra (no se guardan)</p>
                        <input
                          type="text"
                          placeholder="Tu nombre"
                          value={patientName}
                          onChange={e => setPatientName(e.target.value)}
                        />
                        <input
                          type="tel"
                          placeholder="Número de celular (ej. 999 000 111)"
                          value={phone}
                          onChange={e => setPhone(e.target.value)}
                        />
                        {rawPhone.length > 0 && phoneDigits.length < 6 && (
                          <small className="booking-field-error">Ingresa al menos 6 dígitos de contacto.</small>
                        )}
                        <button
                          type="button"
                          className="booking-back"
                          onClick={() => {
                            setPatientName('Paciente Demo');
                            setPhone('999 000 111');
                          }}
                        >
                          Usar datos de muestra
                        </button>
                        <small className="booking-queue-hint">
                          <Users size={13} />{' '}
                          {getSimulatedQueueAhead(dayItem.value, time) === 0
                            ? '0 personas antes de tu atención en este horario'
                            : `${getSimulatedQueueAhead(dayItem.value, time)} persona(s) antes · ${getEstimatedWaitLabel(getSimulatedQueueAhead(dayItem.value, time))}`}
                        </small>
                      </div>
                    )}

                    <p className="booking-summary">
                      {service}
                      <br />
                      {dayItem.label} {time && `· ${time}`}
                    </p>
                    <button
                      type="button"
                      className="button primary confirm-button"
                      disabled={!canConfirm}
                      onClick={confirm}
                    >
                      <Check size={16} />{' '}
                      {bookingMode === 'new' ? 'Confirmar cita de prueba' : 'Guardar cambio de turno'}
                    </button>
                  </>
                )}

                <small>Horarios y fila simulados. No se crea una reserva real.</small>
              </div>
            )}

            {cancelledBookings.slice(0, 2).map(item => (
              <div key={`cancelled-${item.ticketCode}`} className="booking-panel live-reply-box">
                <small className="live-reply-label">Turno #{item.ticketCode} · CANCELADA</small>
                <p className="live-reply-a">
                  {item.service} · {item.dayLabel} · {item.time}
                </p>
                <div className="demo-ticket__actions">
                  <a
                    className="demo-btn"
                    href={buildWhatsAppUrl(item)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Enviar cancelación a WhatsApp
                  </a>
                  <button
                    type="button"
                    className="demo-btn demo-btn--accent"
                    onClick={() => startAdditionalBooking(item)}
                  >
                    Reservar de nuevo
                  </button>
                </div>
              </div>
            ))}

            {bookings.length > 0 && hasPostBookingReply && lastUserMessage && lastAssistantMessage && (
              <div className="booking-panel live-reply-box" aria-live="polite">
                <small className="live-reply-label">Última respuesta</small>
                <p className="live-reply-q">Tú: {lastUserMessage.text}</p>
                <p className="live-reply-a">{lastAssistantMessage.text}</p>
              </div>
            )}

            <div ref={endRef} />
          </div>

          <div className="chat-bottom">
            <div className="quick-questions">
              {quickQuestions.map(question => (
                <button type="button" key={question} disabled={typing} onClick={() => send(question)}>
                  {question}
                </button>
              ))}
            </div>
            <form
              onSubmit={event => {
                event.preventDefault();
                send(input);
              }}
            >
              <input
                ref={inputRef}
                aria-label="Escribe tu mensaje"
                placeholder="Escribe tu mensaje…"
                maxLength={500}
                value={input}
                onChange={event => setInput(event.target.value)}
              />
              <button aria-label="Enviar mensaje" disabled={!input.trim() || typing} type="submit">
                <ArrowUp size={20} />
              </button>
            </form>
            <span className="chat-disclaimer">Una experiencia de muestra. No compartas datos personales.</span>
          </div>
        </section>
      )}

      <div className="chat-launcher-wrap">
        <button
          type="button"
          ref={launcherRef}
          className={`chat-launcher ${open ? 'is-open' : ''}`}
          aria-label={open ? 'Minimizar asistente' : 'Abrir asistente virtual'}
          aria-expanded={open}
          onClick={() => onOpenChange(!open)}
        >
          {open ? (
            <X size={24} />
          ) : (
            <img src="/logo-sonrisa.png" alt="Abrir asistente" className="launcher-logo" />
          )}
          <span className="launcher-status" />
        </button>
      </div>
    </>
  );
}
