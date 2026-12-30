import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  Menu,
  MessageCircle,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import clinic from '@/assets/sonrisa-clinic.png';
import { DemoChat } from '@/components/demo-chat';
import { quickQuestions, services } from '@/lib/demo-assistant';

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: 'Sonrisa Pro Studio | Tu sonrisa, nuestra especialidad' },
      {
        name: 'description',
        content:
          'Conoce Sonrisa Pro Studio: una clínica dental ficticia en Surco con servicios transparentes y un asistente virtual de demostración disponible 24/7.',
      },
      { property: 'og:title', content: 'Sonrisa Pro Studio | Tu sonrisa, nuestra especialidad' },
      {
        property: 'og:description',
        content:
          'Una nueva experiencia dental. Descubre nuestros servicios y prueba la agenda con un asistente virtual 24/7.',
      },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  component: Index,
});

function BrandLogo({ className = '' }: { className?: string }) {
  return <img src="/logo-sonrisa.png" alt="Logo Sonrisa Pro Studio" className={className} />;
}

function Brand() {
  return (
    <a className="brand" href="#inicio" aria-label="Sonrisa Pro Studio, inicio">
      <span className="brand-mark">
        <BrandLogo />
      </span>
      <span>
        sonrisa<span className="brand-pro">pro</span>
        <small>DENTAL STUDIO</small>
      </span>
    </a>
  );
}

function Index() {
  const [chatOpen, setChatOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [chatRequest, setChatRequest] = useState<{ message: string } | null>(null);
  const whatsappNumber = '51912921771'; // Add the owner's WhatsApp number in international format, digits only.

  useEffect(() => {
    setReady(true);
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  function openChat() {
    setChatOpen(true);
    setMenuOpen(false);
  }

  function askQuestion(message: string) {
    setChatRequest({ message });
    openChat();
  }

  return (
    <div id="inicio" className={ready ? 'site is-ready' : 'site'}>
      <div className="demo-banner">
        <span className="demo-pill">DEMO</span>
        <span>
          Modo demo interactiva <span className="banner-long">— Página de muestra con Recepcionista IA 24/7</span>
        </span>
        <Sparkles size={12} />
      </div>

      <header className="site-header">
        <nav className="container nav-content" aria-label="Navegación principal">
          <Brand />
          <div className="desktop-nav">
            <a href="#servicios">Servicios</a>
            <a href="#experiencia">
              Asistente IA <span className="tiny-tag">24/7</span>
            </a>
            <a href="#ubicacion">Ubicación</a>
          </div>
          <button type="button" className="button nav-cta" onClick={openChat}>
            Agendar con IA <ArrowUpRight size={16} />
          </button>
          <button
            type="button"
            className="mobile-menu icon-button"
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </nav>

        {menuOpen && (
          <nav className="mobile-nav" aria-label="Navegación móvil">
            <a href="#servicios" onClick={() => setMenuOpen(false)}>
              Servicios
            </a>
            <a href="#experiencia" onClick={() => setMenuOpen(false)}>
              Asistente IA
            </a>
            <a href="#ubicacion" onClick={() => setMenuOpen(false)}>
              Ubicación
            </a>
            <button type="button" className="button primary" onClick={openChat}>
              Agendar con IA <ArrowUpRight size={16} />
            </button>
          </nav>
        )}
      </header>

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <img
            className="hero-image"
            src={clinic}
            alt="Interior de una clínica dental moderna, con sillón odontológico y acabados cálidos"
            fetchPriority="high"
          />
          <div className="hero-overlay" />
          <div className="container hero-content">
            <div className="eyebrow">
              <span className="eyebrow-line" /> ODONTOLOGÍA PREMIUM EN SURCO
            </div>
            <h1 id="hero-title">
              Tu sonrisa en
              <br />
              manos expertas,
              <br />
              <span>
                agenda en
                <br className="mobile-break" /> 30 segundos.
              </span>
            </h1>
            <p>
              Atención odontológica premium en Surco. Nuestro asistente inteligente responde tus dudas y reserva tu cita
              en cualquier momento.
            </p>
            <div className="hero-actions">
              <button type="button" className="button primary" onClick={openChat}>
                <BrandLogo className="btn-logo" /> Hablar con el Asistente IA <ArrowUpRight size={16} />
              </button>
              <a className="button secondary" href="#servicios">
                Ver Servicios <ArrowDown size={16} />
              </a>
            </div>
            <div className="hero-features">
              <span>
                <ShieldCheck size={16} /> Atención personalizada
              </span>
              <span>
                <Sparkles size={16} /> Tecnología digital
              </span>
            </div>
          </div>
          <a className="hero-scroll" href="#servicios">
            <span>DESCUBRE TU MEJOR SONRISA</span>
            <ArrowDown size={16} />
          </a>
        </section>

        <section id="servicios" className="services-section section">
          <div className="container">
            <div className="section-heading reveal">
              <div>
                <div className="eyebrow">
                  <span className="eyebrow-line" /> CUIDADO QUE SE SIENTE
                </div>
                <h2>
                  Una sonrisa sana.
                  <br />
                  <span>Sin sorpresas.</span>
                </h2>
              </div>
              <p>
                Tratamientos pensados para ti, con tecnología
                <br className="desktop-break" /> moderna y precios claros desde el primer día.
              </p>
            </div>

            <div className="services-grid">
              {services.map((service, index) => (
                <article
                  className="service-card reveal"
                  key={service.id}
                  style={{ transitionDelay: `${index * 70}ms` }}
                >
                  <div className="service-top">
                    <span className="service-icon">
                      {service.icon === 'scan' ? (
                        <ScanLine size={24} />
                      ) : service.icon === 'sparkles' ? (
                        <Sparkles size={24} />
                      ) : service.icon === 'sun' ? (
                        <Sun size={24} />
                      ) : (
                        <BrandLogo className="service-logo" />
                      )}
                    </span>
                    <span className="service-index">0{index + 1}</span>
                  </div>
                  <h3>{service.name}</h3>
                  {service.id === 'ortodoncia' && <span className="evaluation-label">Evaluación</span>}
                  <p>{service.description}</p>
                  <div className="service-bottom">
                    <div>
                      <small>{service.price === 'Gratis' ? 'TU PRIMER PASO' : 'PRECIO DEL SERVICIO'}</small>
                      <strong>{service.price}</strong>
                    </div>
                    <button type="button" aria-label={`Agendar ${service.name}`} onClick={openChat}>
                      <ArrowUpRight size={20} />
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <div className="price-note">
              <Check size={14} /> Precios de referencia para esta demostración. Sin pagos ni reservas reales.
            </div>

            <div id="ubicacion" className="clinic-info reveal">
              <div>
                <span className="info-icon">
                  <Clock3 size={24} />
                </span>
                <div>
                  <small>TE ESPERAMOS</small>
                  <strong>Lunes a sábado · 9:00 AM a 8:00 PM</strong>
                </div>
              </div>
              <div>
                <span className="info-icon">
                  <MapPin size={24} />
                </span>
                <div>
                  <small>CERCA DE TI, EN SURCO</small>
                  <strong>Av. Primavera, Santiago de Surco, Lima</strong>
                  <span>Referencia de demo · Clínica ficticia</span>
                </div>
              </div>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Av.+Primavera,+Santiago+de+Surco,+Lima,+Peru"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Ver zona de referencia en Google Maps"
              >
                <ArrowUpRight size={20} />
              </a>
            </div>
          </div>
        </section>

        <section id="experiencia" className="assistant-section section">
          <div className="container assistant-grid">
            <div className="assistant-copy reveal">
              <div className="eyebrow">
                <span className="eyebrow-line" /> A TU RITMO. A CUALQUIER HORA.
              </div>
              <h2>
                Tu sonrisa no espera.
                <br />
                <span>Tu asistente tampoco.</span>
              </h2>
              <p>
                Pregunta por un tratamiento, consulta nuestros horarios o agenda tu próxima visita. Sin llamadas. Sin
                esperas.
              </p>
              <div className="assistant-benefits">
                <span>
                  <Check size={16} /> Resuelve tus dudas al instante
                </span>
                <span>
                  <Check size={16} /> Agenda en unos pocos mensajes
                </span>
                <span>
                  <Check size={16} /> Disponible incluso cuando tú descansas
                </span>
              </div>
              <button type="button" className="text-button" onClick={openChat}>
                Prueba el asistente ahora <ArrowRight size={18} />
              </button>
              <small className="simulation-note">Experiencia interactiva con respuestas y agenda simuladas.</small>
            </div>

            <div className="chat-preview reveal">
              <div className="preview-header">
                <span className="chat-avatar">
                  <BrandLogo />
                </span>
                <div>
                  <strong>Asistente Sonrisa Pro</strong>
                  <span>
                    <i className="status-dot" /> En línea · 24/7
                  </span>
                </div>
                <span className="preview-ai">IA</span>
              </div>
              <div className="preview-body">
                <div className="preview-bubble assistant">
                  ¡Hola! 👋 Tu mejor sonrisa empieza aquí.
                  <br />
                  ¿Cómo puedo ayudarte hoy?
                </div>
                <div className="preview-bubble user">Me gustaría agendar una limpieza dental.</div>
                <div className="preview-bubble assistant">
                  ¡Claro! La limpieza cuesta S/ 150.
                  <br />
                  ¿Qué día te viene mejor?{' '}
                  <span className="preview-day">
                    <CalendarDays size={14} /> Elige un día y una hora
                  </span>
                </div>
              </div>
              <div className="preview-questions" aria-label="Preguntas rápidas de la demostración">
                {quickQuestions.map(question => (
                  <button type="button" key={question} onClick={() => askQuestion(question)}>
                    {question}
                    <ArrowUpRight size={12} />
                  </button>
                ))}
              </div>
              <button type="button" className="preview-input" onClick={openChat}>
                <span>Tu próxima sonrisa empieza con un hola…</span>
                <span>
                  <ArrowUpRight size={16} />
                </span>
              </button>
              <div className="preview-caption">
                <Sparkles size={12} /> Demostración interactiva · Respuestas simuladas
              </div>
            </div>
          </div>
        </section>

        <section className="closing-section">
          <div className="container closing-content reveal">
            <div className="eyebrow">EL FUTURO DE LA ATENCIÓN YA ESTÁ AQUÍ</div>
            <h2>
              Tu negocio abierto.
              <br />
              <span>Incluso cuando tú no estás.</span>
            </h2>
            <p>
              ¿Te imaginas esta web + un asistente atendiendo
              <br className="desktop-break" /> tus citas 24/7 mientras duermes?
            </p>
            <a
              className="button primary"
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent('Hola, quiero cotizar una web con asistente IA para mi negocio.')}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={18} /> Cotizar para mi negocio <ArrowUpRight size={16} />
            </a>
            <small>Una web que conecta. Un asistente que convierte.</small>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-top">
          <Brand />
          <p>Diseñamos sonrisas. Reinventamos la experiencia.</p>
          <a href="#inicio">
            Volver arriba <ArrowUpRight size={16} />
          </a>
        </div>
        <div className="container footer-bottom">
          <span>© 2026 Sonrisa Pro Studio. Página de demostración.</span>
          <span>
            Clínica ficticia · Sin atención médica real <span className="footer-dot">·</span> Hecho para inspirar
          </span>
        </div>
      </footer>

      {ready && <DemoChat open={chatOpen} onOpenChange={setChatOpen} request={chatRequest} />}
    </div>
  );
}
