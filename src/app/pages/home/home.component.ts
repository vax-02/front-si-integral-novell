import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChartComponent } from '../../shared/components/chart/chart.component';
import { BaseModalComponent } from '../../shared/base-modal/base-modal.component';
import { PayService } from '../../service/pay.service';
import { ParallelService } from '../../service/parallel.service';
import { StudentService } from '../../service/student.service';

interface Institution { name: string; address: string; cellphone: string; email: string; }
interface CareerOption { id: number; name: string; }
interface Kpis {
  total_students: number; assigned_students: number; unassigned_students?: number;
  total_docentes: number; total_careers: number; total_subjects: number;
  total_parallels: number; total_capacity: number; occupancy_rate: number;
  income_year: number; income_prev_year?: number; income_year_delta?: number | null;
  income_month: number; income_today: number; discount_year?: number; avg_ticket?: number;
  pays_today: number; pays_week: number; pays_month: number; pays_year: number;
  published_count?: number; approved_count?: number; failed_count?: number; unpublished_count?: number;
  approval_rate?: number; recovery_count?: number; recovery_passed?: number; recovery_rate?: number;
}
interface MonthlyIncome { month: string; total: number; }
interface NamedAmount { name: string; total: number; }
interface CareerStats { name: string; active: number; withdrawn: number; }
interface LevelCount { course_name: string; career_name?: string; label?: string; count: number; }
interface RecentPay { student: string; concept: string; amount: number; time: string; }
interface BusiestParallel { paralelo: string; turno: string; course_name: string; career_name: string; students_count: number; limit: number; occupancy: number; }
interface AvgByCareer { name: string; avg: number; total: number; }
interface MethodIncome { name: string; total: number; count: number; }
interface EnrollmentTrend { month: string; new: number; withdrawn: number; }
interface PublicationCareerRow { career_id: number; career: string; level_label: string; total_subjects: number; published_subjects: number; pending_subjects: number; missing_subjects: number; missing_qualifications: number; }
interface PublicationPendingRow { subject_id: number; subject: string; sigla: string; level: number; level_label: string; level_text: string; career_id: number; career: string; gestion: number; course: string; parallel_id: number | null; parallel: string; turno: string; docente: string; total_qualifications: number; published_qualifications: number; missing_qualifications: number; status: 'parcial' | 'pendiente'; }
interface PublicationSummaryResponse { gestion: number; career_id: number | null; careers: PublicationCareerRow[]; pending: PublicationPendingRow[]; }

interface StudentWithoutParallelRow {
  student_id: number;
  student: string;
  career_id: number | null;
  career: string;
  levels: number[];
  levels_text: string;
  missing_levels?: number[];
  missing_levels_text?: string;
  subjects_count: number;
  status: string;
  current_parallel?: string | null;
}

interface AssignParallelOption {
  id: number;
  paralelo: string;
  turno: string;
  limit: number;
  students_count: number;
  available: number;
  course?: { name?: string; level?: number };
}

interface DashboardResponse {
  institution: Institution | null; gestion: number; available_gestiones?: number[];
  filters?: { career_id: number | null; careers: CareerOption[] };
  kpis: Kpis;
  monthly_income: MonthlyIncome[]; monthly_income_prev?: number[];
  income_by_career: NamedAmount[]; income_by_concept: NamedAmount[];
  income_by_method?: MethodIncome[]; income_by_source?: NamedAmount[];
  students_by_career: CareerStats[]; enrollment_trend?: EnrollmentTrend[];
  students_by_level: LevelCount[]; avg_by_career?: AvgByCareer[];
  recent_pay_activity: RecentPay[]; busiest_parallels: BusiestParallel[];
  students_without_parallel?: { total: number; items: StudentWithoutParallelRow[] };
}

@Component({
  selector: 'app-home',
  imports: [CommonModule, FormsModule, ChartComponent, BaseModalComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit {
  institution: Institution | null = null;
  gestion = new Date().getFullYear();
  selectedGestion = new Date().getFullYear();
  selectedCareerId: number | null = null;
  careerOptions: CareerOption[] = [];
  gestionOptions: number[] = [];

  // kpis
  totalStudents = 0; assignedStudents = 0; unassignedStudents = 0; totalDocentes = 0;
  occupancyRate = 0; totalCapacity = 0;
  incomeYear = 0; incomePrevYear = 0; incomeYearDelta: number | null = null;
  incomeMonth = 0; incomeToday = 0; discountYear = 0; avgTicket = 0;
  paysToday = 0; paysWeek = 0; paysMonth = 0; paysYear = 0;
  approvalRate = 0; publishedCount = 0; approvedCount = 0; failedCount = 0; unpublishedCount = 0;
  recoveryCount = 0; recoveryPassed = 0; recoveryRate = 0;

  // charts
  monthLabels: string[] = []; incomeSeries: ApexCharts.ApexOptions['series'] = [];
  careerLabels: string[] = []; careerSeries: ApexCharts.ApexOptions['series'] = [];
  enrollmentLabels: string[] = []; enrollmentSeries: ApexCharts.ApexOptions['series'] = [];
  incomeCareerLabels: string[] = []; incomeCareerSeries: ApexCharts.ApexOptions['series'] = [];
  methodLabels: string[] = []; methodSeries: number[] = [];
  gradeStatusLabels: string[] = ['Aprobados', 'Reprobados', 'Sin publicar']; gradeStatusSeries: ApexCharts.ApexOptions['series'] = [];
  avgCareerLabels: string[] = []; avgCareerSeries: ApexCharts.ApexOptions['series'] = [];
  levelLabels: string[] = []; levelSeries: ApexCharts.ApexOptions['series'] = [];

  recentPayActivity: RecentPay[] = [];
  busiestParallels: BusiestParallel[] = [];
  studentsWithoutParallel: StudentWithoutParallelRow[] = [];
  studentsWithoutParallelTotal = 0;

  // asignar paralelo
  assignParallelModalOpen = false;
  assignParallelStudent: StudentWithoutParallelRow | null = null;
  assignParallelLevel: number | null = null;
  assignParallelOptions: AssignParallelOption[] = [];
  assignParallelSelectedId: number | null = null;
  assignParallelLoading = false;
  assignParallelSaving = false;
  assignParallelError = '';
  assignParallelSuccess = '';

  // publication modal
  publicationCareerId: number | null = null;
  publicationCareers: PublicationCareerRow[] = [];
  publicationPending: PublicationPendingRow[] = [];
  publicationModalRows: PublicationPendingRow[] = [];
  publicationModalCareer = '';
  publicationModalLevelLabel = '';
  publicationModalOpen = false;
  publicationLoading = false;
  publicationError = false;

  loading = true;
  error = false;

  constructor(
    private payService: PayService,
    private parallelService: ParallelService,
    private studentService: StudentService,
  ) {}

  ngOnInit(): void {
    const current = new Date().getFullYear();
    this.gestionOptions = [current, current - 1, current - 2];
    this.loadDashboardData();
    this.loadPublicationSummary();
  }


  normalizePaymentMethod(name: any): string {
    const raw = String(name ?? '').trim().toLowerCase();
    if (!raw) return 'Sin método';
    if (raw === 'efectivo' || raw === 'cash' || raw === 'en efectivo') return 'Efectivo';
    if (raw === 'qr' || raw === 'wr' || raw === 'codigo qr' || raw === 'código qr' || raw === 'pago qr') return 'QR';
    if (raw === 'transferencia' || raw === 'transfer' || raw === 'transferencia bancaria') return 'Transferencia';
    if (raw === 'tarjeta' || raw === 'card' || raw === 'debito' || raw === 'débito' || raw === 'credito' || raw === 'crédito') return 'Tarjeta';
    // Capitalize fallback nicely
    const t = String(name).trim();
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  loadDashboardData(): void {
    this.loading = true;
    this.error = false;
    this.payService.getDashboardData({ gestion: this.selectedGestion, career_id: this.selectedCareerId }).subscribe({
      next: (res: DashboardResponse) => {
        this.institution = res.institution;
        this.gestion = res.gestion;
        const available = res.available_gestiones || [];
        this.gestionOptions = available.length ? available : this.gestionOptions;
        if (this.gestionOptions.length && !this.gestionOptions.includes(this.selectedGestion)) {
          this.selectedGestion = this.gestionOptions[0];
        }
        this.careerOptions = res.filters?.careers || [];
        const k = res.kpis;
        this.totalStudents = k.total_students; this.assignedStudents = k.assigned_students;
        this.unassignedStudents = k.unassigned_students ?? Math.max(k.total_students - k.assigned_students, 0);
        this.totalDocentes = k.total_docentes; this.occupancyRate = k.occupancy_rate; this.totalCapacity = k.total_capacity;
        this.incomeYear = k.income_year; this.incomePrevYear = k.income_prev_year || 0; this.incomeYearDelta = k.income_year_delta ?? null;
        this.incomeMonth = k.income_month; this.incomeToday = k.income_today;
        this.discountYear = k.discount_year || 0; this.avgTicket = k.avg_ticket || 0;
        this.paysToday = k.pays_today; this.paysWeek = k.pays_week; this.paysMonth = k.pays_month; this.paysYear = k.pays_year;
        this.approvalRate = k.approval_rate || 0;
        this.publishedCount = k.published_count || 0; this.approvedCount = k.approved_count || 0;
        this.failedCount = k.failed_count || 0; this.unpublishedCount = k.unpublished_count || 0;
        this.recoveryCount = k.recovery_count || 0; this.recoveryPassed = k.recovery_passed || 0; this.recoveryRate = k.recovery_rate || 0;

        this.monthLabels = (res.monthly_income || []).map(m => m.month);
        this.incomeSeries = [
          { name: `Ingresos ${this.gestion}`, data: (res.monthly_income || []).map(m => m.total) },
          { name: `Ingresos ${this.gestion - 1}`, data: res.monthly_income_prev || [] },
        ];

        this.careerLabels = (res.students_by_career || []).map(c => c.name.toUpperCase());
        this.careerSeries = [
          { name: 'Activos', data: (res.students_by_career || []).map(c => c.active) },
          { name: 'Retirados/Suspendidos', data: (res.students_by_career || []).map(c => c.withdrawn) },
        ];

        this.enrollmentLabels = (res.enrollment_trend || []).map(e => e.month);
        this.enrollmentSeries = [
          { name: 'Nuevas matrículas', data: (res.enrollment_trend || []).map(e => e.new) },
          { name: 'Bajas', data: (res.enrollment_trend || []).map(e => e.withdrawn) },
        ];

        this.incomeCareerLabels = (res.income_by_career || []).map(x => x.name);
        this.incomeCareerSeries = [{ name: 'Ingresos', data: (res.income_by_career || []).map(x => x.total) }];

        this.methodLabels = (res.income_by_method || []).map((x: any) => x.name);
        this.methodSeries = (res.income_by_method || []).map((x: any) => Number(x.total || 0));

        this.gradeStatusSeries = [{ name: 'Calificaciones', data: [this.approvedCount, this.failedCount, this.unpublishedCount] }];

        this.avgCareerLabels = (res.avg_by_career || []).map(x => x.name);
        this.avgCareerSeries = [{ name: 'Promedio', data: (res.avg_by_career || []).map(x => x.avg) }];

        this.levelLabels = (res.students_by_level || []).map(x => x.label || x.course_name);
        this.levelSeries = [{ name: 'Estudiantes', data: (res.students_by_level || []).map(x => x.count) }];

        this.recentPayActivity = res.recent_pay_activity || [];
        this.busiestParallels = res.busiest_parallels || [];
        this.studentsWithoutParallel = res.students_without_parallel?.items || [];
        this.studentsWithoutParallelTotal = res.students_without_parallel?.total || 0;
        this.loading = false;
      },
      error: () => { this.loading = false; this.error = true; },
    });
  }

  onFiltersChange(): void { this.loadDashboardData(); this.loadPublicationSummary(); }
  clearCareerFilter(): void { this.selectedCareerId = null; this.loadDashboardData(); this.loadPublicationSummary(); }

  loadPublicationSummary(): void {
    this.publicationLoading = true; this.publicationError = false;
    this.payService.getPublicationSummary({ gestion: this.selectedGestion, career_id: this.publicationCareerId }).subscribe({
      next: (res: PublicationSummaryResponse) => {
        this.publicationCareers = res.careers || [];
        this.publicationPending = res.pending || [];
        this.publicationLoading = false;
      },
      error: () => { this.publicationCareers = []; this.publicationPending = []; this.publicationLoading = false; this.publicationError = true; },
    });
  }
  onPublicationCareerChange(): void { this.closePublicationModal(); this.loadPublicationSummary(); }
  openPublicationModal(career: PublicationCareerRow): void {
    this.publicationModalCareer = career.career;
    this.publicationModalLevelLabel = career.level_label || 'Año / Semestre';
    this.publicationModalRows = this.publicationPending.filter(r => r.career_id === career.career_id);
    this.publicationModalOpen = true;
  }
  closePublicationModal(): void { this.publicationModalOpen = false; this.publicationModalRows = []; this.publicationModalCareer = ''; this.publicationModalLevelLabel = ''; }
  publicationStatusLabel(status: string): string { return status === 'parcial' ? 'Parcial' : 'Pendiente'; }
  publicationStatusClass(status: string): string { return status === 'parcial' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'; }

  openAssignParallelModal(row: StudentWithoutParallelRow): void {
    this.assignParallelStudent = row;
    this.assignParallelModalOpen = true;
    this.assignParallelOptions = [];
    this.assignParallelSelectedId = null;
    this.assignParallelError = '';
    this.assignParallelSuccess = '';
    const levels = (row.missing_levels && row.missing_levels.length ? row.missing_levels : (row.levels || []));
    this.assignParallelLevel = levels.length > 0 ? levels[0] : 1;
    this.loadAssignParallels();
  }

  closeAssignParallelModal(): void {
    this.assignParallelModalOpen = false;
    this.assignParallelStudent = null;
    this.assignParallelOptions = [];
    this.assignParallelSelectedId = null;
    this.assignParallelError = '';
    this.assignParallelSuccess = '';
  }

  onAssignParallelLevelChange(): void {
    this.assignParallelSelectedId = null;
    this.loadAssignParallels();
  }

  loadAssignParallels(): void {
    const row = this.assignParallelStudent;
    if (!row?.career_id || !this.assignParallelLevel) {
      this.assignParallelOptions = [];
      return;
    }
    this.assignParallelLoading = true;
    this.assignParallelError = '';
    this.parallelService.getParallelsForCareerAtLevel(row.career_id, this.assignParallelLevel).subscribe({
      next: (res: any) => {
        this.assignParallelOptions = res?.parallels || [];
        this.assignParallelLoading = false;
      },
      error: (err: any) => {
        this.assignParallelOptions = [];
        this.assignParallelLoading = false;
        this.assignParallelError = err?.error?.message || 'No se pudieron cargar los paralelos.';
      },
    });
  }

  confirmAssignParallel(): void {
    const row = this.assignParallelStudent;
    if (!row?.career_id || !this.assignParallelSelectedId) return;
    this.assignParallelSaving = true;
    this.assignParallelError = '';
    this.studentService.assignStudentParallel(row.student_id, {
      career_id: row.career_id,
      parallel_id: this.assignParallelSelectedId,
    }).subscribe({
      next: () => {
        this.assignParallelSaving = false;
        this.assignParallelSuccess = 'Paralelo asignado correctamente.';
        this.loadDashboardData();
        this.loadPublicationSummary();
        setTimeout(() => this.closeAssignParallelModal(), 700);
      },
      error: (err: any) => {
        this.assignParallelSaving = false;
        this.assignParallelError = err?.error?.error || err?.error?.message || 'No se pudo asignar el paralelo.';
      },
    });
  }

  initials(name: string = ''): string {
    return name.split(' ').filter(Boolean).slice(0, 2).map(n => n[0]).join('').toUpperCase();
  }
}
