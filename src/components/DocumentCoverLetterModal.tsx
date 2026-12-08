import React, { useState, useMemo } from 'react';
import {
  FileText,
  Copy,
  Check,
  Download,
  Printer,
  X,
  FileCheck,
  Send,
  Building2,
  Calendar,
  Layers,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  Stamp,
  ExternalLink,
} from 'lucide-react';
import { LegalDocument } from '../types/legal';

export type CoverLetterTemplateType =
  | 'b2b_contract'
  | 'tender_proposal'
  | 'addendum_amendment'
  | 'legal_notice_somasi';

interface DocumentCoverLetterModalProps {
  isOpen: boolean;
  onClose: () => void;
  document: LegalDocument;
  onInsertCoverLetterToDoc?: (coverText: string) => void;
  onNotify?: (msg: string) => void;
}

export const DocumentCoverLetterModal: React.FC<DocumentCoverLetterModalProps> = ({
  isOpen,
  onClose,
  document: doc,
  onInsertCoverLetterToDoc,
  onNotify,
}) => {
  const [selectedTemplate, setSelectedTemplate] =
    useState<CoverLetterTemplateType>('b2b_contract');
  const [copied, setCopied] = useState(false);

  // Auto-calculated fields from active document
  const todayFormatted = useMemo(() => {
    return new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }, []);

  const romanMonth = useMemo(() => {
    const months = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    return months[new Date().getMonth()];
  }, []);

  const yearNow = useMemo(() => new Date().getFullYear(), []);

  // Form State initialized from active document metadata
  const [letterNumber, setLetterNumber] = useState<string>(() => {
    const cleanDocNum = (doc.documentNumber || 'KLS-01').replace(/[^a-zA-Z0-9-]/g, '');
    return `024/SP-LEG/${cleanDocNum}/${romanMonth}/${yearNow}`;
  });

  const [letterDate, setLetterDate] = useState<string>(todayFormatted);
  const [letterCity, setLetterCity] = useState<string>('Jakarta');

  const [senderName, setSenderName] = useState<string>(
    doc.partyOne?.name || 'PT KLAUSA MITRA SOLUSI'
  );
  const [senderRep, setSenderRep] = useState<string>(
    doc.partyOne?.representative || 'Direktur Utama'
  );
  const [senderRole, setSenderRole] = useState<string>(doc.partyOne?.role || 'Pihak Pertama');
  const [senderAddress, setSenderAddress] = useState<string>(
    doc.partyOne?.address || 'Jl. Jenderal Sudirman Kav. 52-53, SCBD, Jakarta Selatan'
  );

  const [recipientName, setRecipientName] = useState<string>(
    doc.partyTwo?.name || 'PT MITRA ANUGERAH NUSANTARA'
  );
  const [recipientRep, setRecipientRep] = useState<string>(
    doc.partyTwo?.representative || 'Direktur / General Counsel'
  );
  const [recipientRole, setRecipientRole] = useState<string>(
    doc.partyTwo?.role || 'Pihak Kedua'
  );
  const [recipientAddress, setRecipientAddress] = useState<string>(
    doc.partyTwo?.address || 'Kawasan Bisnis Mega Kuningan, Jakarta Selatan'
  );

  const [reviewPeriodDays, setReviewPeriodDays] = useState<number>(7);
  const [signingMethod, setSigningMethod] = useState<string>(
    'Tanda Tangan Basah bermeterai Rp10.000 atau Tanda Tangan Elektronik Tersertifikasi (PSrE)'
  );
  const [customRemarks, setCustomRemarks] = useState<string>('');

  if (!isOpen) return null;

  // Template Titles & Descriptions
  const templates: {
    id: CoverLetterTemplateType;
    label: string;
    subtitle: string;
    badge: string;
  }[] = [
    {
      id: 'b2b_contract',
      label: 'Surat Pengantar Kontrak B2B',
      subtitle: 'Untuk pengiriman draf perjanjian kerjasama, komersial, NDA, dan vendor',
      badge: 'B2B Legal',
    },
    {
      id: 'tender_proposal',
      label: 'Surat Pengantar Proposal Tender',
      subtitle: 'Pengajuan dokumen penawaran komersial, proposal proyek & lelang',
      badge: 'Tender / LPSE',
    },
    {
      id: 'addendum_amendment',
      label: 'Surat Pengantar Addendum / Amandemen',
      subtitle: 'Penyampaian draf perubahan klausul, nilai kontrak, atau masa berlaku',
      badge: 'Amandemen',
    },
    {
      id: 'legal_notice_somasi',
      label: 'Surat Pengantar Somasi / Peringatan',
      subtitle: 'Penyampaian surat teguran hukum / restrukturisasi kewajiban wanprestasi',
      badge: 'Hukum Formal',
    },
  ];

  // Subject line based on selected template
  const getSubjectText = () => {
    switch (selectedTemplate) {
      case 'tender_proposal':
        return `Penyampaian Dokumen Penawaran & Proposal Bisnis: ${doc.title} (${doc.documentNumber})`;
      case 'addendum_amendment':
        return `Penyampaian Draf Addendum Perubahan Perjanjian ${doc.title} (${doc.documentNumber})`;
      case 'legal_notice_somasi':
        return `Penyampaian Teguran Hukum Resmi (Somasi) terkait Pelaksanaan ${doc.title}`;
      case 'b2b_contract':
      default:
        return `Penyampaian Draf Perjanjian ${doc.title} (${doc.documentNumber}) untuk Ditinjau dan Ditandatangani`;
    }
  };

  // Body letter generation
  const generateFullLetterText = () => {
    const subject = getSubjectText();
    const clauseCount = doc.clauses?.length || 0;
    const categoryName = doc.category || 'Perjanjian Kerjasama';

    let narrativeBody = '';

    if (selectedTemplate === 'b2b_contract') {
      narrativeBody = `Sehubungan dengan kesepakatan prinsip dan finalisasi perundingan antara ${senderName} dengan ${recipientName}, bersama ini kami sampaikan 1 (satu) berkas Draf Naskah Perjanjian resmi sebagai berikut:

1. Judul Dokumen      : ${doc.title}
2. Nomor Draf Dokumen : ${doc.documentNumber}
3. Kategori Hukum     : ${categoryName}
4. Total Klausul/Bab  : ${clauseCount} Pasal
5. Metode Pengesahan  : ${signingMethod}

Draf perjanjian terlampir telah disusun secara komprehensif dengan mengacu pada ketentuan peraturan perundang-undangan Republik Indonesia yang berlaku, termasuk Kitab Undang-Undang Hukum Perdata (KUHPerdata).

Kami mohon kesediaan Bapak/Ibu untuk meneliti dan memberikan tanggapan tertulis atau persetujuan atas draf tersebut dalam jangka waktu ${reviewPeriodDays} (${reviewPeriodDays === 7 ? 'tujuh' : reviewPeriodDays === 14 ? 'empat belas' : reviewPeriodDays}) hari kalender sejak tanggal diterimanya surat pengantar ini.

Apabila seluruh klausul telah disetujui, kami siap menjadwalkan proses penandatanganan bersama sesuai prosedur yang disepakati.`;
    } else if (selectedTemplate === 'tender_proposal') {
      narrativeBody = `Menindaklanjuti pengumuman pengadaan / permintaan penawaran harga (RFQ) terkait pekerjaan yang Bapak/Ibu kelola, bersama ini kami dari ${senderName} mengajukan 1 (satu) berkas Dokumen Penawaran Komersial dan Proposal Proyek resmi:

1. Judul Pengajuan    : ${doc.title}
2. Nomor Referensi    : ${doc.documentNumber}
3. Bidang Layanan     : ${categoryName}
4. Komponen Proposal  : ${clauseCount} Bagian Teknis & Komersial
5. Validitas Penawaran: Berlaku selama 30 (tiga puluh) hari kalender

Proposal ini merinci ruang lingkup pekerjaan, metodologi implementasi, jaminan tingkat layanan (SLA), serta penawaran biaya kompetitif yang dirancang untuk memberikan nilai optimal bagi ${recipientName}.

Besar harapan kami agar penawaran ini dapat menjadi pertimbangan terbaik bagi Bapak/Ibu. Kami bersedia hadir untuk sesi pemaparan teknis (beauty contest / clarification meeting) sewaktu-waktu dibutuhkan.`;
    } else if (selectedTemplate === 'addendum_amendment') {
      narrativeBody = `Merujuk pada Perjanjian Pokok yang sedang berjalan antara ${senderName} dan ${recipientName}, serta hasil evaluasi bersama terkait penyesuaian operasional dan komersial, dengan ini kami sampaikan 1 (satu) berkas Draf Addendum / Amandemen Perjanjian:

1. Terkait Dokumen    : ${doc.title}
2. Nomor Akta Addendum: ${doc.documentNumber}
3. Pokok Penyesuaian  : Pembaharuan ${clauseCount} klausul pokok (ruang lingkup / jadwal / penyesuaian kompensasi)
4. Keabsahan          : Mengikat dan menjadi satu kesatuan yang tidak terpisahkan dari Perjanjian Pokok

Kami mengundang tim legal atau perwakilan berwenang dari ${recipientName} untuk memeriksa redaksi addendum terlampir. Konfirmasi kesepakatan diharapkan dapat kami terima selambat-lambatnya ${reviewPeriodDays} hari kerja.`;
    } else {
      narrativeBody = `Kami bertindak untuk dan atas nama ${senderName}, sehubungan dengan belum dipenuhinya kewajiban kontraktual oleh ${recipientName} sebagaimana diatur dalam ${doc.title} (Nomor: ${doc.documentNumber}).

Bersama surat ini, kami melampirkan berkas naskah penegasan dan inventarisasi kewajiban hukum yang belum terselesaikan. Kami memberikan kesempatan terakhir bagi Saudara untuk menyelesaikan kewajiban tersebut dalam batas waktu ${reviewPeriodDays} hari kalender terhitung sejak diterimanya surat peringatan ini.

Keterlambatan atau pengabaian atas surat ini akan kami tindaklanjuti dengan langkah-langkah hukum yang sah sesuai hukum positif Republik Indonesia guna melindungi hak dan kepentingan hukum klien kami.`;
    }

    if (customRemarks.trim()) {
      narrativeBody += `\n\nCatatan Khusus Pengirim:\n${customRemarks.trim()}`;
    }

    return `${senderName.toUpperCase()}
${senderAddress}
================================================================================

Nomor     : ${letterNumber}
Lampiran  : 1 (satu) Berkas Draf Dokumen (${clauseCount} Pasal)
Perihal   : ${subject}
Tanggal   : ${letterCity}, ${letterDate}

Kepada Yang Terhormat,
${recipientName}
Up. ${recipientRep} (${recipientRole})
${recipientAddress}

Dengan hormat,

${narrativeBody}

Demikian surat pengantar ini kami sampaikan. Atas perhatian, kepercayaan, dan kerjasama baik yang terjalin selama ini, kami ucapkan terima kasih.


Hormat kami,
${senderName}



${senderRep}
${senderRole}

--------------------------------------------------------------------------------
Tembusan:
1. Arsip Legal & Compliance ${senderName}
2. Direksi / Manajemen Terkait`;
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(generateFullLetterText());
      setCopied(true);
      onNotify?.('Teks Surat Pengantar berhasil disalin ke papan klip.');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      onNotify?.('Gagal menyalin teks. Silakan salin langsung dari pratinjau.');
    }
  };

  const handleDownloadDocx = () => {
    const letterText = generateFullLetterText();
    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>Surat Pengantar - ${doc.documentNumber}</title>
        <style>
          body { font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5; color: #000; padding: 40px; }
          .kop { text-align: center; border-bottom: 3px double #000; padding-bottom: 12px; margin-bottom: 24px; }
          .kop h2 { margin: 0; font-size: 15pt; text-transform: uppercase; letter-spacing: 1px; }
          .kop p { margin: 2px 0; font-size: 10pt; color: #333; }
          .meta-table { width: 100%; margin-bottom: 20px; font-size: 11pt; }
          .meta-table td { padding: 2px 4px; vertical-align: top; }
          .recipient { margin-bottom: 24px; font-size: 11pt; }
          .content { text-align: justify; white-space: pre-line; margin-bottom: 30px; }
          .signature { margin-top: 40px; width: 45%; }
        </style>
      </head>
      <body>
        <div class="kop">
          <h2>${senderName}</h2>
          <p>${senderAddress}</p>
        </div>
        <table class="meta-table">
          <tr><td style="width: 100px;">Nomor</td><td>: ${letterNumber}</td><td style="text-align: right;">${letterCity}, ${letterDate}</td></tr>
          <tr><td>Lampiran</td><td colspan="2">: 1 (satu) Berkas Draf Naskah (${doc.clauses?.length || 0} Pasal)</td></tr>
          <tr><td>Perihal</td><td colspan="2">: <b>${getSubjectText()}</b></td></tr>
        </table>
        <div class="recipient">
          Kepada Yang Terhormat,<br>
          <b>${recipientName}</b><br>
          Up. ${recipientRep} (${recipientRole})<br>
          ${recipientAddress}
        </div>
        <div class="content">${generateFullLetterText()
          .replace(senderName.toUpperCase(), '')
          .replace(senderAddress, '')
          .split('Dengan hormat,')[1]
          ?.split('Hormat kami,')[0] || ''}</div>
        <div class="signature">
          Hormat kami,<br>
          <b>${senderName}</b><br><br><br><br>
          <u><b>${senderRep}</b></u><br>
          ${senderRole}
        </div>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff', htmlContent], {
      type: 'application/msword',
    });
    const url = URL.createObjectURL(blob);
    const link = window.document.createElement('a');
    link.href = url;
    link.download = `Surat_Pengantar_${(doc.documentNumber || 'Draf').replace(/[^a-zA-Z0-9-]/g, '_')}.doc`;
    window.document.body.appendChild(link);
    link.click();
    window.document.body.removeChild(link);
    URL.revokeObjectURL(url);

    onNotify?.(`Surat Pengantar berhasil diunduh dalam format Word (.DOC).`);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      onNotify?.('Silakan izinkan popup browser untuk mencetak surat pengantar.');
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Surat Pengantar - ${doc.documentNumber}</title>
        <style>
          @page { size: A4 portrait; margin: 25mm 20mm; }
          body { font-family: 'Times New Roman', serif; font-size: 11.5pt; line-height: 1.45; color: #111; margin: 0; }
          .kop { text-align: center; border-bottom: 2.5px solid #000; padding-bottom: 10px; margin-bottom: 20px; }
          .kop h2 { margin: 0; font-size: 14pt; letter-spacing: 0.5px; }
          .kop p { margin: 2px 0; font-size: 9.5pt; }
          .meta { margin-bottom: 18px; font-size: 11pt; }
          .meta table { width: 100%; border-collapse: collapse; }
          .meta td { padding: 2px 0; vertical-align: top; }
          .recipient { margin-bottom: 20px; line-height: 1.4; }
          .body-text { text-align: justify; line-height: 1.5; white-space: pre-line; }
          .signature-box { margin-top: 36px; float: right; width: 260px; text-align: left; }
          .signature-space { height: 65px; }
          .tembusan { clear: both; margin-top: 50px; font-size: 9pt; border-top: 1px solid #ccc; pt: 8px; color: #444; }
        </style>
      </head>
      <body>
        <div class="kop">
          <h2>${senderName.toUpperCase()}</h2>
          <p>${senderAddress}</p>
        </div>
        <div class="meta">
          <table>
            <tr><td style="width: 90px;">Nomor</td><td>: ${letterNumber}</td><td style="text-align: right;">${letterCity}, ${letterDate}</td></tr>
            <tr><td>Lampiran</td><td colspan="2">: 1 (satu) Berkas Draf Dokumen (${doc.clauses?.length || 0} Pasal)</td></tr>
            <tr><td>Perihal</td><td colspan="2">: <strong>${getSubjectText()}</strong></td></tr>
          </table>
        </div>
        <div class="recipient">
          Kepada Yth.<br>
          <strong>${recipientName}</strong><br>
          Up. ${recipientRep} (${recipientRole})<br>
          ${recipientAddress}
        </div>
        <p>Dengan hormat,</p>
        <div class="body-text">${generateFullLetterText()
          .split('Dengan hormat,')[1]
          ?.split('Hormat kami,')[0] || ''}</div>
        <div class="signature-box">
          Hormat kami,<br>
          <strong>${senderName}</strong>
          <div class="signature-space"></div>
          <u><strong>${senderRep}</strong></u><br>
          <span>${senderRole}</span>
        </div>
        <div class="tembusan">
          <br>
          <strong>Tembusan:</strong><br>
          1. Arsip Legal &amp; Kepatuhan Internal<br>
          2. Manajemen / Kuasa Direksi
        </div>
        <script>
          window.onload = function() { window.print(); };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const handleEmbedToDoc = () => {
    if (onInsertCoverLetterToDoc) {
      onInsertCoverLetterToDoc(generateFullLetterText());
      onNotify?.(
        'Surat Pengantar berhasil disisipkan ke bagian lembar pembuka naskah dokumen aktif.'
      );
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cover-letter-modal-title"
      data-testid="document-cover-letter-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs overflow-y-auto"
    >
      <div className="relative w-full max-w-5xl bg-white rounded-xl shadow-2xl border border-[#D6D0C4] flex flex-col max-h-[92vh] overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#FAF9F6] border-b border-[#E5E0D8]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#1E3A8A] text-white flex items-center justify-center shadow-xs">
              <FileCheck className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h2
                id="cover-letter-modal-title"
                className="text-base font-bold font-legal text-[#18181B] flex items-center gap-2"
              >
                <span>Template Surat Pengantar Profesional</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-code font-bold uppercase bg-[#EFF6FF] text-[#1E3A8A] border border-[#BFDBFE]">
                  Otomatis Terisi
                </span>
              </h2>
              <p className="text-xs text-[#57534E]">
                Terintegrasi langsung dengan para pihak, nomor akta, dan rincian draf{' '}
                <strong className="text-[#18181B]">{doc.title}</strong> ({doc.documentNumber})
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="cover-letter-modal-close-btn"
            onClick={onClose}
            className="p-1.5 text-[#57534E] hover:text-[#18181B] hover:bg-[#F0ECE1] rounded-lg transition-colors cursor-pointer"
            title="Tutup Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Template Selector Ribbon */}
        <div className="px-6 py-2.5 bg-white border-b border-[#E5E0D8] flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[#18181B] flex items-center gap-1.5 mr-2">
            <Layers className="w-3.5 h-3.5 text-[#1E3A8A]" />
            <span>Pilih Jenis Surat:</span>
          </span>
          {templates.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              data-testid={`template-tab-${tpl.id}`}
              onClick={() => setSelectedTemplate(tpl.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer ${
                selectedTemplate === tpl.id
                  ? 'bg-[#1E3A8A] text-white shadow-xs font-semibold'
                  : 'bg-[#FAF9F6] text-[#57534E] hover:bg-[#F0ECE1] hover:text-[#18181B] border border-[#D6D0C4]'
              }`}
            >
              <span>{tpl.label}</span>
              <span
                className={`text-[9.5px] px-1.5 py-0.2 rounded font-code uppercase ${
                  selectedTemplate === tpl.id
                    ? 'bg-blue-900/60 text-amber-200'
                    : 'bg-white text-[#57534E] border border-[#E5E0D8]'
                }`}
              >
                {tpl.badge}
              </span>
            </button>
          ))}
        </div>

        {/* Main Content Grid: Left Form Controls, Right Live Preview */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          {/* Left Column: Form Adjustments (5 Cols) */}
          <div className="lg:col-span-5 p-5 bg-[#FAF9F6] border-r border-[#E5E0D8] overflow-y-auto space-y-4 max-h-[550px] lg:max-h-none text-xs">
            <div className="p-3 bg-white rounded-lg border border-[#D6D0C4] space-y-2.5 shadow-2xs">
              <div className="font-bold text-[#18181B] flex items-center gap-1.5 text-xs">
                <Building2 className="w-3.5 h-3.5 text-[#1E3A8A]" />
                <span>Pihak Pengirim (Pihak Pertama)</span>
              </div>
              <div>
                <label className="block text-[11px] text-[#57534E] mb-1 font-medium">
                  Nama Badan Hukum / Perusahaan:
                </label>
                <input
                  type="text"
                  data-testid="input-sender-name"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs text-[#18181B] bg-[#FAF9F6] border border-[#D6D0C4] rounded focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-[#57534E] mb-1 font-medium">
                    Nama Wakil Sah:
                  </label>
                  <input
                    type="text"
                    data-testid="input-sender-rep"
                    value={senderRep}
                    onChange={(e) => setSenderRep(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs text-[#18181B] bg-[#FAF9F6] border border-[#D6D0C4] rounded focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#57534E] mb-1 font-medium">
                    Jabatan:
                  </label>
                  <input
                    type="text"
                    data-testid="input-sender-role"
                    value={senderRole}
                    onChange={(e) => setSenderRole(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs text-[#18181B] bg-[#FAF9F6] border border-[#D6D0C4] rounded focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-[#57534E] mb-1 font-medium">
                  Alamat Pengirim:
                </label>
                <input
                  type="text"
                  data-testid="input-sender-address"
                  value={senderAddress}
                  onChange={(e) => setSenderAddress(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs text-[#18181B] bg-[#FAF9F6] border border-[#D6D0C4] rounded focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>
            </div>

            <div className="p-3 bg-white rounded-lg border border-[#D6D0C4] space-y-2.5 shadow-2xs">
              <div className="font-bold text-[#18181B] flex items-center gap-1.5 text-xs">
                <Building2 className="w-3.5 h-3.5 text-amber-700" />
                <span>Pihak Penerima (Pihak Kedua)</span>
              </div>
              <div>
                <label className="block text-[11px] text-[#57534E] mb-1 font-medium">
                  Nama Badan Usaha / Mitra Penerima:
                </label>
                <input
                  type="text"
                  data-testid="input-recipient-name"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs text-[#18181B] bg-[#FAF9F6] border border-[#D6D0C4] rounded focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-[#57534E] mb-1 font-medium">
                    Up. Wakil Penerima:
                  </label>
                  <input
                    type="text"
                    data-testid="input-recipient-rep"
                    value={recipientRep}
                    onChange={(e) => setRecipientRep(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs text-[#18181B] bg-[#FAF9F6] border border-[#D6D0C4] rounded focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#57534E] mb-1 font-medium">
                    Jabatan:
                  </label>
                  <input
                    type="text"
                    data-testid="input-recipient-role"
                    value={recipientRole}
                    onChange={(e) => setRecipientRole(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs text-[#18181B] bg-[#FAF9F6] border border-[#D6D0C4] rounded focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-[#57534E] mb-1 font-medium">
                  Alamat Penerima:
                </label>
                <input
                  type="text"
                  data-testid="input-recipient-address"
                  value={recipientAddress}
                  onChange={(e) => setRecipientAddress(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs text-[#18181B] bg-[#FAF9F6] border border-[#D6D0C4] rounded focus:outline-none focus:border-[#1E3A8A]"
                />
              </div>
            </div>

            <div className="p-3 bg-white rounded-lg border border-[#D6D0C4] space-y-2.5 shadow-2xs">
              <div className="font-bold text-[#18181B] flex items-center gap-1.5 text-xs">
                <Calendar className="w-3.5 h-3.5 text-[#1E3A8A]" />
                <span>Metadata Surat & Prosedur Respon</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-[#57534E] mb-1 font-medium">
                    Nomor Surat Pengantar:
                  </label>
                  <input
                    type="text"
                    data-testid="input-letter-number"
                    value={letterNumber}
                    onChange={(e) => setLetterNumber(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs font-code text-[#18181B] bg-[#FAF9F6] border border-[#D6D0C4] rounded focus:outline-none focus:border-[#1E3A8A]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#57534E] mb-1 font-medium">
                    Kota & Tanggal Surat:
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={letterCity}
                      onChange={(e) => setLetterCity(e.target.value)}
                      placeholder="Kota"
                      className="w-24 px-2 py-1.5 text-xs text-[#18181B] bg-[#FAF9F6] border border-[#D6D0C4] rounded focus:outline-none focus:border-[#1E3A8A]"
                    />
                    <input
                      type="text"
                      value={letterDate}
                      onChange={(e) => setLetterDate(e.target.value)}
                      className="flex-1 px-2 py-1.5 text-xs text-[#18181B] bg-[#FAF9F6] border border-[#D6D0C4] rounded focus:outline-none focus:border-[#1E3A8A]"
                    />
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-[#57534E] mb-1 font-medium">
                    Batas Waktu Tanggapan:
                  </label>
                  <select
                    value={reviewPeriodDays}
                    onChange={(e) => setReviewPeriodDays(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 text-xs text-[#18181B] bg-[#FAF9F6] border border-[#D6D0C4] rounded focus:outline-none focus:border-[#1E3A8A]"
                  >
                    <option value={3}>3 Hari Kalender (Mendesak)</option>
                    <option value={7}>7 Hari Kalender (Standar)</option>
                    <option value={14}>14 Hari Kalender (Formal Tender)</option>
                    <option value={30}>30 Hari Kalender (Komersial Panjang)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-[#57534E] mb-1 font-medium">
                    Metode Pengesahan:
                  </label>
                  <select
                    value={signingMethod}
                    onChange={(e) => setSigningMethod(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs text-[#18181B] bg-[#FAF9F6] border border-[#D6D0C4] rounded focus:outline-none focus:border-[#1E3A8A]"
                  >
                    <option value="Tanda Tangan Basah bermeterai Rp10.000 atau Tanda Tangan Elektronik Tersertifikasi (PSrE)">
                      Meterai Rp10.000 / TTE Tersertifikasi
                    </option>
                    <option value="Tanda Tangan Elektronik Tersertifikasi (Peruri / PrivyID / BSrE)">
                      Hanya TTE Tersertifikasi (Paperless)
                    </option>
                    <option value="Tanda Tangan Basah 2 Rangkap Asli Bermeterai">
                      Tanda Tangan Basah 2 Rangkap Asli
                    </option>
                    <option value="Sirkuler / Penandatanganan Bertahap (Circular Resolution)">
                      Penandatanganan Sirkuler
                    </option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-[#57534E] mb-1 font-medium">
                  Catatan Tambahan Pengantar (Opsional):
                </label>
                <textarea
                  rows={2}
                  value={customRemarks}
                  onChange={(e) => setCustomRemarks(e.target.value)}
                  placeholder="Misal: Mohon lembar paraf di setiap halaman dikembalikan kepada contact person..."
                  className="w-full px-2.5 py-1.5 text-xs text-[#18181B] bg-[#FAF9F6] border border-[#D6D0C4] rounded focus:outline-none focus:border-[#1E3A8A] resize-none"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Formal Indonesian Legal Letter Preview (7 Cols) */}
          <div className="lg:col-span-7 p-6 bg-white overflow-y-auto max-h-[550px] lg:max-h-none flex flex-col justify-between">
            <div
              data-testid="cover-letter-preview-card"
              className="p-6 sm:p-8 bg-[#FFFDF9] border border-[#E5E0D8] rounded-lg shadow-sm font-legal text-[#18181B] space-y-4"
              style={{
                fontFamily:
                  'Cambria, "Times New Roman", "Merriweather", Georgia, serif',
              }}
            >
              {/* Kop Surat */}
              <div className="text-center pb-3 border-b-2 border-black/80 space-y-1">
                <h3 className="text-sm sm:text-base font-bold uppercase tracking-wider text-[#18181B]">
                  {senderName}
                </h3>
                <p className="text-[11px] text-[#57534E] leading-tight">
                  {senderAddress}
                </p>
              </div>

              {/* Header Metadata Table */}
              <div className="text-xs space-y-1 pt-1">
                <div className="flex justify-between">
                  <div className="flex gap-2">
                    <span className="w-16 text-[#57534E]">Nomor</span>
                    <span>: {letterNumber}</span>
                  </div>
                  <div className="text-[#57534E]">
                    {letterCity}, {letterDate}
                  </div>
                </div>
                <div className="flex gap-2">
                  <span className="w-16 text-[#57534E]">Lampiran</span>
                  <span>: 1 (satu) Berkas Draf Naskah ({doc.clauses?.length || 0} Pasal)</span>
                </div>
                <div className="flex gap-2 font-bold">
                  <span className="w-16 text-[#57534E]">Perihal</span>
                  <span className="text-[#1E3A8A]">: {getSubjectText()}</span>
                </div>
              </div>

              {/* Recipient */}
              <div className="text-xs pt-2 leading-relaxed">
                <div>Kepada Yang Terhormat,</div>
                <div className="font-bold text-sm text-[#18181B]">{recipientName}</div>
                <div>
                  Up. <strong className="text-[#18181B]">{recipientRep}</strong> ({recipientRole})
                </div>
                <div className="text-[#57534E]">{recipientAddress}</div>
              </div>

              {/* Body */}
              <div className="text-xs leading-relaxed space-y-3 pt-2 text-justify">
                <p>Dengan hormat,</p>
                <p>
                  {selectedTemplate === 'b2b_contract' && (
                    <>
                      Sehubungan dengan kesepakatan prinsip dan finalisasi perundingan antara{' '}
                      <strong>{senderName}</strong> dengan <strong>{recipientName}</strong>, bersama
                      ini kami sampaikan 1 (satu) berkas Draf Naskah Perjanjian resmi untuk diteliti
                      dan disahkan oleh para pihak.
                    </>
                  )}
                  {selectedTemplate === 'tender_proposal' && (
                    <>
                      Menindaklanjuti pengumuman pengadaan dan permintaan penawaran komersial dari{' '}
                      <strong>{recipientName}</strong>, bersama ini kami dari{' '}
                      <strong>{senderName}</strong> mengajukan berkas resmi dokumen penawaran dan
                      proposal proyek lengkap terlampir.
                    </>
                  )}
                  {selectedTemplate === 'addendum_amendment' && (
                    <>
                      Merujuk pada Perjanjian Pokok yang sedang berjalan antara{' '}
                      <strong>{senderName}</strong> dan <strong>{recipientName}</strong>, serta hasil
                      evaluasi bersama, bersama ini kami sampaikan berkas draf addendum / amandemen
                      penyesuaian klausul.
                    </>
                  )}
                  {selectedTemplate === 'legal_notice_somasi' && (
                    <>
                      Kami bertindak untuk dan atas nama <strong>{senderName}</strong>, sehubungan
                      dengan belum terlaksananya kewajiban kontraktual oleh{' '}
                      <strong>{recipientName}</strong> pada perjanjian terkait, dengan ini
                      menyampaikan surat peringatan dan berkas penegasan hak hukum terlampir.
                    </>
                  )}
                </p>

                {/* Document Summary Capsule Box */}
                <div className="p-3 bg-[#FAF9F6] border border-[#E5E0D8] rounded-md space-y-1.5 font-sans">
                  <div className="text-[11px] font-bold text-[#1E3A8A] uppercase tracking-wider flex items-center justify-between">
                    <span>Ringkasan Identitas Dokumen Lampiran</span>
                    <span className="px-1.5 py-0.2 rounded text-[9.5px] bg-white border border-[#D6D0C4] text-[#18181B]">
                      Master Naskah Terverifikasi
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-[#57534E]">Judul Dokumen:</span>{' '}
                      <strong className="text-[#18181B]">{doc.title}</strong>
                    </div>
                    <div>
                      <span className="text-[#57534E]">Nomor Akta/Draf:</span>{' '}
                      <strong className="font-code text-[#18181B]">{doc.documentNumber}</strong>
                    </div>
                    <div>
                      <span className="text-[#57534E]">Kategori / Bidang:</span>{' '}
                      <span className="text-[#18181B]">{doc.category || 'Hukum Komersial'}</span>
                    </div>
                    <div>
                      <span className="text-[#57534E]">Total Naskah:</span>{' '}
                      <strong className="text-[#18181B]">{doc.clauses?.length || 0} Pasal</strong>
                    </div>
                  </div>
                </div>

                <p>
                  Kami mengharapkan tanggapan tertulis atau persetujuan Bapak/Ibu dalam jangka waktu{' '}
                  <strong>{reviewPeriodDays} hari kalender</strong> sejak diterimanya surat
                  pengantar ini. Pengesahan dapat dilakukan menggunakan {signingMethod}.
                </p>

                {customRemarks.trim() && (
                  <div className="p-2.5 bg-blue-50/70 border border-blue-200 rounded text-[11.5px] text-[#1E3A8A]">
                    <strong>Catatan Khusus:</strong> {customRemarks}
                  </div>
                )}

                <p>
                  Demikian surat pengantar ini kami sampaikan. Atas kerjasama baik dan kepercayaan
                  yang terjalin, kami haturkan terima kasih.
                </p>
              </div>

              {/* Signature block */}
              <div className="pt-6 flex justify-between items-end text-xs">
                <div className="text-[10px] text-[#57534E] leading-snug">
                  <strong>Tembusan:</strong>
                  <br />
                  1. Arsip Legal &amp; Compliance {senderName}
                  <br />
                  2. Direksi / Manajemen Terkait
                </div>

                <div className="text-center w-52 space-y-1">
                  <div>Hormat kami,</div>
                  <div className="font-bold">{senderName}</div>
                  <div className="h-14 flex items-center justify-center">
                    <span className="px-2 py-0.5 rounded text-[9px] font-code text-[#57534E] border border-dashed border-[#D6D0C4]">
                      [Tanda Tangan / TTE]
                    </span>
                  </div>
                  <div className="font-bold underline">{senderRep}</div>
                  <div className="text-[#57534E] text-[11px]">{senderRole}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-3.5 bg-[#FAF9F6] border-t border-[#E5E0D8] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#57534E] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Format Surat Pengantar memenuhi standar tata naskah dinas &amp; korespondensi hukum formal Indonesia.</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="cover-letter-copy-btn"
              onClick={handleCopyText}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#18181B] bg-white hover:bg-[#F5F2EB] border border-[#D6D0C4] rounded-md transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Tersalin!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#1E3A8A]" />
                  <span>Salin Teks</span>
                </>
              )}
            </button>

            <button
              type="button"
              data-testid="cover-letter-download-docx-btn"
              onClick={handleDownloadDocx}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] rounded-md transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh .DOCX</span>
            </button>

            <button
              type="button"
              data-testid="cover-letter-print-btn"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#57534E] hover:text-[#18181B] bg-white border border-[#D6D0C4] hover:bg-[#F5F2EB] rounded-md transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak / PDF</span>
            </button>

            {onInsertCoverLetterToDoc && (
              <button
                type="button"
                data-testid="cover-letter-insert-btn"
                onClick={handleEmbedToDoc}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1E3A8A] hover:bg-[#172E6E] rounded-md shadow-xs transition-colors cursor-pointer"
                title="Sisipkan surat pengantar ini sebagai lembar pembuka draf naskah di editor"
              >
                <FileCheck className="w-3.5 h-3.5 text-amber-300" />
                <span>Sisipkan ke Draf Dokumen</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
