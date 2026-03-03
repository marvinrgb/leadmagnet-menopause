'use server'

import { GoogleGenerativeAI } from "@google/generative-ai";
import { Resend } from 'resend';

// Types
export interface QuizAnswers {
  age?: string;
  cycle?: string;
  goal?: string;
  [key: string]: string | undefined;
}

interface EmailData {
  email: string;
  firstName: string;
  answers: QuizAnswers;
  shortAnalysis: string;
  detailedAnalysis: string;
}

// Clients & Keys
const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
const RESEND_API_KEY = process.env.NEXT_PUBLIC_RESEND_API_KEY || 're_LpZ8Tvrw_3HHcBdY1v2waK22uJBuyhS4a';

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY || "");
const resend = new Resend(RESEND_API_KEY);

/**
 * Generates the short AI analysis for the UI teaser (Fast latency)
 */
export async function getShortAnalysis(answers: QuizAnswers, name: string) {
  console.log(`[Gemini Action] Generating short preview for ${name}`);

  if (!GEMINI_API_KEY) {
    return `Liebe ${name}, basierend auf deinen Angaben scheinst du dich in einer Phase hormoneller Umstellung zu befinden. Achte besonders auf ausreichend Schlaf.`;
  }

  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  const prompt = `Basierend auf diesen Antworten [${JSON.stringify(answers)}] einer Frau namens ${name} in den Wechseljahren: 
  Erstelle eine kurze, empathische Zusammenfassung (2 Sätze), in der du sie direkt mit ihrem Namen ansprichst. 
  Nenne zusätzlich 2 konkrete kurze Tipps. 
  Tonfall: Professionell, medizinisch fundiert, aber nahbar. Sprache: Deutsch.`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("[Gemini Action] Short Analysis Error:", error);
    return `Liebe ${name}, wir analysieren gerade dein Profil. Deine ersten Ergebnisse zeigen, dass wir gemeinsam an deiner Balance arbeiten können.`;
  }
}

/**
 * Generates a comprehensive, detailed analysis for the email (High quality)
 */
export async function getDetailedAnalysis(answers: QuizAnswers, name: string) {
  console.log(`[Gemini Action] Generating detailed report for ${name}`);

  if (!GEMINI_API_KEY) return "Ein detaillierter Bericht konnte nicht erstellt werden.";

  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  
  const prompt = `Basierend auf diesen Antworten [${JSON.stringify(answers)}] einer Frau namens ${name} in den Wechseljahren: 
  Erstelle ein ausführliches, strukturiertes Hormon-Dossier. 
  Gliedere es in folgende Abschnitte:
  1. Analyse deines Status Quo
  2. Was in deinem Körper gerade passiert
  3. Dein individueller 4-Wochen-Aktionsplan
  4. Gezielte Empfehlungen für Ernährung, Supplements & Lifestyle passend zu ihrem Ziel '${answers.goal}'
  
  Tonfall: Professionell, tiefgreifend, empathisch, motivierend und medizinisch fundiert. 
  WICHTIG: Nutze NUR Markdown-Überschriften (##), Fettdruck (**) und einfache Listen (-). 
  Keine HTML-Tags, keine Sonderzeichen wie # (außer für Überschriften).
  Sprache: Deutsch. 
  Länge: Sehr ausführlich (ca. 600-800 Wörter).`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("[Gemini Action] Detailed Analysis Error:", error);
    return "Leider gab es ein Problem bei der Erstellung deines detaillierten Dossiers.";
  }
}

/**
 * Sends the final email with BOTH analyses
 */
export async function sendAnalysisEmail(data: EmailData) {
  console.log(`[Resend Action] Sending detailed email to ${data.email}`);

  const { email, firstName, answers, shortAnalysis, detailedAnalysis } = data;

  /**
   * More robust Markdown to HTML converter for Email clients
   */
  const cleanFormat = (text: string) => {
    return text
      // Handle Bold
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      // Handle Headers (H2)
      .replace(/^## (.*$)/gim, '<h2 style="color: #8BA888; font-family: serif; margin-top: 30px; margin-bottom: 15px; border-bottom: 1px solid #E5E1D8; padding-bottom: 5px;">$1</h2>')
      // Handle Lists
      .replace(/^\- (.*$)/gim, '<li style="margin-bottom: 8px;">$1</li>')
      // Wrap lists in UL
      .replace(/(<li.*<\/li>)/gms, '<ul style="padding-left: 20px; color: #4A4A4A;">$1</ul>')
      // Handle Line breaks (only those not inside tags)
      .split('\n')
      .map(line => line.trim() === '' ? '<br>' : (line.startsWith('<') ? line : `<p style="margin-bottom: 10px;">${line}</p>`))
      .join('');
  };

  try {
    const { error } = await resend.emails.send({
      from: 'Menopause-Guide <menopause@marvinrgb.de>',
      to: email,
      subject: `Dein ausführliches Hormon-Profil ist bereit, ${firstName}!`,
      html: `
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #2D3436; max-width: 650px; margin: 0 auto; line-height: 1.7; background-color: #FDFBF7; padding: 40px; border-radius: 20px; border: 1px solid #DCD9D1;">
          <h1 style="color: #8BA888; font-family: serif; text-align: center; font-size: 32px; margin-bottom: 10px;">Dein Dossier</h1>
          <p style="text-align: center; color: #636E72; font-size: 14px; text-transform: uppercase; tracking: 2px;">Exklusiv erstellt für ${firstName}</p>
          
          <div style="background-color: #FFFFFF; border-left: 5px solid #8BA888; padding: 25px; margin: 35px 0; border-radius: 4px; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
            <h3 style="margin-top: 0; color: #8BA888; font-size: 18px;">Auf einen Blick</h3>
            <div style="font-style: italic; color: #4A4A4A;">
              ${shortAnalysis.replace(/\n/g, '<br>')}
            </div>
          </div>

          <div style="color: #2D3436; font-size: 16px;">
            ${cleanFormat(detailedAnalysis)}
          </div>

          <div style="text-align: center; margin: 50px 0;">
            <p style="margin-bottom: 20px; color: #636E72; font-size: 16px;">Möchtest du noch tiefer in deine hormonelle Gesundheit eintauchen?</p>
            <a href="https://your-app-download-link.com" style="background-color: #8BA888; color: #ffffff; padding: 18px 35px; text-decoration: none; border-radius: 50px; font-weight: bold; display: inline-block; box-shadow: 0 4px 15px rgba(139, 168, 136, 0.4); font-size: 16px;">
              App herunterladen für ein personalisiertes Hormonprofil
            </a>
          </div>

          <div style="margin-top: 50px; padding: 30px; background-color: #FFFFFF; border-radius: 15px; border: 1px dashed #DCD9D1;">
            <h3 style="color: #8BA888; margin-top: 0;">Deine Quiz-Daten:</h3>
            <table style="width: 100%; font-size: 14px; color: #636E72;">
              <tr><td style="padding: 5px 0;"><strong>Alter:</strong></td><td style="text-align: right;">${answers.age}</td></tr>
              <tr><td style="padding: 5px 0;"><strong>Zyklus:</strong></td><td style="text-align: right;">${answers.cycle}</td></tr>
              <tr><td style="padding: 5px 0;"><strong>Ziel:</strong></td><td style="text-align: right;">${answers.goal}</td></tr>
            </table>
          </div>

          <p style="margin-top: 60px; text-align: center; font-size: 12px; color: #A0A0A0; line-height: 1.4;">
            &copy; 2024 Menopause Guide. Alle Rechte vorbehalten.<br>
            Diese E-Mail wurde automatisch erstellt. Bitte antworte nicht direkt auf diese Nachricht.
          </p>
        </div>
      `,
    });

    if (error) {
      console.error("[Resend Action] Email Error:", error);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (error: unknown) {
    console.error("[Resend Action] Critical Exception:", error);
    const message = error instanceof Error ? error.message : "An unknown error occurred";
    return { success: false, error: message };
  }
}
