import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Image, Platform } from 'react-native';

const SIGNATURE_ASSET = require('../assets/images/doctor-signature.png');

const resolveAssetToDataUri = async (assetModule) => {
  try {
    const resolved = Image.resolveAssetSource(assetModule);
    const uri = resolved?.uri;
    if (!uri) return null;
    if (uri.startsWith('data:')) return uri;
    const response = await fetch(uri);
    const blob = await response.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === 'string' ? reader.result : uri);
      reader.onerror = () => resolve(uri);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
};

const escapeHtml = (value = '') =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const isValidValue = (val) => {
  if (val === undefined || val === null) return false;
  const str = String(val).trim();
  return str !== '' && str !== '-' && str !== 'undefined' && str !== 'null';
};

const renderInfoCells = (entries = []) =>
  entries
    .filter(([, val]) => isValidValue(val))
    .map(
      ([label, val]) => `
      <div class="info-cell">
        <div class="info-label">${escapeHtml(label)}</div>
        <div class="info-value">${escapeHtml(val)}</div>
      </div>`
    )
    .join('');

const BASE_CSS = `
  @page {
    size: A4;
    margin: 14mm;
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
    color: #0F172A;
    background: #FFFFFF;
    font-size: 13px;
    line-height: 1.5;
  }
  .watermark {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) rotate(-32deg);
    font-size: 44px;
    font-weight: 900;
    letter-spacing: 2px;
    color: rgba(0, 71, 171, 0.065);
    white-space: nowrap;
    pointer-events: none;
    z-index: 0;
    text-transform: uppercase;
  }
  .page {
    position: relative;
    z-index: 1;
    min-height: 96vh;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 20px 24px;
    border: 1.5px solid #E2E8F0;
    border-radius: 12px;
  }
  .main-content {
    flex: 1;
  }
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 3px solid #0047AB;
    padding-bottom: 14px;
    margin-bottom: 20px;
  }
  .brand-name {
    font-size: 22px;
    font-weight: 800;
    color: #0047AB;
    letter-spacing: 0.4px;
  }
  .brand-sub {
    font-size: 11px;
    color: #64748B;
    margin-top: 3px;
  }
  .doc-badge {
    background: #EFF6FF;
    color: #0047AB;
    border: 1.5px solid #BFDBFE;
    padding: 7px 15px;
    border-radius: 20px;
    font-weight: 800;
    font-size: 11.5px;
    text-transform: uppercase;
    letter-spacing: 0.6px;
  }
  .info-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    background: rgba(248, 250, 252, 0.92);
    border: 1px solid #E2E8F0;
    border-radius: 10px;
    padding: 14px 16px;
    margin-bottom: 20px;
  }
  .info-cell {
    width: 48%;
  }
  .info-label {
    font-size: 10px;
    text-transform: uppercase;
    color: #64748B;
    font-weight: 700;
    letter-spacing: 0.5px;
  }
  .info-value {
    font-size: 13px;
    font-weight: 700;
    color: #0F172A;
    margin-top: 2px;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 10px;
    margin-bottom: 18px;
  }
  th {
    background: #0047AB;
    color: #FFFFFF;
    text-align: left;
    padding: 10px 10px;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.4px;
  }
  td {
    padding: 10px 10px;
    border-bottom: 1px solid #E2E8F0;
    font-size: 12px;
    vertical-align: top;
  }
  tr:nth-child(even) td {
    background: rgba(248, 250, 252, 0.85);
  }
  .section-title {
    font-size: 13px;
    font-weight: 800;
    color: #0047AB;
    margin: 18px 0 8px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .box {
    background: rgba(248, 250, 252, 0.92);
    border: 1px solid #E2E8F0;
    border-radius: 10px;
    padding: 14px 16px;
    margin-bottom: 16px;
    white-space: pre-line;
  }
  .status-pill {
    display: inline-block;
    padding: 3px 10px;
    border-radius: 12px;
    font-size: 11px;
    font-weight: 700;
    background: #DCFCE7;
    color: #166534;
  }
  .status-pending {
    background: #FEF3C7;
    color: #92400E;
  }
  .status-failed {
    background: #FEE2E2;
    color: #DC2626;
  }
  .total-row {
    background: #EFF6FF !important;
    font-weight: 800;
    font-size: 14px;
    color: #0047AB;
  }
  .footer-wrap {
    margin-top: 24px;
  }
  .signature-row {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 14px;
  }
  .signature-box {
    text-align: center;
    min-width: 190px;
    font-size: 11px;
    color: #475569;
    font-weight: 600;
  }
  .signature-img {
    max-width: 140px;
    max-height: 52px;
    object-fit: contain;
    display: block;
    margin: 0 auto 4px;
  }
  .signature-line {
    border-top: 1px solid #94A3B8;
    padding-top: 5px;
  }
  .footer {
    padding-top: 10px;
    border-top: 1px solid #CBD5E1;
    display: flex;
    justify-content: space-between;
    font-size: 10.5px;
    color: #64748B;
  }
`;

const wrapDocument = (badge, bodyHtml, signatureLabel = '', signatureImgUri = '') => `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>${BASE_CSS}</style>
</head>
<body>
  <div class="watermark">LUX Healthcare Hospital</div>
  <div class="page">
    <div class="main-content">
      <div class="header">
        <div>
          <div class="brand-name">LUX Healthcare Hospital</div>
          <div class="brand-sub">23, Lake View Road, Adyar, Chennai - 600020 • +91 44 2441 8899</div>
        </div>
        <div class="doc-badge">${escapeHtml(badge)}</div>
      </div>
      ${bodyHtml}
    </div>
    <div class="footer-wrap">
      ${
        signatureLabel
          ? `<div class="signature-row"><div class="signature-box">${
              signatureImgUri
                ? `<img src="${signatureImgUri}" class="signature-img" />`
                : ''
            }<div class="signature-line">${escapeHtml(signatureLabel)}</div></div></div>`
          : ''
      }
      <div class="footer">
        <div>Generated on ${escapeHtml(new Date().toLocaleString())}</div>
        <div>LUX Healthcare Hospital • Verified Digital Document</div>
      </div>
    </div>
  </div>
</body>
</html>`;

export const generateAndSharePdf = async (html, dialogTitle = 'Download PDF') => {
  if (Platform.OS === 'web') {
    await Print.printAsync({ html });
    return { uri: null, web: true };
  }

  try {
    const { uri } = await Print.printToFileAsync({ html });
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle,
        UTI: 'com.adobe.pdf',
      });
      return { uri, web: false };
    }
    await Print.printAsync({ html });
    return { uri, web: false };
  } catch (err) {
    await Print.printAsync({ html });
    return { uri: null, web: false, fallbackError: err?.message };
  }
};

const CADUCEUS_SVG = `
  <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <g fill="currentColor">
      <circle cx="60" cy="14" r="6"/>
      <rect x="57.5" y="20" width="5" height="86" rx="2.5"/>
      <path d="M56 26 C40 16, 16 14, 6 22 C18 26, 30 30, 56 34 Z"/>
      <path d="M64 26 C80 16, 104 14, 114 22 C102 26, 90 30, 64 34 Z"/>
      <path d="M56 35 C42 30, 26 30, 14 35 C26 39, 40 40, 56 41 Z"/>
      <path d="M64 35 C78 30, 94 30, 106 35 C94 39, 80 40, 64 41 Z"/>
      <path d="M46 44 C36 48, 36 58, 56 62 C74 66, 74 78, 60 84 C52 88, 50 94, 57 98" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
      <path d="M74 44 C84 48, 84 58, 64 62 C46 66, 46 78, 60 84 C68 88, 70 94, 63 98" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>
    </g>
  </svg>
`;

export const downloadPrescriptionPdf = async ({
  prescriptionId = '',
  patientName = '',
  patientId = '',
  patientAddress = '',
  patientAge = '',
  doctorName = '',
  doctorRole = '',
  regNo = '',
  diagnosis = '',
  medicines = [],
  date = '',
}) => {
  const signatureImgUri = await resolveAssetToDataUri(SIGNATURE_ASSET);

  const rows = (Array.isArray(medicines) ? medicines : [])
    .filter((m) => isValidValue(m?.name || m?.medicine_name || m?.drug_name))
    .map((m, idx) => {
      const medName = m.name || m.medicine_name || m.drug_name;
      const dosage = m.dosage || m.dose || '-';
      const timing = m.frequency || m.timing || m.schedule || m.instruction || '-';
      const food =
        m.foodInstruction ||
        m.food_timing ||
        m.meal_timing ||
        m.before_after_food ||
        m.food_instruction ||
        '-';
      const duration = m.days || m.duration || '-';
      return `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${escapeHtml(medName)}</strong></td>
        <td>${escapeHtml(dosage)}</td>
        <td>${escapeHtml(timing)}</td>
        <td>${escapeHtml(food)}</td>
        <td>${escapeHtml(duration)}</td>
      </tr>`;
    })
    .join('');

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      color: #1E293B;
      background: #FFFFFF;
    }
    .rx-page {
      position: relative;
      width: 100%;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
    }
    .rx-watermark {
      position: fixed;
      top: 52%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 260px;
      height: 260px;
      color: rgba(43, 114, 184, 0.08);
      pointer-events: none;
      z-index: 0;
      text-align: center;
    }
    .rx-watermark-text {
      position: fixed;
      top: 52%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(-28deg);
      font-size: 32px;
      font-weight: 900;
      letter-spacing: 2px;
      color: rgba(43, 114, 184, 0.05);
      white-space: nowrap;
      pointer-events: none;
      z-index: 0;
      text-transform: uppercase;
    }
    .rx-top {
      position: relative;
      z-index: 1;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .rx-doc-banner {
      background: linear-gradient(135deg, #B9E0F7 0%, #E0F2FE 65%, #F8FAFC 100%);
      padding: 26px 36px 22px 34px;
      border-bottom-right-radius: 56px;
      min-width: 58%;
    }
    .rx-doc-name {
      font-size: 24px;
      font-weight: 800;
      color: #2B72B8;
      margin: 0;
    }
    .rx-doc-qual {
      font-size: 13px;
      letter-spacing: 2.5px;
      text-transform: uppercase;
      color: #334155;
      margin-top: 4px;
      font-weight: 600;
    }
    .rx-cert {
      padding: 14px 34px 0;
      font-size: 11px;
      color: #475569;
    }
    .rx-caduceus {
      padding: 20px 36px 0 0;
      width: 112px;
      height: 112px;
      color: #2B72B8;
    }
    .rx-body {
      position: relative;
      z-index: 1;
      flex: 1;
      padding: 18px 36px 10px;
    }
    .rx-field-row {
      display: flex;
      align-items: baseline;
      margin-bottom: 12px;
      font-size: 13px;
      color: #334155;
    }
    .rx-field-split {
      display: flex;
      gap: 24px;
      margin-bottom: 12px;
    }
    .rx-field-half {
      flex: 1;
      display: flex;
      align-items: baseline;
      font-size: 13px;
      color: #334155;
    }
    .rx-label {
      font-weight: 600;
      white-space: nowrap;
      margin-right: 8px;
      color: #1E293B;
    }
    .rx-line {
      flex: 1;
      border-bottom: 1px solid #94A3B8;
      padding-bottom: 2px;
      font-weight: 700;
      color: #0F172A;
      min-height: 18px;
    }
    .rx-symbol {
      font-size: 38px;
      font-weight: 900;
      color: #2B72B8;
      font-family: Georgia, serif;
      margin: 12px 0 10px;
      line-height: 1;
    }
    table.rx-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 6px;
    }
    table.rx-table th {
      background: #2B72B8;
      color: #FFFFFF;
      text-align: left;
      padding: 9px 10px;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.4px;
    }
    table.rx-table td {
      padding: 9px 10px;
      border-bottom: 1px solid #CBD5E1;
      font-size: 12px;
      color: #0F172A;
    }
    .rx-bottom {
      position: relative;
      z-index: 1;
      margin-top: 20px;
    }
    .rx-sig-wrap {
      display: flex;
      justify-content: flex-end;
      padding: 0 36px 18px;
    }
    .rx-sig-box {
      text-align: center;
      min-width: 180px;
    }
    .rx-sig-img {
      max-width: 135px;
      max-height: 48px;
      object-fit: contain;
      display: block;
      margin: 0 auto 4px;
    }
    .rx-sig-line {
      border-top: 1px solid #94A3B8;
      padding-top: 5px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 1px;
      color: #334155;
      text-transform: uppercase;
    }
    .rx-footer {
      background: linear-gradient(135deg, #E0F2FE 0%, #B9E0F7 100%);
      border-top-left-radius: 56px;
      padding: 18px 34px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .rx-footer-brand {
      padding-right: 18px;
      border-right: 3px solid #2B72B8;
    }
    .rx-footer-hosp {
      font-size: 15px;
      font-weight: 900;
      color: #2B72B8;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .rx-footer-slogan {
      font-size: 10px;
      font-weight: 700;
      color: #334155;
      letter-spacing: 0.8px;
      margin-top: 2px;
    }
    .rx-footer-meta {
      flex: 1;
      display: flex;
      justify-content: space-between;
      font-size: 10.5px;
      color: #1E293B;
      line-height: 1.6;
    }
  </style>
</head>
<body>
  <div class="rx-page">
    <div class="rx-watermark">${CADUCEUS_SVG}</div>
    <div class="rx-watermark-text">LUX Healthcare Hospital</div>

    <div>
      <div class="rx-top">
        <div>
          <div class="rx-doc-banner">
            <div class="rx-doc-name">${escapeHtml(isValidValue(doctorName) ? doctorName : 'Consulting Doctor')}</div>
            <div class="rx-doc-qual">${escapeHtml(isValidValue(doctorRole) ? doctorRole : 'Specialist')}</div>
          </div>
          <div class="rx-cert">
            ${isValidValue(regNo) ? `Certification / Reg. No: <strong>${escapeHtml(regNo)}</strong>` : ''}
            ${isValidValue(prescriptionId) ? ` &nbsp;•&nbsp; Rx ID: <strong>${escapeHtml(prescriptionId)}</strong>` : ''}
          </div>
        </div>
        <div class="rx-caduceus">${CADUCEUS_SVG}</div>
      </div>

      <div class="rx-body">
        <div class="rx-field-row">
          <span class="rx-label">Patient Name:</span>
          <span class="rx-line">${escapeHtml(isValidValue(patientName) ? patientName : '')}${isValidValue(patientId) ? ` (${escapeHtml(patientId)})` : ''}</span>
        </div>
        <div class="rx-field-row">
          <span class="rx-label">Address:</span>
          <span class="rx-line">${escapeHtml(isValidValue(patientAddress) ? patientAddress : '')}</span>
        </div>
        <div class="rx-field-split">
          <div class="rx-field-half">
            <span class="rx-label">Age:</span>
            <span class="rx-line">${escapeHtml(isValidValue(patientAge) ? patientAge : '')}</span>
          </div>
          <div class="rx-field-half">
            <span class="rx-label">Date:</span>
            <span class="rx-line">${escapeHtml(isValidValue(date) ? date : new Date().toLocaleDateString())}</span>
          </div>
        </div>
        <div class="rx-field-row">
          <span class="rx-label">Diagnosis:</span>
          <span class="rx-line">${escapeHtml(isValidValue(diagnosis) ? diagnosis : '')}</span>
        </div>

        <div class="rx-symbol">R<sub>x</sub></div>

        <table class="rx-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Medicine</th>
              <th>Dosage</th>
              <th>Timing / Frequency</th>
              <th>Before / After Food</th>
              <th>Duration</th>
            </tr>
          </thead>
          <tbody>
            ${rows || '<tr><td colspan="6">No medicines prescribed.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>

    <div class="rx-bottom">
      <div class="rx-sig-wrap">
        <div class="rx-sig-box">
          ${signatureImgUri ? `<img src="${signatureImgUri}" class="rx-sig-img" />` : ''}
          <div class="rx-sig-line">Signature</div>
        </div>
      </div>

      <div class="rx-footer">
        <div class="rx-footer-brand">
          <div class="rx-footer-hosp">LUX Healthcare Hospital</div>
          <div class="rx-footer-slogan">Compassionate Care • Clinical Excellence</div>
        </div>
        <div class="rx-footer-meta">
          <div>
            <div>&#9742; +91 44 2441 8899</div>
            <div>&#9906; 23, Lake View Road, Adyar, Chennai - 600020</div>
          </div>
          <div>
            <div>&#9993; care@luxhealthcare.in</div>
            <div>&#127760; www.luxhealthcare.in</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;

  return generateAndSharePdf(html, 'Download Prescription PDF');
};

export const downloadLabReportPdf = async ({
  patientName = '',
  patientId = '',
  reportId = '',
  title = 'Laboratory Report',
  date = '',
  result = '',
  unit = '',
  referenceRange = '',
  status = '',
  remarks = '',
}) => {
  const infoHtml = renderInfoCells([
    ['Patient Name', patientName],
    ['Patient ID', patientId],
    ['Report ID', reportId],
    ['Test Date', date],
  ]);

  const observed = [result, unit].filter(isValidValue).join(' ').trim() || 'Pending';

  const html = wrapDocument(
    'Laboratory Report',
    `
    ${infoHtml ? `<div class="info-grid">${infoHtml}</div>` : ''}
    <div class="section-title">Diagnostic Test Results</div>
    <table>
      <thead>
        <tr>
          <th>Test Name</th>
          <th>Observed Result</th>
          <th>Reference Range</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>${escapeHtml(title)}</strong></td>
          <td>${escapeHtml(observed)}</td>
          <td>${escapeHtml(isValidValue(referenceRange) ? referenceRange : '-')}</td>
          <td><span class="status-pill">${escapeHtml(isValidValue(status) ? status : 'Completed')}</span></td>
        </tr>
      </tbody>
    </table>
    ${
      isValidValue(remarks)
        ? `<div class="section-title">Pathologist Remarks</div><div class="box">${escapeHtml(remarks)}</div>`
        : ''
    }
    `,
    'Chief Pathologist • Lab Verified'
  );

  return generateAndSharePdf(html, `${title} - Lab Report PDF`);
};

export const downloadMedicalRecordPdf = async ({
  patientName = '',
  patientId = '',
  title = 'Medical Record',
  count = '',
  details = '',
}) => {
  const infoHtml = renderInfoCells([
    ['Patient Name', patientName],
    ['Patient ID', patientId],
    ['Record Category', title],
    ['Total Entries', count],
  ]);

  const html = wrapDocument(
    'Medical Record',
    `
    ${infoHtml ? `<div class="info-grid">${infoHtml}</div>` : ''}
    <div class="section-title">Recorded Details</div>
    <div class="box">${escapeHtml(isValidValue(details) ? details : 'No records found.')}</div>
    `,
    'Medical Records Department'
  );

  return generateAndSharePdf(html, `${title} - Medical Record PDF`);
};

export const buildPaymentReceiptHtml = ({
  receiptTitle = 'Payment Receipt',
  patientName = '',
  patientId = '',
  doctorName = '',
  department = '',
  paymentMethod = 'UPI',
  isCashPayment = false,
  bookingId = '',
  transactionId = '',
  paymentDate = '',
  totalPaid = '0.00',
  items = [],
}) => {
  const upperMethod = String(paymentMethod || '').toUpperCase();
  const isFailed = String(receiptTitle || '').toUpperCase().includes('FAILED');
  const idLabel = isCashPayment ? 'Booking ID' : 'Transaction ID';
  const idValue = isCashPayment ? bookingId : transactionId;
  const statusLabel = isFailed
    ? 'FAILED'
    : isCashPayment
    ? 'PAY AT DESK'
    : 'PAID';
  const statusClass = isFailed
    ? 'status-pill status-failed'
    : isCashPayment
    ? 'status-pill status-pending'
    : 'status-pill';

  const infoHtml = renderInfoCells([
    ['Patient Name', patientName],
    ['Patient ID', patientId],
    [idLabel, idValue],
    ['Payment Date', paymentDate],
    ['Doctor / Service', doctorName],
    ['Department', department],
  ]);

  const itemRows =
    Array.isArray(items) && items.length > 0
      ? items
          .filter((it) => isValidValue(it?.label))
          .map(
            (it) => `
          <tr>
            <td>${escapeHtml(it.label)}</td>
            <td style="text-align:right;">₹${escapeHtml(Number(it.amount || 0).toFixed(2))}</td>
          </tr>`
          )
          .join('')
      : `
        <tr>
          <td>${escapeHtml(isValidValue(department) ? `${department} Consultation` : 'Healthcare Service')}</td>
          <td style="text-align:right;">₹${escapeHtml(totalPaid)}</td>
        </tr>`;

  return wrapDocument(
    receiptTitle,
    `
    <div class="info-grid">
      ${infoHtml}
      <div class="info-cell">
        <div class="info-label">Payment Method & Status</div>
        <div class="info-value">${escapeHtml(upperMethod)} • <span class="${statusClass}">${statusLabel}</span></div>
      </div>
    </div>
    <div class="section-title">Payment Breakdown</div>
    <table>
      <thead>
        <tr>
          <th>Description</th>
          <th style="text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${itemRows}
        <tr class="total-row">
          <td>Total ${isCashPayment ? 'Payable' : 'Paid'}</td>
          <td style="text-align:right;">₹${escapeHtml(totalPaid)}</td>
        </tr>
      </tbody>
    </table>
    `,
    'Accounts & Billing Desk'
  );
};

export const downloadPaymentReceiptPdf = async (params) => {
  const html = buildPaymentReceiptHtml(params);
  return generateAndSharePdf(html, `${params?.receiptTitle || 'Payment Receipt'} PDF`);
};
