export const quickQuestions = [
  '¿Cuánto cuesta la limpieza?',
  '¿Atienden los sábados?',
  'Quiero agendar una cita para mañana',
];

export const services = [
  {
    id: 'consulta',
    name: 'Consulta y Diagnóstico Digital',
    price: 'S/ 80',
    description: 'El primer paso hacia tu mejor sonrisa. Una evaluación precisa con tecnología digital.',
    icon: 'scan',
  },
  {
    id: 'limpieza',
    name: 'Limpieza Dental Profunda',
    price: 'S/ 150',
    description: 'Una sensación de frescura que se nota. Cuidamos la salud de tus dientes y encías.',
    icon: 'sparkles',
  },
  {
    id: 'blanqueamiento',
    name: 'Blanqueamiento LED',
    price: 'S/ 450',
    description: 'Devuelve la luminosidad a tu sonrisa con un tratamiento pensado para ti.',
    icon: 'sun',
  },
  {
    id: 'ortodoncia',
    name: 'Ortodoncia Invisible',
    price: 'Gratis',
    description: 'Descubre una forma discreta de alinear tu sonrisa. Tu evaluación es gratuita.',
    icon: 'tooth',
  },
];

export type DemoReply = { text: string; booking: boolean };

// Adaptador local simulado (sin backend ni n8n por ahora).
// Esta demo nunca envía datos personales ni crea reservas reales.
export function getDemoReply(message: string): DemoReply {
  const text = message
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  // 1. Urgencias / síntomas agudos
  if (/dolor|sangr|urgencia|hinch|infeccion|absceso|fractura|roto|golpe|muela/.test(text)) {
    return {
      text: 'Si tienes dolor intenso, sangrado persistente, golpe o hinchazón, busca atención odontológica presencial de inmediato. Este asistente de demostración no realiza diagnósticos, pero puedo mostrarte cómo solicitar una cita de prueba.',
      booking: true,
    };
  }

  // 2. Feriados / días festivos
  if (/feriado|festivo|ano nuevo|navidad|fiestas patrias/.test(text)) {
    return {
      text: 'En feriados la atención es limitada o requiere previa coordinación (en esta demostración no se valida el calendario oficial de feriados). Nuestro horario regular es de lunes a sábado de 9:00 AM a 8:00 PM; los domingos no atendemos.',
      booking: false,
    };
  }

  // 3. Agendar / reprogramar / cancelar
  if (/cancel|anular|reprogram|reagend|cambiar hora|mover cita/.test(text)) {
    return {
      text: 'En esta demostración puedes reagendar o cancelar tu turno simulado directamente desde la tarjeta de reserva (sin afectar agendas reales). Si necesitas un horario nuevo, dime y abrimos la agenda.',
      booking: true,
    };
  }

  if (/agend|cita|reserv|manana|turno|disponib|cupo/.test(text)) {
    return {
      text: '¡Claro! Hagamos una reserva de prueba. Elige un servicio en la agenda simulada; no se enviará ninguna solicitud a una clínica.',
      booking: true,
    };
  }

  // 4. Horarios y días
  if (/sabad|horario|atienden|domingo|noche|manana temprano|abre|cierran|hora/.test(text)) {
    return {
      text: 'Atendemos de lunes a sábado de 9:00 AM a 8:00 PM (horario de referencia para la demo). Los domingos no atendemos.',
      booking: false,
    };
  }

  // 5. Pagos, seguros y financiamiento
  if (/seguro|eps|rimac|pacifico|mapfre|la positiva|convenio/.test(text)) {
    return {
      text: 'En esta demostración no se validan seguros ni EPS. En un escenario real puedes indicar qué pólizas o reembolsos acepta la clínica y derivar a recepción.',
      booking: false,
    };
  }

  if (/cuota|financ|credito|facilidades|separacion/.test(text)) {
    return {
      text: 'Las opciones de cuotas o financiamiento dependen del plan de tratamiento que indique el odontólogo tras la evaluación. Esta demo no calcula planes de pago.',
      booking: false,
    };
  }

  if (/yape|plin|tarjeta|visa|mastercard|efectivo|transferencia|pago|pagar|adelanto/.test(text)) {
    return {
      text: 'Esta demostración no procesa pagos ni cobra adelantos. En producción puedes mostrar métodos aceptados (efectivo, tarjeta, Yape/Plin o transferencia) según la política de la clínica.',
      booking: false,
    };
  }

  // 6. Servicios y tratamientos específicos
  if (/limpieza|profilaxis|sarro|tartrectomia/.test(text)) {
    return {
      text: 'La Limpieza Dental Profunda cuesta S/ 150 (referencia de muestra). Está enfocada en el cuidado de dientes y encías. ¿Quieres probar cómo agendar una cita?',
      booking: false,
    };
  }

  if (/blanque|aclarar|manchas|led/.test(text)) {
    return {
      text: 'El Blanqueamiento LED cuesta S/ 450 (referencia de muestra). La idoneidad y sensibilidad se evalúan en consulta.',
      booking: false,
    };
  }

  if (/ortodon|invisible|alineador|bracket|frenos/.test(text)) {
    return {
      text: 'La evaluación de Ortodoncia Invisible es gratis en esta demo. El presupuesto final de alineadores o brackets depende del diagnóstico clínico.',
      booking: false,
    };
  }

  if (/consulta|diagnost|evaluacion|revision|chequeo|radiografia|rx|panoramica/.test(text)) {
    return {
      text: 'La Consulta y Diagnóstico Digital cuesta S/ 80 (referencia de muestra). Incluye evaluación inicial de referencia.',
      booking: false,
    };
  }

  if (/carilla|diseno de sonrisa|estetica|resina|porcelana/.test(text)) {
    return {
      text: 'Los tratamientos estéticos como carillas o diseño de sonrisa requieren evaluación previa para definir materiales y presupuesto. ¿Te gustaría agendar una consulta de prueba?',
      booking: false,
    };
  }

  if (/implante|corona|protesis|faltan dientes/.test(text)) {
    return {
      text: 'Para implantes o coronas se requiere diagnóstico y estudio previo del hueso. En esta demo no hay tarifa fija publicada; puedes probar agendar una consulta.',
      booking: false,
    };
  }

  if (/endodoncia|conducto|nervio|caries|curacion|calza/.test(text)) {
    return {
      text: 'Las curaciones o endodoncias se cotizan tras revisar la pieza dental. Si hay molestia fuerte, prioriza atención presencial.',
      booking: false,
    };
  }

  if (/extraccion|sacar muela|muela del juicio|tercera molar/.test(text)) {
    return {
      text: 'La extracción (incluidas muelas del juicio) se evalúa según posición y radiografía. Esta demo no emite presupuestos clínicos.',
      booking: false,
    };
  }

  if (/nino|nina|infantil|odontopediatria|bebe|pequeno/.test(text)) {
    return {
      text: 'Para atención infantil se recomienda confirmar disponibilidad con el especialista del turno. En esta demo puedes simular una consulta de prueba.',
      booking: false,
    };
  }

  // 7. Duración, preparación y primera cita
  if (/cuanto dura|duracion|tiempo|demora|cuanto tarda/.test(text)) {
    return {
      text: 'En la demo cada bloque de referencia es de 45 minutos; en una clínica real varía según el procedimiento y la fila previa.',
      booking: false,
    };
  }

  if (/preparar|ayunas|comer|cepillar|primera vez|primera cita|requisito/.test(text)) {
    return {
      text: 'Para una consulta general no necesitas ir en ayunas; basta con cepillarte como de costumbre y llevar exámenes previos si tuvieras (referencia de demo).',
      booking: false,
    };
  }

  // 8. Ubicación, estacionamiento y contacto
  if (/estaciona|cochera|parking|auto|carro/.test(text)) {
    return {
      text: 'La disponibilidad de estacionamiento es solo una referencia de muestra en esta demo; en un caso real se indica si hay cochera propia o convenio.',
      booking: false,
    };
  }

  if (/ubic|direccion|donde|primavera|surco|llegar|mapa|whatsapp|telefono|llamar/.test(text)) {
    return {
      text: 'Referencia de demostración: Av. Primavera, Santiago de Surco, Lima, Perú. No es una clínica real ni envía mensajes a teléfonos externos.',
      booking: false,
    };
  }

  // 9. Precios generales y saludos
  if (/precio|costo|cuanto|tarifa|servicio|promocion|oferta|descuento/.test(text)) {
    return {
      text: 'Precios de muestra: Consulta y Diagnóstico Digital S/ 80; Limpieza Dental Profunda S/ 150; Blanqueamiento LED S/ 450; evaluación de Ortodoncia Invisible gratis.',
      booking: false,
    };
  }

  if (/hola|buenos dias|buenas tardes|buenas noches|que tal|hey/.test(text)) {
    return {
      text: '¡Hola! Puedo ayudarte con precios de muestra, horarios, tratamientos frecuentes o una cita de prueba. ¿Qué deseas consultar?',
      booking: false,
    };
  }

  if (/gracia|perfecto|listo|genial|excelente/.test(text)) {
    return {
      text: '¡Con gusto! Si quieres, puedes probar la agenda simulada o revisar tu turno en pantalla.',
      booking: false,
    };
  }

  return {
    text: 'Soy un asistente de demostración con respuestas simuladas para clínica dental. Puedo orientarte sobre precios de muestra, horarios, tratamientos o una cita de prueba.',
    booking: false,
  };
}

export function getDemoDays(now: Date) {
  return Array.from({ length: 8 }, (_, index) => {
    const date = new Date(now);
    date.setDate(date.getDate() + index + 1);
    return date;
  })
    .filter((date) => date.getDay() !== 0)
    .slice(0, 3)
    .map((date) => ({
      value: `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`,
      label: date.toLocaleDateString('es-PE', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      }),
    }));
}
