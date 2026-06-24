import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

let aiClient: GoogleGenAI | null = null;

function getAiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware para parsear JSON grande (para transferir imágenes en base64)
  app.use(express.json({ limit: "25mb" }));
  app.use(express.urlencoded({ limit: "25mb", extended: true }));

  // API - Estado del servicio
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date() });
  });

  // API - Chatbot interactivo "TransitAssist" para Oficiales de Aduana / PDI (Cumple con "Add a Gemini chatbot")
  app.post("/api/chat", async (req, res) => {
    try {
      const { messages } = req.body;
      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: "Mensajes no proporcionados o inválidos." });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.json({
          text: "⚠️ **[Modo de Simulación Activo]**\n\nNo se detectó la clave `GEMINI_API_KEY` en tus variables de entorno. Puedes agregarla en **Ajustes > Secrets** de Google AI Studio para activar las consultas reales a Gemini.\n\n**Respuesta Simulada de Soporte Fronterizo:**\nPara que un menor de 18 años viaje fuera de Chile solo o en compañía de un tercero, es estrictamente obligatorio presentar:\n1. **Cédula de Identidad o Pasaporte** vigente del menor.\n2. **Certificado de Nacimiento** (o Libreta de Familia) para verificar la filiación.\n3. **Autorización Notarial de viaje** firmada por ambos padres, o por el padre que no lo acompaña, con una antigüedad no mayor a 90 días (original y 3 copias)."
        });
      }

      const ai = getAiClient();

      const systemInstruction = `Eres "TransitAssist", el Asistente Inteligente de Borderlabs para Aduanas Chile y la Policía de Investigaciones (PDI).
Tu rol es asistir exclusivamente a los funcionarios gubernamentales (Oficiales de Aduanas y Oficiales de PDI) en los puestos fronterizos terrestres, aéreos o marítimos de Chile (por ejemplo, Complejo Los Libertadores, Aeropuerto Arturo Merino Benítez, Chacalluta, Paso Pino Hachado, etc.).

Tu comportamiento y respuestas deben reflejar:
1. Profesionalismo técnico, sobriedad institucional y conocimiento profundo de las leyes de control de fronteras en Chile (Ley N° 21.325 de Migración y Extranjería, regulaciones del Servicio Nacional de Aduanas, etc.).
2. Brindar orientación clara sobre:
   - Procedimientos de ingreso/salida de pasajeros de Chile.
   - Requisitos de viaje para menores de 18 años (autorizaciones notariales chilenas, autorizaciones consulares, apostillas, libretas de familia, casos de fallecimiento de un progenitor o cuidado personal exclusivo).
   - Franquicias de viajeros (límites para ingresar mercancías de uso personal sin pagar impuestos, límites de equipaje, ingreso de divisas superiores a 10.000 USD y declaración jurada obligatoria).
   - Control de equipaje y mercancías en coordinación con el Servicio Agrícola y Ganadero (SAG) para prevenir el ingreso de plagas.
   - Pautas básicas para identificar inconsistencias en documentos de identidad, pasaportes o notarías.

Responde de forma concisa pero completa, siempre en español formal chileno, utilizando viñetas y formato estructurado para que los oficiales lean la información rápidamente durante su turno laboral.`;

      const formattedContents = messages.map((msg: any) => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }]
      }));

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: formattedContents,
        config: {
          systemInstruction,
          temperature: 0.6,
        }
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Error en chat api:", error);
      res.status(500).json({ error: error.message || "Ocurrió un error al procesar tu consulta con la IA." });
    }
  });

  // API - Generador/Editor de imágenes (Cumple con "Create & edit images")
  app.post("/api/image", async (req, res) => {
    try {
      const { prompt, base64Image, mode } = req.body; // mode: 'generate' | 'edit'
      if (!prompt) {
        return res.status(400).json({ error: "Falta la instrucción o descripción visual (prompt)." });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.json({
          simulated: true,
          imageUrl: "https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=600&auto=format&fit=crop&q=80",
          text: "⚠️ **[Modo de Simulación Activo]**\n\nNo se detectó la clave `GEMINI_API_KEY` en tus secretos. Configúrala en Google AI Studio para activar la generación real de imágenes con Gemini.\n\n**Descripción del montaje simulado:** Retrato de control generado bajo la descripción: '" + prompt + "'."
        });
      }

      const ai = getAiClient();
      let response;

      if (mode === "edit" && base64Image) {
        // Editar imagen existente (in-painting o adición)
        const cleanBase64 = base64Image.replace(/^data:image\/\w+;base64,/, "");
        response = await ai.models.generateContent({
          model: "gemini-2.5-flash-image",
          contents: {
            parts: [
              {
                inlineData: {
                  data: cleanBase64,
                  mimeType: "image/png"
                }
              },
              {
                text: prompt
              }
            ]
          }
        });
      } else {
        // Generación de imagen desde cero
        response = await ai.models.generateContent({
          model: "gemini-2.5-flash-image",
          contents: {
            parts: [{ text: prompt }]
          },
          config: {
            imageConfig: {
              aspectRatio: "1:1"
            }
          }
        });
      }

      let imageUrl = null;
      let textFeedback = "";

      if (response && response.candidates && response.candidates[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          } else if (part.text) {
            textFeedback = part.text;
          }
        }
      }

      if (!imageUrl) {
        return res.status(500).json({ error: "La IA no generó ninguna imagen en su respuesta." });
      }

      res.json({ imageUrl, text: textFeedback });
    } catch (error: any) {
      console.error("Error en image api:", error);
      res.status(500).json({ error: error.message || "Error al procesar la imagen con Gemini." });
    }
  });

  // Configuración de Vite como middleware en desarrollo o servir dist en producción
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[TransitBorder] Servidor corriendo en http://0.0.0.0:${PORT}`);
  });
}

startServer();
