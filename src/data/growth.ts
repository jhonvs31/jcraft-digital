import { portfolio, socialPlans, webPlans, otherPricing } from './site';

const plans = otherPricing.flatMap(group => group.plans);
const plan = (id: string) => [...plans, ...webPlans, ...socialPlans].find(p => p.id === id);
const travel = 'pasaporte-al-mundo', beauty = 'oh-lala-beauty-bar', bakery = 'caracoli';
export const studies = [
  { slug: travel, challenge: '¿Cómo orientar a quien aún no sabe si necesita una visa, un seguro o un paquete completo?', outcome: 'El sitio separa cada trámite y ofrece dos rutas para pedir asesoría, por formulario o WhatsApp.', service: 'diseno-web-cali' },
  { slug: bakery, challenge: '¿Cómo mostrar en una misma cuenta las tortas para familias y la oferta para eventos empresariales?', outcome: 'Las fotografías y los carruseles distinguen cada ocasión y mantienen una identidad reconocible en el perfil.', service: 'manejo-redes-sociales' },
  { slug: beauty, challenge: '¿Cómo pasar de una búsqueda de maquillaje a la compra desde el celular?', outcome: 'La tienda reúne navegación por categorías y marcas, opciones de pago locales y asistencia por WhatsApp durante la compra.', service: 'tiendas-online' },
].map(study => ({ ...study, project: portfolio.find(p => p.slug === study.slug && !p.propuesta)! }));

export const offers = [
  {
    slug: 'diseno-web-cali', title: 'Diseño de páginas web en Cali', short: 'Diseño web',
    description: 'Convierte búsquedas locales en solicitudes de cotización. Diseñamos tu sitio para que se entienda en el celular y sea fácil pedir una cita o escribirte.',
    steps: ['Identificamos qué buscan tus clientes en Cali y qué necesitan saber antes de pedir un precio.', 'Diseñamos hasta siete páginas con tus servicios, proyectos y llamadas a WhatsApp.', 'Probamos enlaces, formularios y navegación móvil antes de entregar el sitio.'],
    question: '¿Puedo empezar con una sola página?', answer: 'Sí. Para una campaña con una oferta concreta puede bastar una landing. Si ofreces varios servicios, conviene que cada uno tenga su propia página.',
    study: travel, plan: plan('Sitio web'), guide: 'precio-pagina-web-colombia'
  },
  {
    slug: 'manejo-redes-sociales', title: 'Manejo de redes sociales para pymes', short: 'Redes sociales',
    description: 'Deja en nuestras manos la planificación, el diseño y la publicación de tus contenidos. Creamos un calendario para Instagram y Facebook según tus metas.',
    steps: ['Revisamos el perfil, los productos más consultados y las preguntas de tus clientes.', 'Preparamos una parrilla con textos, carruseles, historias y reels para tu aprobación.', 'Publicamos y revisamos qué temas generan conversaciones para ajustar el siguiente mes.'],
    question: '¿Tengo que grabar todo el contenido?', answer: 'Podemos partir de tus fotos y videos. Si necesitas una sesión presencial, definimos locación, tomas y presupuesto por separado.',
    study: bakery, plan: plan('Básico'), monthly: true, guide: 'precio-manejo-redes-colombia'
  },
  {
    slug: 'google-ads-colombia', title: 'Google Ads en Colombia', short: 'Google Ads',
    description: 'Llega a personas que ya buscan tu producto. Organizamos tus campañas de búsqueda por intención, ubicación y servicio para medir consultas y ventas.',
    steps: ['Separamos búsquedas de compra de consultas informativas y excluimos términos irrelevantes.', 'Conectamos cada anuncio con la página que responde a esa búsqueda.', 'Revisamos consultas reales y costo por oportunidad antes de mover presupuesto.'],
    question: '¿El plan incluye el dinero que reciben los medios?', answer: 'El plan Plus cubre la gestión de Google y Meta. La inversión en anuncios se paga directamente a las plataformas.',
    study: beauty, plan: plan('Pauta Plus'), monthly: true, ads: true, guide: 'inversion-google-ads-pymes'
  },
  {
    slug: 'meta-ads', title: 'Publicidad en Instagram y Facebook', short: 'Meta Ads',
    description: 'Creamos campañas de Meta Ads para presentar tu oferta con imágenes y videos, iniciar conversaciones en WhatsApp y medir la calidad de las consultas.',
    steps: ['Elegimos un producto, una audiencia y una acción que quieres que realicen.', 'Preparamos creativos con distintas aperturas y configuramos su destino.', 'Comparamos mensajes recibidos y solicitudes de precio para decidir qué anuncio mantener.'],
    question: '¿Necesito una tienda en línea?', answer: 'Puedes empezar con campañas hacia WhatsApp. Antes de activarlas conviene preparar respuestas de precio, disponibilidad y entrega.',
    study: travel, plan: plan('Pauta Básica'), monthly: true, ads: true, guide: 'meta-ads-negocios-locales'
  },
  {
    slug: 'tiendas-online', title: 'Tiendas virtuales en Colombia', short: 'Tiendas online',
    description: 'Pasamos tu catálogo a una tienda con carrito y pagos en línea. Diseñamos fichas de producto que resuelven dudas sobre precios, variantes y entregas.',
    steps: ['Ordenamos categorías, referencias y fotos para facilitar la búsqueda.', 'Diseñamos el catálogo móvil y configuramos carrito y pagos con tu proveedor.', 'Recorremos una compra de prueba y verificamos la confirmación del pedido.'],
    question: '¿Qué debo preparar para cotizar?', answer: 'Comparte el número de referencias y variantes, las ciudades donde entregas y los medios de pago que quieres aceptar. Las comisiones dependen de la pasarela.',
    study: beauty, plan: plan('Tienda online'), guide: 'landing-page-o-sitio-web'
  },
  {
    slug: 'branding', title: 'Branding e identidad visual', short: 'Branding',
    description: 'Damos a tu equipo un sistema visual que pueda usar a diario, desde el logo y la paleta de color hasta las plantillas de redes sociales.',
    steps: ['Reunimos tus referencias y revisamos cómo se presenta tu marca frente a las demás.', 'Diseñamos el logo y elegimos tipografías y colores legibles en distintos tamaños.', 'Entregamos un manual básico y cinco plantillas para mantener la identidad en redes.'],
    question: '¿Y si ya tengo logo?', answer: 'Podemos conservarlo y trabajar sobre aplicaciones concretas. Cuéntanos dónde se pierde coherencia y revisaremos qué piezas necesitas renovar.',
    study: bakery, plan: plan('Identidad de marca'), guide: 'manual-de-marca'
  },
  {
    slug: 'posicionamiento-seo', title: 'Posicionamiento SEO para pymes', short: 'SEO',
    description: 'Ayudamos a que tus servicios aparezcan en búsquedas relevantes de Google. Revisamos tu web, el contenido y tu presencia local para priorizar mejoras.',
    steps: ['Auditamos rastreo, indexación, velocidad y presencia en Google Maps.', 'Asignamos una intención de búsqueda a cada página y enlazamos las guías con tus servicios.', 'Seguimos impresiones y clics en Search Console y los comparamos con solicitudes de contacto.'],
    question: '¿Cuándo se ven resultados?', answer: 'Depende de la competencia y del estado del sitio. Primero comprobamos que Google pueda acceder a los cambios y después comparamos consultas y tráfico mes a mes.',
    study: travel, guide: 'seo-local'
  },
  {
    slug: 'automatizacion-whatsapp', title: 'Automatización de WhatsApp para pymes', short: 'WhatsApp',
    description: 'Organiza las consultas que llegan a WhatsApp Business. Diseñamos respuestas para preguntas frecuentes y definimos cuándo debe intervenir tu equipo.',
    steps: ['Clasificamos preguntas de horarios, precios, cobertura y disponibilidad.', 'Redactamos el saludo, el mensaje de ausencia y las respuestas rápidas con tu tono de marca.', 'Probamos cada ruta y acordamos cómo transferir una consulta de compra a una persona.'],
    question: '¿Necesito contratar una plataforma adicional?', answer: 'Para saludos y respuestas rápidas puede bastar WhatsApp Business. Si necesitas integraciones o asignación automática, cotizamos la herramienta y la implementación por separado.',
    study: beauty, guide: 'whatsapp-business-pymes'
  }
];
export const serviceForCard = ['manejo-redes-sociales','diseno-web-cali','google-ads-colombia','branding','manejo-redes-sociales','posicionamiento-seo'];
const categoryService: Record<string,string> = { web:'diseno-web-cali', redes:'manejo-redes-sociales', seo:'posicionamiento-seo', marca:'branding', pauta:'google-ads-colombia', estrategia:'servicios' };
export function serviceForPost(slug:string, category:string) {
  const specific = offers.find(o => o.guide === slug);
  return specific ?? offers.find(o => o.slug === categoryService[category]);
}
