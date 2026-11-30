import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { config } from "@/data/config";

export const metadata: Metadata = {
  title: "Política de privacidad - Sunset Connect",
  description: "Cómo Sunset Connect recopila, usa y protege tus datos personales.",
  alternates: { canonical: "/privacidad" },
};

// Update together with the content below.
const LAST_UPDATED = "30 de noviembre de 2026";

const email = config.social.email;
const mail = (
  <a href={`mailto:${email}`} className="font-semibold text-brand-white underline underline-offset-4">
    {email}
  </a>
);

const sections: { title: string; body: ReactNode }[] = [
  {
    title: "Quiénes somos",
    body: (
      <>
        <p>
          Sunset Connect es una comunidad con sede en Cuenca, Ecuador, que organiza encuentros entre emprendedores,
          empresarios, ejecutivos, inversionistas, profesionales y creativos, entre ellos Sunset Connect Pitch Night.
        </p>
        <p>
          Sunset Connect es responsable del tratamiento de los datos personales descritos en esta política. Para
          cualquier consulta sobre tus datos, escríbenos a {mail}.
        </p>
      </>
    ),
  },
  {
    title: "Qué datos recopilamos",
    body: (
      <>
        <p>
          <strong className="text-brand-white">Aplicación para presentar en Pitch Night.</strong> Si aplicas para
          presentar tu startup, recopilamos lo que envías en el formulario:
        </p>
        <ul>
          <li>Tus datos de contacto: nombre, correo electrónico, teléfono, perfil de LinkedIn, cargo, ciudad y país.</li>
          <li>
            Información de tu empresa: nombre, sitio web, industria, año de fundación, mercados, tamaño del equipo,
            modelo de negocio, etapa, clientes, rango de ingresos (opcional), financiamiento, logros y necesidades.
          </li>
          <li>Tus respuestas sobre la presentación y la persona que representará a la empresa.</li>
          <li>Los archivos que subes: logo de la empresa, foto del fundador o fundadora y pitch deck (opcional).</li>
          <li>Las autorizaciones que marcas, con su fecha y versión.</li>
        </ul>
        <p>
          <strong className="text-brand-white">Datos técnicos.</strong> Para prevenir el spam y el abuso del
          formulario guardamos un identificador cifrado de tu dirección IP (no la dirección en sí) y la fecha de
          envío. Nuestro proveedor de hosting puede registrar datos técnicos de las visitas, como la dirección IP y el
          navegador, por motivos de seguridad y funcionamiento.
        </p>
        <p>
          <strong className="text-brand-white">Registro de asistentes.</strong> El registro para asistir a nuestros
          eventos se hace en Luma, una plataforma externa. Los datos que ingresas ahí los trata Luma según su propia
          política de privacidad, y Sunset Connect recibe la información de registro de su evento para gestionar la
          asistencia.
        </p>
        <p>
          <strong className="text-brand-white">Contacto.</strong> Si nos escribes por correo o redes sociales,
          guardamos tu mensaje y tus datos de contacto para responderte.
        </p>
      </>
    ),
  },
  {
    title: "Para qué usamos tus datos",
    body: (
      <ul>
        <li>Revisar tu aplicación y seleccionar a las empresas que presentarán en el evento.</li>
        <li>Contactarte sobre tu aplicación, el resultado de la selección y la organización del evento.</li>
        <li>Gestionar el registro, la confirmación y el acceso de los asistentes.</li>
        <li>Proteger el sitio y el formulario frente a spam, abuso y envíos duplicados.</li>
        <li>
          Solo si lo autorizas expresamente y tu empresa es seleccionada: mostrar tu empresa, tu perfil como fundador/a
          y la información enviada en nuestro sitio web, boletín y redes sociales.
        </li>
      </ul>
    ),
  },
  {
    title: "Base para el tratamiento",
    body: (
      <p>
        Tratamos tus datos con tu consentimiento, que otorgas al marcar las autorizaciones del formulario, y en lo
        necesario para organizar el evento al que te registras. La prevención de spam y abuso se basa en nuestro
        interés legítimo de mantener el servicio seguro. Puedes retirar tu consentimiento en cualquier momento
        escribiéndonos; esto no afecta el tratamiento realizado antes de retirarlo.
      </p>
    ),
  },
  {
    title: "Con quién compartimos tus datos",
    body: (
      <>
        <p>No vendemos ni alquilamos tus datos personales. Solo los compartimos con:</p>
        <ul>
          <li>
            El equipo organizador de Sunset Connect y, cuando corresponda, las personas que nos ayudan a evaluar las
            aplicaciones, bajo deber de confidencialidad.
          </li>
          <li>
            Proveedores que prestan servicios técnicos en nuestro nombre: Supabase (base de datos y almacenamiento de
            archivos), Vercel (hosting del sitio) y Luma (registro de asistentes). Estos proveedores pueden almacenar
            datos en servidores ubicados fuera de Ecuador.
          </li>
          <li>Autoridades, cuando la ley nos obligue a hacerlo.</li>
        </ul>
        <p>
          Los archivos y respuestas de tu aplicación no se publican ni se comparten con los asistentes, salvo la
          información que autorices expresamente si tu empresa es seleccionada.
        </p>
      </>
    ),
  },
  {
    title: "Cuánto tiempo los conservamos",
    body: (
      <p>
        Conservamos las aplicaciones y sus archivos hasta 12 meses después del evento para el que se enviaron, y luego
        los eliminamos. Si autorizaste mostrar tu empresa, ese contenido puede permanecer publicado hasta que retires
        tu autorización. Puedes pedirnos que eliminemos tus datos antes en cualquier momento.
      </p>
    ),
  },
  {
    title: "Cómo protegemos tus datos",
    body: (
      <p>
        Tus datos viajan cifrados. Los archivos se guardan en un almacenamiento privado, sin enlaces públicos, y el
        acceso a las aplicaciones está restringido al equipo organizador. Aun así, ningún sistema es completamente
        infalible; si detectamos un incidente que afecte tus datos, te lo comunicaremos según lo exija la ley.
      </p>
    ),
  },
  {
    title: "Tus derechos",
    body: (
      <>
        <p>
          Conforme a la Ley Orgánica de Protección de Datos Personales del Ecuador, puedes solicitar el acceso,
          rectificación, actualización, eliminación, oposición, portabilidad y suspensión del tratamiento de tus datos,
          y no ser objeto de decisiones basadas únicamente en valoraciones automatizadas. La selección de las empresas la
          hace siempre nuestro equipo.
        </p>
        <p>
          Para ejercer tus derechos, escríbenos a {mail} desde el correo que usaste en tu aplicación o registro.
          Responderemos dentro de los plazos establecidos por la ley. Si consideras que no atendimos tu solicitud,
          puedes acudir a la Superintendencia de Protección de Datos Personales.
        </p>
      </>
    ),
  },
  {
    title: "Cookies y almacenamiento local",
    body: (
      <p>
        No usamos cookies publicitarias. Mientras completas la aplicación de Pitch Night, guardamos un borrador de tus
        respuestas en el almacenamiento local de tu navegador para que no las pierdas; ese borrador permanece solo en tu
        dispositivo y se borra al enviar la aplicación. Si en el futuro incorporamos herramientas de analítica, lo
        indicaremos aquí y no les enviaremos datos que te identifiquen.
      </p>
    ),
  },
  {
    title: "Menores de edad",
    body: <p>Nuestros eventos y formularios están dirigidos a personas mayores de 18 años.</p>,
  },
  {
    title: "Cambios en esta política",
    body: (
      <p>
        Podemos actualizar esta política. Publicaremos la nueva versión en esta página con su fecha de actualización y,
        si los cambios son importantes, te lo comunicaremos.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-brand-midnight text-brand-white flex flex-col selection:bg-brand-coral selection:text-brand-white">
      <Header />

      <div className="flex-1 max-w-3xl w-full mx-auto px-6 md:px-12 pt-32 pb-24">
        <div className="flex flex-col gap-4 mb-16">
          <h1 className="font-sans font-bold text-5xl md:text-6xl tracking-tight">Política de privacidad</h1>
          <p className="font-sans text-brand-white/60">Última actualización: {LAST_UPDATED}</p>
        </div>

        <div className="flex flex-col gap-12">
          {sections.map((section, i) => (
            <section key={section.title} className="flex flex-col gap-4">
              <h2 className="font-sans font-bold text-2xl md:text-3xl tracking-tight">
                <span className="text-brand-yellow mr-3">{String(i + 1).padStart(2, "0")}</span>
                {section.title}
              </h2>
              <div className="flex flex-col gap-4 font-sans text-lg leading-relaxed text-brand-white/80 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:list-disc [&_ul]:pl-6">
                {section.body}
              </div>
            </section>
          ))}
        </div>
      </div>

      <Footer />
    </main>
  );
}
