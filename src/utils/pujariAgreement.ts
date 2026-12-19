// Pujari (Archaka) Service Agreement: the terms shown on the application form,
// and a printable copy (the browser's "Save as PDF") for the pujari and Super Admin.
import { Platform, Alert } from 'react-native';

export const AGREEMENT_VERSION = '2026-11b';
export const RENEWAL_FEE = 2999;   // ₹ per year, from the 2nd year (the 1st year is free)

/** Last day of the 1-year agreement that starts on `from` (YYYY-MM-DD), e.g. 2026-11-23 -> 2027-11-22. */
export function oneYearEnd(from: string): string {
  const d = new Date(`${from}T00:00:00`);
  if (isNaN(d.getTime())) return '';
  const e = new Date(d); e.setFullYear(d.getFullYear() + 1); e.setDate(e.getDate() - 1);
  return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, '0')}-${String(e.getDate()).padStart(2, '0')}`;
}

export const AGREEMENT_TERMS: { title: string; text: string }[] = [
  { title: 'Engagement', text: 'The Archaka agrees to perform poojas, homams, abhishekams and other sevas booked by devotees through Sri Pooja Homam, as an independent service provider. This agreement does not make the Archaka an employee of Aatreya Infotech Systems LLP.' },
  { title: 'Period', text: 'This agreement is valid for 1 year from the start date stated above.' },
  { title: 'First year free', text: 'There is no charge to join. The first year of this agreement is free of charge for the Archaka.' },
  { title: 'Performing sevas', text: 'The Archaka will perform every seva according to shastra and sampradaya, on the booked date and time, and will include the devotee\'s name, gotra and nakshatra in the sankalpam. The Archaka will keep the place clean, wear traditional dress and treat every devotee with respect.' },
  { title: 'Live darshan and photos', text: 'The Archaka agrees that sevas may be streamed live, recorded or photographed for the devotees who booked them and for Sri Pooja Homam.' },
  { title: 'Revenue share: Pujari 70% · Aatreya 30%', text: 'For every seva booked and paid through Sri Pooja Homam, the Archaka receives 70% of the seva amount as dakshina, and Aatreya Infotech Systems LLP keeps 30% as its platform service fee. The Archaka\'s 70% share is shown in the Pujari wallet and paid to the UPI ID given in this form after the seva is marked completed.' },
  { title: 'Devotee payments', text: 'The Archaka will not ask devotees booked through Sri Pooja Homam for any extra money or direct payment for the booked seva.' },
  { title: 'Cancellation', text: 'If the Archaka cannot perform a booked seva, the Archaka will inform Sri Pooja Homam at least 24 hours before. Repeated absence may end this agreement. Refunds to devotees are handled by Sri Pooja Homam.' },
  { title: 'Privacy', text: 'Devotee details (names, gotra, phone numbers, addresses) are confidential and will be used only to perform the booked seva.' },
  { title: 'Identity details', text: 'The Archaka confirms that the details and photo in this form are true. The Aadhaar number is used only to verify identity. The Archaka will inform Sri Pooja Homam of any change in address, phone number or UPI ID.' },
  { title: 'Ending the agreement', text: 'Either party may end this agreement with 15 days\' written notice. Sri Pooja Homam may end it at once in case of misconduct, fraud or repeated complaints from devotees.' },
  { title: 'Disputes', text: 'Both parties will first try to settle any dispute amicably. Otherwise it is subject to the laws of India and the courts at the registered office of Aatreya Infotech Systems LLP.' },
  { title: 'From 2nd year: Annual renewal ₹2,999 / year', text: 'To continue after the first (free) year, the Archaka renews this agreement every year by paying the annual renewal charge of ₹2,999 to Aatreya Infotech Systems LLP before the end date. If it is not renewed, the pujari account may be paused until renewal.' },
];

const esc = (v: any) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

const fmtDate = (v?: string | null) => {
  if (!v) return '';
  const d = new Date(String(v).length <= 10 ? `${v}T00:00:00` : String(v));
  return isNaN(d.getTime()) ? String(v) : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export type AgreementData = {
  id?: string;
  full_name: string; address: string; mobile: string; email: string; upi_id: string;
  aadhaar?: string; aadhaar_masked?: string;
  from_date: string; to_date: string;
  photo?: string;
  status?: string; created_at?: string; accepted_at?: string; reviewed_at?: string;
};

export function agreementHtml(a: AgreementData): string {
  const aadhaar = a.aadhaar ? String(a.aadhaar).replace(/(\d{4})(?=\d)/g, '$1 ') : (a.aadhaar_masked || '');
  const no = a.id ? 'SPH-PA-' + String(a.id).replace(/-/g, '').slice(0, 8).toUpperCase() : '';
  const status = a.status === 'approved' ? `Approved on ${fmtDate(a.reviewed_at)}`
    : a.status === 'rejected' ? 'Not approved'
    : 'Submitted, waiting for Super Admin approval';
  const rows: [string, string][] = [
    ['Full name', a.full_name], ['Full address', a.address], ['Aadhaar number', aadhaar],
    ['Mobile number', a.mobile], ['Email', a.email], ['UPI ID (for payments)', a.upi_id],
    ['Agreement period', `${fmtDate(a.from_date)} to ${fmtDate(a.to_date)} (1 year, free)`],
    ['Renewal from 2nd year', `₹${RENEWAL_FEE.toLocaleString('en-IN')} per year`],
  ];
  return `<!doctype html><html><head><meta charset="utf-8"><title>Pujari Service Agreement ${esc(a.full_name)}</title>
<style>
  @page { size: A4; margin: 16mm; }
  * { box-sizing: border-box; }
  body { font-family: 'DM Sans', 'Noto Sans Telugu', Arial, sans-serif; color: #2B1414; font-size: 12.5px; line-height: 1.55; margin: 0; }
  .head { text-align: center; border-bottom: 3px double #B8862F; padding-bottom: 10px; margin-bottom: 14px; }
  .brand { font-size: 20px; font-weight: 800; color: #5B1717; letter-spacing: .5px; }
  .te { font-size: 15px; color: #8E2B2B; font-weight: 700; }
  h1 { font-size: 17px; margin: 8px 0 2px; color: #3A0E0E; text-transform: uppercase; letter-spacing: 1px; }
  .meta { display: flex; justify-content: space-between; font-size: 11.5px; color: #6B4A40; margin-bottom: 10px; }
  .grid { display: flex; gap: 16px; align-items: flex-start; }
  table { border-collapse: collapse; width: 100%; }
  td { border: 1px solid #D9C3A0; padding: 6px 9px; vertical-align: top; }
  td.k { width: 34%; background: #FBF3E4; font-weight: 700; color: #5B1717; }
  .photo { width: 120px; height: 150px; border: 1px solid #D9C3A0; object-fit: cover; flex-shrink: 0; background: #FBF3E4; }
  h2 { font-size: 13.5px; color: #5B1717; margin: 16px 0 6px; border-bottom: 1px solid #E5D3B3; padding-bottom: 3px; }
  ol { padding-left: 18px; margin: 0; }
  li { margin-bottom: 5px; }
  .decl { margin-top: 12px; padding: 9px 11px; background: #FBF3E4; border-left: 3px solid #B8862F; }
  .sign { display: flex; justify-content: space-between; margin-top: 34px; gap: 30px; }
  .sign div { flex: 1; border-top: 1px solid #2B1414; padding-top: 5px; text-align: center; font-size: 11.5px; }
  .status { margin-top: 14px; font-size: 11.5px; color: #6B4A40; text-align: center; }
</style></head><body>
  <div class="head">
    <div class="brand">SRI POOJA HOMAM</div>
    <div class="te">శ్రీ పూజా హోమం · అర్చక సేవా ఒప్పంద పత్రం</div>
    <h1>Pujari (Archaka) Service Agreement</h1>
    <div style="font-size:11px;color:#6B4A40">Aatreya Infotech Systems LLP · sri.aatreya.org</div>
  </div>
  <div class="meta"><span>${no ? 'Agreement No: <b>' + esc(no) + '</b>' : ''}</span><span>Date: <b>${esc(fmtDate(a.accepted_at || a.created_at) || fmtDate(new Date().toISOString()))}</b></span></div>
  <div class="grid">
    <table>${rows.map(([k, v]) => `<tr><td class="k">${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</table>
    ${a.photo ? `<img class="photo" src="${esc(a.photo)}" alt="Photo">` : '<div class="photo"></div>'}
  </div>
  <h2>Terms of service</h2>
  <ol>${AGREEMENT_TERMS.map((t) => `<li><b>${esc(t.title)}.</b> ${esc(t.text)}</li>`).join('')}</ol>
  <div class="decl">I, <b>${esc(a.full_name)}</b>, have read and understood this agreement, and I agree to all its terms. The details given above are true.</div>
  <div class="sign"><div>Signature of the Archaka<br>${esc(a.full_name)}</div><div>For Aatreya Infotech Systems LLP<br>(Sri Pooja Homam – Super Admin)</div></div>
  <div class="status">Status: ${esc(status)} · Agreement version ${AGREEMENT_VERSION}</div>
</body></html>`;
}

/** Opens the print dialog with the agreement; choose "Save as PDF" to download it. */
export function printAgreement(a: AgreementData) {
  if (Platform.OS !== 'web' || typeof document === 'undefined') {
    Alert.alert('Agreement PDF', 'Please open sri.aatreya.org on a computer or phone browser to download the agreement PDF.');
    return;
  }
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  Object.assign(frame.style, { position: 'fixed', right: '0', bottom: '0', width: '0', height: '0', border: '0' });
  document.body.appendChild(frame);
  const doc = frame.contentWindow?.document;
  if (!doc) return;
  doc.open(); doc.write(agreementHtml(a)); doc.close();
  const go = () => {
    try { frame.contentWindow?.focus(); frame.contentWindow?.print(); } catch {}
    setTimeout(() => frame.remove(), 60000);
  };
  const img = doc.querySelector('img');
  if (img && !(img as HTMLImageElement).complete) { img.addEventListener('load', go); img.addEventListener('error', go); }
  else setTimeout(go, 300);
}
