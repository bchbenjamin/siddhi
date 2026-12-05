import { useAutoAnimate } from '@formkit/auto-animate/react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from '../../lib/navigation';
import { api } from '../../lib/api';
import type { ReportsSummary } from '../../types';
import { useAuth } from '../../app/AuthContext';
import { Card, LoadingState, ErrorState, StatusBadge } from '../../components/ui';
import { Users, BookOpen, TrendingUp, ClipboardCheck } from 'lucide-react';

export default function StaffDashboard() {
  const [motionRef] = useAutoAnimate<HTMLDivElement>({ duration: 220, easing: "ease-out" });
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, isLoading, error } = useQuery<ReportsSummary>({
    queryKey: ['reports-summary', user?.active_role ?? 'unknown'],
    queryFn: () => api.get('/reports/summary'),
  });

  if (!user) return null;

  const roleName = user.active_role.replace(/_/g, ' ');
  const greeting = `Welcome, ${user.full_name.split(' ')[0]}`;
  const showClassOverview = ['school_admin', 'school_head'].includes(user.active_role);
  const classes = Object.values((data?.students ?? []).reduce<Record<string, { grade_class: string; count: number }>>((acc, student) => {
    const key = student.grade_class || 'Unassigned';
    acc[key] ??= { grade_class: key, count: 0 };
    acc[key].count += 1;
    return acc;
  }, {})).sort((a, b) => a.grade_class.localeCompare(b.grade_class, undefined, { numeric: true }));

  return (
    <>
      <div className="max-w-5xl mx-auto">
        <div className="mb-6 rounded-xl bg-gradient-to-r from-maroon via-[#7f1e29] to-deep-blue px-6 py-5 text-white shadow-md animate-fade-up">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-soft">{roleName} · Dashboard</p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-medium tracking-tight text-white">{greeting}</h1>
        </div>

        {isLoading && <LoadingState />}
        {error && <ErrorState message="Unable to load dashboard data." />}

        {data && (
          <>
            {/* Summary tiles */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 animate-stagger">
              <Card className="p-4 border-maroon/25 bg-[#f9e8ea] card-interactive">
                <div className="flex items-center gap-3 mb-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-maroon text-white shadow-xs"><Users size={17} aria-hidden="true" /></span>
                  <span className="text-xs font-semibold text-maroon uppercase tracking-wide">Students</span>
                </div>
                <p className="text-2xl font-bold text-maroon">{data.total_students}</p>
              </Card>
              <Card className="p-4 border-sky-blue/35 bg-[#e2effc] card-interactive">
                <div className="flex items-center gap-3 mb-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-deep-blue text-white shadow-xs"><BookOpen size={17} aria-hidden="true" /></span>
                  <span className="text-xs font-semibold text-deep-blue uppercase tracking-wide">Active IEPs</span>
                </div>
                <p className="text-2xl font-bold text-deep-blue">{data.active_plans}</p>
              </Card>
              <Card className="p-4 border-gold/35 bg-[#fdf1dc] card-interactive">
                <div className="flex items-center gap-3 mb-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold text-white shadow-xs"><TrendingUp size={17} aria-hidden="true" /></span>
                  <span className="text-xs font-semibold text-[#9a6714] uppercase tracking-wide">Total Goals</span>
                </div>
                <p className="text-2xl font-bold text-[#7c510d]">{data.total_goals}</p>
              </Card>
              <Card className="p-4 border-good/30 bg-[#e3f6eb] card-interactive">
                <div className="flex items-center gap-3 mb-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-good text-white shadow-xs"><ClipboardCheck size={17} aria-hidden="true" /></span>
                  <span className="text-xs font-semibold text-[#127a38] uppercase tracking-wide">Achieved</span>
                </div>
                <p className="text-2xl font-bold text-[#127a38]">{data.achieved_goals}</p>
              </Card>
            </div>

            {showClassOverview ? (
              <section className="animate-fade-up">
                <div className="mb-3 flex items-end justify-between gap-3">
                  <div><h2 className="text-base font-semibold text-maroon">Classes</h2><p className="text-sm text-slate-gray">Select a class to view its students.</p></div>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-deep-blue border border-sky-blue/30">{classes.length} classes</span>
                </div>
                {classes.length === 0 ? <p className="text-sm text-graphite">No active students registered yet.</p> : (
                  <div ref={motionRef} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {classes.map((item, idx) => {
                      const accents = ['border-l-maroon', 'border-l-deep-blue', 'border-l-sky-blue', 'border-l-teal', 'border-l-gold', 'border-l-purple'];
                      return (
                        <button key={item.grade_class} onClick={() => navigate(`/students?grade_class=${encodeURIComponent(item.grade_class)}`)} className={`flex items-center justify-between gap-3 rounded-lg border border-mist-gray border-l-4 ${accents[idx % accents.length]} bg-gallery-white p-4 text-left card-interactive`}>
                          <span className="min-w-0"><span className="block text-sm font-semibold text-ink">{item.grade_class}</span><span className="mt-1 block text-xs text-graphite">{item.count} {item.count === 1 ? 'student' : 'students'}</span></span>
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-deep-blue" aria-hidden="true">→</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>
            ) : (
              <section className="animate-fade-up">
                <h2 className="text-base font-medium text-ink-black mb-3">{data.students.length > 0 ? 'Students assigned to you' : 'Assigned students'}</h2>
                {data.students.length === 0 ? <p className="text-sm text-graphite">No students are currently assigned to you.</p> : (
                  <div className="space-y-2 animate-stagger">
                    {data.students.slice(0, 10).map((s) => (
                      <button key={s.student_id} onClick={() => navigate(`/students/${s.student_id}`)} className="flex w-full items-center gap-4 rounded-lg border border-mist-gray bg-gallery-white p-4 text-left card-interactive">
                        <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink">{s.full_name}</p><p className="text-xs text-graphite">{s.grade_class} · {s.disability_category}</p></div>
                        <div className="hidden items-center gap-3 text-xs text-graphite sm:flex">{s.academic_year && <span>{s.academic_year}</span>}{s.goal_attainment_pct != null && <span className="font-medium text-deep-blue">{s.goal_attainment_pct}% attainment</span>}</div>
                        {s.active_iep && <StatusBadge status="active" />}
                      </button>
                    ))}
                    {data.students.length > 10 && <button onClick={() => navigate('/students')} className="w-full py-2 text-center text-xs font-medium text-maroon hover:underline">View all {data.students.length} students →</button>}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </>
  );
}
