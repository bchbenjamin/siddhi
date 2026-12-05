import { expect, it, vi } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { writeFile } from 'node:fs/promises';
import { getData, requireActor } from './data';
import { exportStudentPdf } from './studentPdf';

vi.mock('./data', () => ({ getData: vi.fn(), requireActor: vi.fn() }));
it('renders the original report with synthetic student data', async () => {
  vi.mocked(requireActor).mockResolvedValue({active_role:'school_admin'} as never);
  vi.mocked(getData).mockImplementation(async (path) => {
    if(path.length === 2) return {full_name:'Sample Student', admission_number:'TEST-001', grade_class:'Grade 5', date_of_birth:'2015-01-01', strengths:'Reading', areas_of_need:'Writing', learning_style:'Visual'};
    if(path[2] === 'progress') return [
      {domain:'literacy',goal_status:'achieved',baseline:1,term_1:2,term_2:3,final:4,latest_rating:4},
      {domain:'numeracy',goal_status:'in_progress',baseline:1,term_1:2,latest_rating:2}
    ];
    if(path[2] === 'attendance') return {total_days:10,attendance_pct:90};
    return [];
  });
  const result = await exportStudentPdf('00000000-0000-4000-8000-000000000001');
  const pdf = await PDFDocument.load(result.bytes);
  expect(pdf.getPageCount()).toBeGreaterThan(0);
  expect(pdf.getTitle()).toContain('Sample Student');
  if(process.env.SIDDHI_PDF_TEST_OUTPUT) await writeFile(process.env.SIDDHI_PDF_TEST_OUTPUT,result.bytes);
});
