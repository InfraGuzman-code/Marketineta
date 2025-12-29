/**
 * Script para poblar los emuladores con datos de prueba.
 * Ejecutar: npx ts-node scripts/seed-emulator.ts
 */

import admin from "firebase-admin";

process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8282";
process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";

admin.initializeApp({ projectId: "demo-marketineta" });

const db = admin.firestore();
const auth = admin.auth();
const includeDemoData = process.argv.includes("--with-demo");
const COLLECTIONS_TO_CLEAN = ["contenido", "eventos", "lives", "foro_mensajes"];

const normalizeUsername = (username: string) =>
  username
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "_")
    .replace(/_+/g, "_");

const wipeCollection = async (name: string) => {
  const snapshot = await db.collection(name).get();
  if (snapshot.empty) {
    console.log(`ℹ️  Colección vacía: ${name}`);
    return;
  }
  let batch = db.batch();
  let counter = 0;
  for (const docSnap of snapshot.docs) {
    batch.delete(docSnap.ref);
    counter += 1;
    if (counter === 400) {
      await batch.commit();
      batch = db.batch();
      counter = 0;
    }
  }
  if (counter > 0) {
    await batch.commit();
  }
  console.log(`🧹 Colección limpiada: ${name}`);
};

const wipeCollections = async () => {
  for (const name of COLLECTIONS_TO_CLEAN) {
    await wipeCollection(name);
  }
};

async function seed() {
  console.log("🌱 Sembrando datos de prueba...\n");
  console.log(
    includeDemoData
      ? "📦 Modo demo activo (--with-demo): se cargarán ejemplos en contenido/lives/eventos."
      : "🚫 Modo esencial: solo se crearán usuarios base. Usa --with-demo si necesitas datos de ejemplo."
  );
  await wipeCollections();

  // Crear usuarios de prueba
const users = [
    {
      email: "admin@marketineta.com",
      password: "Admin123!",
      displayName: "Admin Demo",
    rol: "ADMIN"
    },
    {
      email: "dev@marketineta.com",
      password: "Dev123!",
      displayName: "Dev Demo",
    rol: "DEV"
    },
    {
      email: "usuario@marketineta.com",
      password: "User123!",
      displayName: "Usuario Demo",
    rol: "USUARIO"
    }
  ];
const userUids: Record<string, string> = {};

  for (const u of users) {
    try {
      const userRecord = await auth.createUser({
        email: u.email,
        password: u.password,
        displayName: u.displayName,
        emailVerified: true
      });

      const normalizedUsername = normalizeUsername(u.displayName);

      const now = new Date().toISOString();

      await db
        .collection("usuarios")
        .doc(userRecord.uid)
        .set({
          uid: userRecord.uid,
          nombreUsuario: normalizedUsername,
          nombre: u.displayName,
          correo: u.email,
          telefono: "+1234567890",
          rol: u.rol,
          membresia: {
            activa: u.rol !== "USUARIO",
            tipo: u.rol === "USUARIO" ? null : "mensual"
          },
          contacto: {
            email: {
              valor: u.email,
              verificado: true,
              verificadoEn: now
            },
            telefono: {
              valor: "+1234567890",
              verificado: true,
              verificadoEn: now
            }
          },
          preferencias: {
            canalCodigo: "email"
          },
          estadoBaneo: {
            activo: false,
            motivo: null,
            fechaFin: null
          },
          creadoEn: now
        });

      await db.collection("usernames").doc(normalizedUsername).set({ uid: userRecord.uid });
      userUids[u.rol] = userRecord.uid;

      console.log(`✅ Usuario creado: ${u.email} (${u.rol})`);
    } catch (err: unknown) {
      const error = err as { code?: string };
      if (error.code === "auth/email-already-exists") {
        console.log(`⏭️  Usuario ya existe: ${u.email}`);
      } else {
        console.error(`❌ Error creando ${u.email}:`, err);
      }
    }
  }

  if (includeDemoData) {
    // Crear contenido de prueba
    const contenido = [
      {
        id: "video-1",
        titulo: "Introducción al Marketing Digital",
        descripcion: "Aprende los fundamentos del marketing digital moderno con estrategias probadas.",
        urlVideo: "https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4",
        tipo: "video",
        fechaPublicacion: new Date().toISOString(),
        tags: ["marketing", "digital", "fundamentos"],
        miniaturaUrl: "https://picsum.photos/seed/video1/640/360",
        streams: [
          { label: "720p", url: "https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4" },
          { label: "480p", url: "https://sample-videos.com/video321/mp4/480/big_buck_bunny_480p_1mb.mp4" }
        ],
        duracionSegundos: 420,
        categoria: "curso",
        requiereMembresia: true
      },
      {
        id: "video-2",
        titulo: "SEO Avanzado 2025",
        descripcion: "Técnicas avanzadas de posicionamiento para dominar los buscadores.",
        urlVideo: "https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_2mb.mp4",
        tipo: "video",
        fechaPublicacion: new Date().toISOString(),
        tags: ["seo", "google", "posicionamiento"],
        miniaturaUrl: "https://picsum.photos/seed/video2/640/360",
        streams: [
          { label: "1080p", url: "https://sample-videos.com/video321/mp4/1080/big_buck_bunny_1080p_1mb.mp4" },
          { label: "720p", url: "https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_2mb.mp4" }
        ],
        duracionSegundos: 600,
        categoria: "recurso",
        requiereMembresia: true
      },
      {
        id: "live-1",
        titulo: "Live: Q&A con el equipo",
        descripcion: "Sesión en vivo respondiendo preguntas de la comunidad.",
        urlVideo: "https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4",
        tipo: "live",
        fechaPublicacion: new Date(Date.now() + 86400000).toISOString(),
        tags: ["live", "comunidad", "qa"],
        miniaturaUrl: "https://picsum.photos/seed/live1/640/360",
        streams: [
          { label: "Live", url: "https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4" }
        ],
        categoria: "replay",
        requiereMembresia: true
      }
    ];

    for (const c of contenido) {
      await db.collection("contenido").doc(c.id).set(c);
      console.log(`✅ Contenido creado: ${c.titulo}`);
    }

    // Crear mensajes de foro de prueba
    const mensajes = [
      {
        id: "msg-1",
        usuarioUid: "system",
        nombreMostrar: "Sistema",
        rol: "ADMIN",
        mensaje: "¡Bienvenidos al foro de Marketing Magnetico! 🎉",
        fecha: new Date().toISOString()
      },
      {
        id: "msg-2",
        usuarioUid: "system",
        nombreMostrar: "Dev Demo",
        rol: "DEV",
        mensaje: "Recuerden revisar el nuevo contenido de SEO, está increíble.",
        fecha: new Date().toISOString()
      }
    ];

    for (const m of mensajes) {
      await db.collection("foro_mensajes").doc(m.id).set(m);
      console.log(`✅ Mensaje de foro creado: ${m.id}`);
    }

    // Crear eventos de prueba
    const adminUid = userUids.ADMIN ?? "system";
    const eventos = [
      {
        id: "evento-1",
        titulo: "Webinar: Tendencias 2025",
        descripcion: "Descubre las tendencias de marketing que dominarán el próximo año.",
        fechaInicio: new Date(Date.now() + 7 * 86400000).toISOString(),
        fechaFin: new Date(Date.now() + 7 * 86400000 + 2 * 3600000).toISOString(),
        estado: "programado",
        tipo: "webinar",
        anfitrion: "Equipo Marketing Magnetico",
        etiquetas: ["tendencias", "estrategia"],
        portadaUrl: "https://picsum.photos/seed/evento1/960/540",
        accesoUrl: "https://marketineta.com/evento/webinar-tendencias",
        creadoPor: adminUid,
        creadoEn: new Date().toISOString(),
        actualizadoEn: new Date().toISOString()
      },
      {
        id: "evento-2",
        titulo: "Taller práctico de Ads",
        descripcion: "Aprende a crear campañas efectivas en Meta y Google.",
        fechaInicio: new Date(Date.now() + 14 * 86400000).toISOString(),
        fechaFin: new Date(Date.now() + 14 * 86400000 + 3 * 3600000).toISOString(),
        estado: "programado",
        tipo: "taller",
        anfitrion: "Equipo Marketing Magnetico",
        etiquetas: ["ads", "meta", "google"],
        portadaUrl: "https://picsum.photos/seed/evento2/960/540",
        accesoUrl: "https://marketineta.com/evento/taller-ads",
        creadoPor: adminUid,
        creadoEn: new Date().toISOString(),
        actualizadoEn: new Date().toISOString()
      }
    ];

    for (const e of eventos) {
      await db.collection("eventos").doc(e.id).set(e);
      console.log(`✅ Evento creado: ${e.titulo}`);
    }

    // Crear lives de prueba
    const lives = [
      {
        id: "live-session-1",
        titulo: "Oficina abierta con el equipo DEV",
        descripcion: "Sesión para responder dudas técnicas y revisar estrategias en vivo.",
        hostUid: userUids.DEV ?? adminUid,
        hostNombre: "Dev Demo",
        estado: "scheduled",
        inicioProgramado: new Date(Date.now() + 2 * 86400000).toISOString(),
        streamUrl: "https://stream.mocketineta.test/live/dev-session",
        chatHabilitado: true,
        etiquetas: ["live", "comunidad"],
        portadaUrl: "https://picsum.photos/seed/live2/960/540"
      }
    ];

    for (const live of lives) {
      await db.collection("lives").doc(live.id).set(live);
      console.log(`✅ Live programado: ${live.titulo}`);
    }
  } else {
    console.log("ℹ️  Contenido demo omitido. Las secciones mostrarán 'Proximamente...' hasta que subas material real desde el panel.");
  }

  console.log("\n🎉 ¡Datos de prueba sembrados exitosamente!");
  console.log("\n📋 Credenciales de prueba:");
  console.log("   Admin:   admin@marketineta.com / Admin123!");
  console.log("   Dev:     dev@marketineta.com / Dev123!");
  console.log("   Usuario: usuario@marketineta.com / User123!");

  process.exit(0);
}

seed().catch((err) => {
  console.error("Error en seed:", err);
  process.exit(1);
});

