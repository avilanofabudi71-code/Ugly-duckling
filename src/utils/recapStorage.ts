import { StudentRecapRecord } from '../data/gameData';

const STORAGE_KEY = 'ugly_duckling_student_recap_v1';

export function loadStudentRecords(): StudentRecapRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StudentRecapRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveStudentRecord(record: StudentRecapRecord): StudentRecapRecord[] {
  const existing = loadStudentRecords();
  const next = [record, ...existing];
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function deleteStudentRecord(id: string): StudentRecapRecord[] {
  const next = loadStudentRecords().filter((r) => r.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function clearAllStudentRecords(): StudentRecapRecord[] {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return [];
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadRecapCsv(records: StudentRecapRecord[]): void {
  const maxQ = Math.max(20, ...records.map((r) => Math.max(r.totalQuestions || 0, r.answers.length)));
  const qHeaders: string[] = [];
  for (let q = 1; q <= maxQ; q++) {
    qHeaders.push(`Q${q} Status`, `Q${q} Answer`);
  }

  const headers = [
    'No',
    'Name',
    'Class',
    'Absen Number',
    'Google Account',
    'Chapters Done',
    'Total Score',
    'Mastery (%)',
    'Quiz Correct',
    ...qHeaders,
    'Completed At'
  ];

  const rows = records.map((rec, idx) => {
    const qCols: string[] = [];
    for (let q = 1; q <= maxQ; q++) {
      const ans = rec.answers.find((a) => a.questionNumber === q);
      if (ans) {
        qCols.push(ans.isCorrect ? 'Right' : 'Wrong');
        qCols.push(`${ans.selectedLetter}. ${ans.selectedText}`);
      } else {
        qCols.push('No Answer');
        qCols.push('-');
      }
    }

    const chaptersLabel =
      rec.completedChapters && rec.completedChapters.length > 0
        ? `${rec.completedChapters.length}/5 (${rec.completedChapters.join(', ')})`
        : rec.answers.length > 0
          ? 'Quiz Done'
          : '0/5';

    return [
      idx + 1,
      rec.name,
      rec.className,
      rec.absenNumber,
      rec.studentEmail || 'Local Session',
      chaptersLabel,
      rec.score,
      rec.mastery,
      `${rec.correctCount}/${rec.totalQuestions}`,
      ...qCols,
      rec.completedAt
    ].map(escapeCsvCell);
  });

  const csvContent =
    '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Student_Work_Recapitulation_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function escapeHtml(text: string | number): string {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function downloadRecapExcel(records: StudentRecapRecord[]): void {
  const maxQ = Math.max(20, ...records.map((r) => Math.max(r.totalQuestions || 0, r.answers.length)));
  const qHeaderHtml = Array.from({ length: maxQ }, (_, i) => i + 1)
    .map((q) => `<th>Q${q} Status</th><th>Q${q} Answer</th>`)
    .join('');

  const rowsHtml = records
    .map((rec, idx) => {
      const qCells = Array.from({ length: maxQ }, (_, i) => i + 1)
        .map((qNum) => {
          const ans = rec.answers.find((a) => a.questionNumber === qNum);
          if (!ans) {
            return '<td>-</td><td>-</td>';
          }
          const bg = ans.isCorrect ? '#dcfce7' : '#fee2e2';
          const color = ans.isCorrect ? '#166534' : '#991b1b';
          const label = ans.isCorrect ? 'Right' : 'Wrong';
          return `<td style="background:${bg};color:${color};font-weight:bold;text-align:center;">${label}</td><td>${escapeHtml(
            `${ans.selectedLetter}. ${ans.selectedText}`
          )}</td>`;
        })
        .join('');

      const chaptersLabel =
        rec.completedChapters && rec.completedChapters.length > 0
          ? `${rec.completedChapters.length}/5`
          : rec.answers.length > 0
            ? 'Quiz'
            : '0/5';

      return `<tr>
        <td style="text-align:center;">${idx + 1}</td>
        <td>${escapeHtml(rec.name)}</td>
        <td style="text-align:center;">${escapeHtml(rec.className)}</td>
        <td style="text-align:center;">${escapeHtml(rec.absenNumber)}</td>
        <td>${escapeHtml(rec.studentEmail || 'Local Session')}</td>
        <td style="text-align:center;">${escapeHtml(chaptersLabel)}</td>
        <td style="text-align:center;">${rec.score}</td>
        <td style="text-align:center;">${rec.mastery}%</td>
        <td style="text-align:center;">${rec.correctCount}/${rec.totalQuestions}</td>
        ${qCells}
        <td>${escapeHtml(rec.completedAt)}</td>
      </tr>`;
    })
    .join('');

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8" />
<style>
  table { border-collapse: collapse; font-family: Arial, sans-serif; font-size: 12px; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 10px; }
  th { background-color: #0284c7; color: #ffffff; font-weight: bold; }
</style>
</head>
<body>
  <h3>Student Work Recapitulation - The Ugly Duckling 3D (English Narrative Text)</h3>
  <table>
    <thead>
      <tr>
        <th>No</th>
        <th>Name</th>
        <th>Class</th>
        <th>Absen Number</th>
        <th>Google Account</th>
        <th>Chapters Done</th>
        <th>Total Score</th>
        <th>Mastery</th>
        <th>Quiz Correct</th>
        ${qHeaderHtml}
        <th>Completed At</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>
</body>
</html>`;

  const blob = new Blob(['\uFEFF' + html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Student_Work_Recapitulation_${new Date().toISOString().slice(0, 10)}.xls`;
  link.click();
  URL.revokeObjectURL(url);
}
