// Kursalarm GBP/EUR: meldet jede Bewegung von mindestens 1 % seit der letzten Meldung.
import {readFile, writeFile} from 'node:fs/promises';
import {realpathSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

export const THRESHOLD = 0.01;
const de = (v, d) => v.toLocaleString('de-DE', {minimumFractionDigits: d, maximumFractionDigits: d});
const day = iso => iso.split('-').reverse().join('.');

// Reine Entscheidungslogik: liefert den neuen Stand und ggf. die Nachricht.
export function decide(state, rate, date) {
  if (!state?.refRate) return {
    state: {refRate: rate, refDate: date, lastDate: date, lastRate: rate},
    message: {title: 'GBP-Kursalarm ist aktiv', message: `Ausgangskurs: 1 £ = ${de(rate, 4)} € (${day(date)}). Du hörst von mir ab 1 % Veränderung.`}
  };
  if (date <= state.lastDate) return {state, message: null};   // kein neuer Kurs
  const change = rate / state.refRate - 1;
  const seen = {...state, lastDate: date, lastRate: rate};
  if (Math.abs(change) < THRESHOLD - 1e-9) return {state: seen, message: null};
  const up = change > 0;
  return {
    state: {...seen, refRate: rate, refDate: date},
    message: {
      title: `${up ? '📈' : '📉'} Pfund ${up ? '+' : '−'}${de(Math.abs(change) * 100, 2)} % zum Euro`,
      message: `1 £ = ${de(rate, 4)} € (${day(date)}), vorher ${de(state.refRate, 4)} € (${day(state.refDate)}). 1.000 £ sind jetzt ${de(rate * 1000, 2)} €.`
    }
  };
}

async function notify(msg) {
  if (process.env.DRY_RUN) return console.log('PROBELAUF, nicht gesendet:', msg);
  const topic = process.env.NTFY_TOPIC;
  if (!topic) throw new Error('NTFY_TOPIC fehlt');
  const body = {topic, ...msg};
  if (process.env.APP_URL) body.click = process.env.APP_URL;
  const res = await fetch('https://ntfy.sh/', {method: 'POST', body: JSON.stringify(body), signal: AbortSignal.timeout(20000)});
  if (!res.ok) throw new Error(`ntfy antwortet mit ${res.status}`);
}

async function main() {
  if (process.env.TEST === 'true') return notify({title: 'Testnachricht', message: 'Der GBP-Kursalarm erreicht dein iPhone.'});
  const file = new URL('state.json', import.meta.url);
  let state = null;
  try { state = JSON.parse(await readFile(file, 'utf8')); }
  catch (e) { if (e.code !== 'ENOENT') throw e; }
  const res = await fetch('https://api.frankfurter.dev/v1/latest?base=GBP&symbols=EUR', {signal: AbortSignal.timeout(20000)});
  if (!res.ok) throw new Error(`Kursabruf fehlgeschlagen: ${res.status}`);
  const data = await res.json();
  if (!(data.rates?.EUR > 0) || !data.date) throw new Error('Antwort ohne Kurs');
  const result = decide(state, data.rates.EUR, data.date);
  // Erst senden, dann speichern: schlägt das Senden fehl, wird beim nächsten Lauf erneut gemeldet.
  if (result.message) await notify(result.message);
  if (!process.env.DRY_RUN) await writeFile(file, JSON.stringify(result.state, null, 2) + '\n');
  console.log(data.date, data.rates.EUR, result.message ? 'Meldung ausgelöst' : 'keine Meldung');
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) await main();
