import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { BaseModalComponent } from '../../shared/base-modal/base-modal.component';
import { ButtonComponent } from '../../shared/button/button.component';
import { BaseInputComponent } from '../../shared/base-input/base-input.component';
import { CourseService } from '../../service/course.service';
import { ToastService } from '../../shared/services/toast.service';
import { ParallelService } from '../../service/parallel.service';
import { ScheduleService } from '../../service/schedule.service';
import { SubjectService } from '../../service/subject.service';
import { StudentService } from '../../service/student.service';
import { AuthService } from '../../core/services/auth.service';
import { Roles } from '../../core/constants/roles.constants';
import { BaseModalConfirmComponent } from '../../shared/base-modal-confirm/base-modal-confirm.component';
import { extractLinkUrl, isLinkMaterial } from '../../shared/utils/link.utils';

@Component({
  selector: 'app-courses',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    BaseModalComponent,
    ButtonComponent,
    BaseInputComponent,
    BaseModalConfirmComponent
  ],
  templateUrl: './courses.component.html',
  styleUrl: './courses.component.css',
})
export class CoursesComponent implements OnInit {
  formParallel!: FormGroup;
  private searchTimeout: any;

  titleConfirm : string = '';
  messageConfirm : string = '';
  iconConfirm : string = '';

  toggleLoading: boolean = false
  modalConfirmToggleStatus : boolean = false
  courseIdSelect: number = 0;
  subtitleNewParallel: string = '';
  parallelSelect : any;
  openModalEdit: boolean = false
  search = '';
  currentPage = 1;
  perPage = 10;
  lastPage = 1;
  totalCourses = 0;
  totalLimit: number = 0;
  totalStudentsForCareer: number = 0;

  totalStudents: number = 0;
  totalCapacity: number = 0;
  courses: any[] = [];

  openModalView: boolean = false;
  loading = false;
  loadingModal = false;
  openModalCreate = false;
  confirmDeleteOpen = false;
  deletingCourse = false;

  // Schedule properties
  subjects: any[] = [];
  days = ['Lunes', 'Martes', 'Miercoles', 'Jueves', 'Viernes'];
  careerId: number | null = null;
  savingSchedule = false;

  // Schedule CRUD
  schedules: any[] = [];
  selectedParallel: any = null;
  modalSchedule: boolean = false;
  parallels: any[] = [];
  selectedCourseLevel: number = 0;

  // Materials by parallel
  modalMaterials: boolean = false;
  parallelMaterials: any[] = [];
  loadingMaterials = false;
  materialsParallel: any = null;
  materialSubjectFilter: number | null = null;
  deletingMaterialId: number | null = null;
  confirmDeleteMaterialOpen = false;
  materialToDelete: any = null;

  // Students by parallel
  modalStudents: boolean = false;
  parallelStudents: any[] = [];
  loadingStudents = false;
  studentsParallel: any = null;

  // Advance level from a parallel's student
  modalAdvance: boolean = false;
  advanceStudent: any = null;
  advancePreview: any = null;
  advanceParallels: any[] = [];
  advanceParallelId: number | null = null;
  advanceCurrentLevel: number | null = null;
  advanceNextLevel: number | null = null;
  advanceTotalLevels: number | null = null;
  advanceIsLastLevel = false;
  advanceLoading = false;
  advanceSaving = false;
  advanceConfirmOpen = false;
  advanceEgressConfirmOpen = false;
  advanceResultModal = false;
  advanceResult: any = null;

  // Advance whole parallel
  modalParallelAdvance = false;
  parallelAdvancePreview: any = null;
  parallelAdvanceParallels: any[] = [];
  parallelAdvanceParallelId: number | null = null;
  parallelAdvanceMaxSubjects: number = 6;
  parallelAdvanceLoading = false;
  parallelAdvanceSaving = false;
  parallelAdvanceConfirmOpen = false;
  parallelAdvanceResultModal = false;
  parallelAdvanceResult: any = null;

  // Manual subject assignment
  modalAssignSubjects = false;
  assignSubjectsStudent: any = null;
  assignSubjectsList: any[] = [];
  assignSubjectsLoading = false;
  assignSubjectsSaving = false;

  // Block detail modal
  modalBlockDetail = false;
  blockDetailStudent: any = null;
  loadingBlockDetail = false;

  // Student grades detail modal
  modalGradesDetail = false;
  loadingGradesDetail = false;
  gradesDetailData: any = null;

  // Assignment detail modal (preview data per student)
  modalAssignmentDetail = false;
  assignmentDetailStudent: any = null;

  // Prerequisite alerts detail modal
  modalAlertsDetail = false;
  alertsDetailStudent: any = null;
  alertsDetailAlerts: any[] = [];

  // Form for adding/editing schedule items
  scheduleForm: FormGroup;
  editingScheduleId: number | null = null;
  savingScheduleItem = false;
  showScheduleForm = false;

  // Confirm delete
  confirmDeleteScheduleId: number | null = null;
  confirmDeleteScheduleOpen = false;

  constructor(
    private fb: FormBuilder,
    private courseService: CourseService,
    private parallelService: ParallelService,
    private scheduleService: ScheduleService,
    private subjectService: SubjectService,
    private studentService: StudentService,
    private toast: ToastService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
  ) {
    this.formParallel = this.fb.group({
      course_id: [null, Validators.required],
      turno: ['', Validators.required],
      parallel: ['', [Validators.required, Validators.maxLength(10)]],
      limit: [15, [Validators.required, Validators.min(5)]],
    });

    this.scheduleForm = this.fb.group({
      subject_id: [null, Validators.required],
      day: ['', Validators.required],
      start_time: ['', Validators.required],
      end_time: ['', Validators.required],
    });
  }

  // ── TrackBy functions ──
  trackByIndex(index: number): number { return index; }
  trackById(_index: number, item: any): any { return item?.id ?? item; }
  trackBySigla(_index: number, item: any): string { return item?.sigla ?? _index; }
  trackByLevel(_index: number, item: any): number { return item?.level ?? _index; }
  trackBySlot(_index: number, item: any): string { return `${item.start}-${item.end}`; }
  trackByDay(_index: number, day: string): string { return day; }
  trackByName(_index: number, item: any): string { return item?.name ?? _index; }

  // ── Memoization caches ──
  private _assignSubjectsByLevelCache: { level: number; subjects: any[] }[] | null = null;
  private _assignSubjectsListVersion = 0;
  private _assignSubjectsListCurrentVersion = 0;

  private _timeSlotsCache: { start: string; end: string }[] | null = null;
  private _schedulesVersion = 0;
  private _schedulesCurrentVersion = 0;

  ngOnInit(): void {
    this.loadCourses();
  }

  loadCourses(): void {
    this.loading = true;
    this.courseService
      .getCourses(this.currentPage, this.perPage, this.search)
      .subscribe({
        next: (response) => {
          this.loading = false;
          this.totalCourses = response.total;
          this.totalLimit = response.total_limit;
          this.totalStudentsForCareer = response.total_students;
          this.currentPage = response.courses.current_page;
          this.lastPage = response.courses.last_page;
          this.courses = response.courses.data;
          this.cdr.markForCheck();
        },
        error: (err) => {
          this.loading = false;
          this.toast.error('Error al cargar los cursos');
          this.cdr.markForCheck();
        },
      });
  }

  viewParallels(course: any) {
    this.loadingModal = true;
    this.courseIdSelect = course.id;
    this.subtitleNewParallel = course.career.name + ' > ' + course.name;
    this.openModalView = true;
    this.selectedParallel = null;
    this.careerId = course.career_id;
    this.selectedCourseLevel = course.level;

    this.parallelService.getParallelsByCourse(course.id).subscribe({
      next: (resp) => {
        this.loadingModal = false;
        this.totalStudents = resp.summary.total_students;
        this.totalCapacity = resp.summary.total_capacity;
        this.parallels = resp.parallels;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.loadingModal = false;
        this.cdr.markForCheck();
      },
    });
  }

  // ── Búsqueda con debounce ──
  onSearchChange(): void {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.currentPage = 1;
      this.loadCourses();
    }, 400);
  }

  // ── Paginación ──
  nextPage(): void {
    if (this.currentPage < this.lastPage) {
      this.currentPage++;
      this.loadCourses();
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadCourses();
    }
  }

  goToPage(page: number): void {
    this.currentPage = page;
    this.loadCourses();
  }

  get from(): number {
    return (this.currentPage - 1) * this.perPage + 1;
  }

  get to(): number {
    return Math.min(this.currentPage * this.perPage, this.totalCourses);
  }

  // ── Modal crear paralelo ──
  openModalAddParallel(course: any): void {
    this.courseIdSelect = course.id;
    this.subtitleNewParallel = course.career.name + ' > ' + course.name;
    this.openModalCreate = true;
  }

  openModalAddParallelFromView(): void {
    this.openModalCreate = true;
  }

  // ── Guardar paralelo (crear o editar) ──
  save(): void {
    this.formParallel.patchValue({
      course_id: this.courseIdSelect,
    });
    if (this.formParallel.invalid) {
      this.formParallel.markAllAsTouched();
      this.toast.info('Complete correctamente los campos requeridos.');
      return;
    }
    this.loadingModal = true;

    if (this.openModalEdit && this.parallelSelect) {
      // Editar paralelo existente
      this.parallelService.updateParallel(this.parallelSelect.id, this.formParallel.value).subscribe({
        next: () => {
          this.loadingModal = false;
          const updated = this.formParallel.value;
          const oldLimit = Number(this.parallelSelect.limit) || 0;
          const newLimit = Number(updated.limit) || 0;
          const delta = newLimit - oldLimit;

          const idx = this.parallels.findIndex((p) => p.id === this.parallelSelect.id);
          if (idx !== -1) {
            this.parallels[idx] = {
              ...this.parallels[idx],
              turno: updated.turno,
              paralelo: updated.parallel,
              limit: newLimit,
            };
            this.parallels = [...this.parallels];
          }

          this.totalCapacity = (Number(this.totalCapacity) || 0) + delta;
          this.totalLimit = (Number(this.totalLimit) || 0) + delta;

          this.toast.success('Paralelo actualizado correctamente.');
          this.openModalEdit = false;
          this.parallelSelect = null;
          this.cdr.markForCheck();
        },
        error: (err) => {
          this.loadingModal = false;
          if (err?.status === 422) {
            this.toast.info('No se puede reducir el cupo');
            this.cdr.markForCheck();
            return;
          }
          this.toast.error('Ocurrió un error');
          this.cdr.markForCheck();
        },
      });
    } else {
      // Crear paralelo nuevo
      this.parallelService.createParallel(this.formParallel.value).subscribe({
        next: (resp) => {
          this.loadingModal = false;
          this.toast.success('Paralelo registrado correctamente.');
          this.loadCourses()
          this.openModalCreate = false;

          if (this.openModalView) {
            this.parallelService.getParallelsByCourse(this.courseIdSelect).subscribe({
              next: (resp) => {
                this.parallels = resp.parallels;
                this.cdr.markForCheck();
              },
            });
          }

          this.cdr.markForCheck();
        },
        error: (err) => {
          this.loadingModal = false;
          this.toast.error('Ocurrió un error');
          this.cdr.markForCheck();
        },
      });
    }
  }

  cancel(): void {
    this.openModalCreate = false;
  }

  cancelEdit(): void {
    this.openModalEdit = false;
    this.parallelSelect = null;
  }

  cancelView() {
    this.openModalView = false;
    this.selectedParallel = null;
  }

  // ── Ver materiales enlazados a un paralelo ──
  openMaterials(parallel: any) {
    this.materialsParallel = parallel;
    this.parallelMaterials = [];
    this.materialSubjectFilter = null;
    this.modalMaterials = true;
    this.loadingMaterials = true;

    this.subjectService.getMaterialsByParallel(parallel.id).subscribe({
      next: (resp) => {
        this.loadingMaterials = false;
        this.parallelMaterials = resp.materials || [];
        this.cdr.markForCheck();
      },
      error: () => {
        this.loadingMaterials = false;
        this.parallelMaterials = [];
        this.toast.error('Error al cargar los materiales del paralelo');
        this.cdr.markForCheck();
      },
    });
  }

  cancelMaterials() {
    this.modalMaterials = false;
    this.materialsParallel = null;
    this.parallelMaterials = [];
    this.materialSubjectFilter = null;
    this.deletingMaterialId = null;
    this.confirmDeleteMaterialOpen = false;
    this.materialToDelete = null;
  }

  get materialSubjects(): any[] {
    const map = new Map<number, any>();
    for (const m of this.parallelMaterials) {
      if (m?.subject?.id && !map.has(m.subject.id)) {
        map.set(m.subject.id, m.subject);
      }
    }
    return Array.from(map.values()).sort((a, b) => (a.sigla || '').localeCompare(b.sigla || ''));
  }

  get filteredParallelMaterials(): any[] {
    if (!this.materialSubjectFilter) return this.parallelMaterials;
    return this.parallelMaterials.filter((m) => Number(m?.subject?.id) === Number(this.materialSubjectFilter));
  }

  confirmDeleteParallelMaterial(material: any) {
    if (!this.isAdmin || !material?.id) return;
    this.materialToDelete = material;
    this.confirmDeleteMaterialOpen = true;
  }

  cancelDeleteParallelMaterial() {
    this.confirmDeleteMaterialOpen = false;
    this.materialToDelete = null;
  }

  deleteParallelMaterial() {
    const material = this.materialToDelete;
    if (!this.isAdmin || !material?.id) return;

    this.deletingMaterialId = material.id;
    this.subjectService.deleteMaterial(material.id).subscribe({
      next: () => {
        this.deletingMaterialId = null;
        this.parallelMaterials = this.parallelMaterials.filter((m) => m.id !== material.id);
        this.confirmDeleteMaterialOpen = false;
        this.materialToDelete = null;
        this.toast.success('Material eliminado correctamente');
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.deletingMaterialId = null;
        const msg = err?.error?.error || err?.error?.message || err?.message || 'Error al eliminar el material';
        this.toast.error(msg);
        this.cdr.markForCheck();
      },
    });
  }

  // ── Ver estudiantes de un paralelo ──
  parallelStudentsSubjects: any[] = [];

  get hasParallelAdvanceBlockers(): boolean {
    return (this.parallelStudents || []).some((st: any) =>
      (st?.missing_grade_count || 0) > 0 || (st?.missing_publish_count || 0) > 0 || !!st?.has_pending_publish
    );
  }

  isFailingGrade(value: any): boolean {
    if (value === null || value === undefined || value === '') return false;
    const n = Number(value);
    return Number.isFinite(n) && n < 61;
  }

  openStudents(parallel: any) {
    this.studentsParallel = parallel;
    this.parallelStudents = [];
    this.parallelStudentsSubjects = [];
    this.modalStudents = true;
    this.loadingStudents = true;

    this.parallelService.getStudentsByParallel(parallel.id).subscribe({
      next: (resp) => {
        this.loadingStudents = false;
        this.parallelStudents = resp.students || [];
        this.parallelStudentsSubjects = resp.subjects || [];
        this.cdr.markForCheck();
      },
      error: () => {
        this.loadingStudents = false;
        this.parallelStudents = [];
        this.parallelStudentsSubjects = [];
        this.toast.error('Error al cargar los estudiantes del paralelo');
        this.cdr.markForCheck();
      },
    });
  }

  cancelStudents() {
    this.modalStudents = false;
    this.studentsParallel = null;
    this.parallelStudents = [];
    this.parallelStudentsSubjects = [];
  }

  // ── Avanzar de nivel desde un paralelo ──
  get isAdmin(): boolean {
    const user = this.authService.user;
    if (user?.currentRole?.id == Roles.ADMIN.id) return true;
    return Array.isArray(user?.roles) && user.roles.some((r: any) => r.id == Roles.ADMIN.id);
  }

  ordinalLabel(n: number | null): string {
    const ordinals = ['Primero', 'Segundo', 'Tercer', 'Cuarto', 'Quinto', 'Sexto', 'Séptimo', 'Octavo'];
    return ordinals[(n ?? 0) - 1] || `${n ?? 0}º`;
  }

  openAdvance(student: any) {
    this.advanceStudent = student;
    this.advancePreview = null;
    this.advanceParallels = [];
    this.advanceParallelId = null;
    this.advanceCurrentLevel = null;
    this.advanceNextLevel = null;
    this.advanceTotalLevels = null;
    this.advanceIsLastLevel = false;
    this.modalAdvance = true;
    this.loadAdvancePreview();
  }

  closeAdvance() {
    this.modalAdvance = false;
    this.advanceStudent = null;
    this.advancePreview = null;
    this.advanceParallels = [];
    this.advanceParallelId = null;
    this.advanceResult = null;
    this.advanceResultModal = false;
  }

  loadAdvancePreview() {
    if (!this.advanceStudent || !this.careerId) return;
    this.advanceLoading = true;
    this.studentService.previewAdvanceLevel(this.advanceStudent.id, this.careerId).subscribe({
      next: (res) => {
        this.advanceLoading = false;
        this.advancePreview = res;
        this.advanceCurrentLevel = res.current_level;
        this.advanceNextLevel = res.new_level;
        this.advanceTotalLevels = res.total_levels;
        this.advanceIsLastLevel = res.is_last_level;
        this.advanceParallels = res.available_parallels || [];
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.advanceLoading = false;
        const message = err?.error?.message;
        if (message) {
          this.toast.info(message);
          this.cdr.markForCheck();
          return;
        }
        this.toast.error('Error al obtener la vista previa del avance');
        this.cdr.markForCheck();
      }
    });
  }

  get advanceNeedsParallel(): boolean {
    if (!this.advancePreview) return true;
    if (this.advanceIsLastLevel) return false;
    if (this.advancePreview.all_failed) return false;
    return true;
  }

  get advanceActionLabel(): string {
    if (!this.advancePreview) return 'Confirmar';
    if (this.advanceIsLastLevel) return 'Consolidar cierre';
    if (this.advancePreview.all_failed && this.advanceCurrentLevel === 1) return 'Consolidar (queda en mismo paralelo)';
    if (this.advancePreview.all_failed) return 'Consolidar (quitar paralelo)';
    if (this.advancePreview.arrastre) return 'Avanzar con arrastre';
    return 'Confirmar Avance';
  }

  get advanceConfirmMessage(): string {
    if (!this.advancePreview) {
      return '¿Confirma la acción para el estudiante?';
    }
    if (this.advancePreview.is_last_level) {
      if (this.advancePreview.all_failed || this.advancePreview.arrastre) {
        return 'Se consolidarán materias reprobadas como reinscritas y se quitará el paralelo activo (asignación manual).';
      }
      return 'Se consolidará el egreso: todas las materias aprobadas y se quitará el paralelo activo.';
    }
    if (this.advancePreview.all_failed && this.advanceCurrentLevel === 1) {
      return 'Reprobó todas las materias del nivel 1: se reinscribirán y permanecerá en el mismo paralelo.';
    }
    if (this.advancePreview.all_failed) {
      return 'Reprobó todas las materias: se reinscribirán y se quitará el paralelo activo (asignación manual).';
    }
    const parts = [
      `Moverá al estudiante del nivel ${this.ordinalLabel(this.advanceCurrentLevel)} al ${this.ordinalLabel(this.advanceNextLevel)}.`,
      `Toma ahora: ${(this.advancePreview.assigned || []).length}.`,
      `Aprobadas: ${(this.advancePreview.approved || []).length}.`,
      `Repite: ${(this.advancePreview.repeated || []).length}.`,
      `Pendientes por pre-requisito: ${(this.advancePreview.missing_by_prerequisite || []).length}.`,
    ];
    return parts.join(' ');
  }

  confirmAdvance() {
    if (this.advanceSaving) return;
    if (!this.advanceStudent) return;
    const needsParallel = this.advanceNeedsParallel;
    if (needsParallel && !this.advanceParallelId) {
      this.toast.error('Seleccione un paralelo del siguiente nivel');
      return;
    }
    this.advanceSaving = true;
    this.advanceConfirmOpen = false;
    const payload: any = {
      career_id: this.careerId,
    };
    if (this.advanceParallelId) payload.parallel_id = this.advanceParallelId;
    this.studentService.advanceLevel(this.advanceStudent.id, payload).subscribe({
      next: (res) => {
        this.advanceSaving = false;
        this.advanceResult = res;
        this.advanceResultModal = true;
        this.toast.success(res?.message || 'Proceso completado correctamente');
        this.reloadParallelStudents();
        this.loadCourses();
        this.cdr.markForCheck();
      },
      error: (err: any) => {
        this.advanceSaving = false;
        const message = err?.error?.message;
        if (message) {
          this.toast.info(message);
          this.cdr.markForCheck();
          return;
        }
        if (err.status === 403) {
          this.toast.error('Solo el administrador puede realizar esta acción');
          this.cdr.markForCheck();
          return;
        }
        this.toast.error('Error al procesar el avance de nivel');
        this.cdr.markForCheck();
      }
    });
  }

  confirmGraduate() {
    if (this.advanceSaving) return;
    if (!this.advanceStudent) return;
    if (!this.careerId) return;
    this.advanceSaving = true;
    this.advanceEgressConfirmOpen = false;
    this.studentService.graduate(this.advanceStudent.id, this.careerId).subscribe({
      next: (res) => {
        this.advanceSaving = false;
        this.toast.success(res?.message || 'Estudiante egresado correctamente');
        this.closeAdvance();
        this.reloadParallelStudents();
        this.loadCourses();
        this.cdr.markForCheck();
      },
      error: (err: any) => {
        this.advanceSaving = false;
        const message = err?.error?.message;
        if (message) {
          this.toast.info(message);
          this.cdr.markForCheck();
          return;
        }
        if (err.status === 403) {
          this.toast.error('Solo el administrador puede realizar esta acción');
          this.cdr.markForCheck();
          return;
        }
        this.toast.error('Error al egresar al estudiante');
        this.cdr.markForCheck();
      }
    });
  }

  reloadParallelStudents() {
    if (this.studentsParallel) {
      this.openStudents(this.studentsParallel);
    }
  }

  // ── Avanzar de nivel a todo el paralelo ──
  parallelAdvanceMaxSubjectsTouched = false;

  openParallelAdvance() {
    if (!this.studentsParallel) return;
    this.parallelAdvancePreview = null;
    this.parallelAdvanceParallels = [];
    this.parallelAdvanceParallelId = null;
    this.parallelAdvanceResult = null;
    this.parallelAdvanceResultModal = false;
    this.parallelAdvanceMaxSubjects = 6;
    this.parallelAdvanceMaxSubjectsTouched = false;
    this.modalParallelAdvance = true;
    this.loadParallelAdvancePreview();
  }

  closeParallelAdvance() {
    this.modalParallelAdvance = false;
    this.parallelAdvancePreview = null;
    this.parallelAdvanceParallels = [];
    this.parallelAdvanceParallelId = null;
    this.parallelAdvanceMaxSubjects = 6;
    this.parallelAdvanceMaxSubjectsTouched = false;
    this.parallelAdvanceResult = null;
    this.parallelAdvanceResultModal = false;
  }

  onMaxSubjectsChange() {
    this.parallelAdvanceMaxSubjectsTouched = true;
    this.loadParallelAdvancePreview();
  }

  onParallelAdvanceMaxSubjectsCommit() {
    // Si el usuario abrió el detalle de asignación, refrescamos el conteo (el límite aplica a la selección).
    if (this.assignmentDetailStudent) {
      this.assignmentSelectedCount = this.computeAssignmentSelectedCount();
      this.cdr.markForCheck();
    }
  }

  loadParallelAdvancePreview() {
    if (!this.studentsParallel) return;
    this.parallelAdvanceLoading = true;
    const prevSelections = new Map<number, any>();
    for (const st of (this.parallelAdvancePreview?.students || [])) {
      if (st?.id && st?.__assignmentSelections) prevSelections.set(Number(st.id), { ...st.__assignmentSelections });
    }

    const maxSubjectsToSend = this.parallelAdvanceMaxSubjectsTouched ? this.parallelAdvanceMaxSubjects : null;
    this.parallelService.previewParallelAdvance(this.studentsParallel.id, maxSubjectsToSend).subscribe({
      next: (res) => {
        this.parallelAdvanceLoading = false;
        this.parallelAdvancePreview = res;
        this.parallelAdvanceParallels = res.available_parallels || [];

        // Preservar selecciones manuales por estudiante al recargar preview
        for (const st of (this.parallelAdvancePreview?.students || [])) {
          const prev = prevSelections.get(Number(st.id));
          if (prev) st.__assignmentSelections = prev;
        }

        // Por defecto: número de materias del nivel siguiente (nivel al que avanzan)
        if (!this.parallelAdvanceMaxSubjectsTouched) {
          const nextLevelCount = Number(res?.next_level_subject_count || res?.max_subjects || 0);
          if (nextLevelCount > 0) {
            this.parallelAdvanceMaxSubjects = nextLevelCount;
          }
        }

        // Si el modal de detalle está abierto, re-vincular al estudiante actualizado (evita datos stale/pesados).
        if (this.modalAssignmentDetail && this.assignmentDetailStudent?.id) {
          const updated = (this.parallelAdvancePreview?.students || []).find((x: any) => Number(x.id) === Number(this.assignmentDetailStudent.id));
          if (updated) {
            this.assignmentDetailStudent = updated;
            this.initAssignmentDetailSelections(updated);
            this.assignmentSelectedCount = this.computeAssignmentSelectedCount();
            this.assignmentDetailGroups = this.buildAssignmentDetailGroups(updated);
          } else {
            this.closeAssignmentDetail();
          }
        }

        this.cdr.markForCheck();
      },
      error: (err) => {
        this.parallelAdvanceLoading = false;
        const message = err?.error?.message;
        if (message) {
          this.toast.info(message);
          this.cdr.markForCheck();
          return;
        }
        this.toast.error('Error al obtener la vista previa del avance del paralelo');
        this.cdr.markForCheck();
      },
    });
  }

  get parallelAdvanceConfirmMessage(): string {
    if (!this.parallelAdvancePreview) {
      return '¿Confirma la acción para los estudiantes del paralelo?';
    }
    const s = this.parallelAdvancePreview.summary || {};
    const blocked = s.blocked ?? 0;
    if (this.parallelAdvancePreview.is_last_level) {
      const graduatable = s.graduatable ?? 0;
      const stay = Math.max(0, (s.last_level ?? 0) - graduatable);
      let msg = `Último nivel: todos saldrán del paralelo. ${graduatable} estudiante(s) apto(s) serán egresados.`;
      if (stay > 0) msg += ` ${stay} con materias pendientes/reprobadas se registrarán de nuevo en el mismo paralelo.`;
      if (graduatable === 0 && stay === 0) msg = 'No hay estudiantes aptos para egresar (faltan calificaciones o hay materias reprobadas).';
      msg += ' Esta acción no se puede deshacer.';
      return msg;
    }
    const advanceable = s.advanceable ?? 0;
    const skipped = (s.last_level ?? 0) + (s.no_active_parallel ?? 0);
    const total = (advanceable ?? 0) + blocked + skipped;
    let msg = `Se avanzarán ${advanceable} estudiante(s) del nivel ${this.ordinalLabel(this.parallelAdvancePreview.current_level)} al ${this.ordinalLabel(this.parallelAdvancePreview.new_level)}.`;
    if (skipped > 0) msg += ` ${skipped} se omiten (último nivel o sin paralelo).`;
    if (blocked > 0) msg += ` ${blocked} quedarán bloqueados (sin calificación completa).`;
    if (advanceable === 0 && blocked > 0 && total === blocked) {
      msg = '⚠️ No hay calificaciones registradas (todas las notas son < 61 o inexistentes). No se puede analizar el avance. Esta acción no se puede deshacer.';
    }
    if (advanceable === 0 && blocked === 0 && skipped === 0 && total === 0) {
      msg = 'No hay estudiantes con datos suficientes para avanzar. Esta acción no se puede deshacer.';
    }
    msg += ' Esta acción no se puede deshacer.';
    return msg;
  }

  hasSufficientParallel(): boolean {
    return (this.parallelAdvanceParallels || []).some((p) => p.sufficient);
  }

  hasMissingGradesForParallelAdvance(): boolean {
    const students = this.parallelAdvancePreview?.students || [];
    // Bloquea si hay estudiantes con materias sin calificación/publicación pendiente.
    return students.some((st: any) => (st?.pending || []).length > 0);
  }

  confirmParallelAdvance() {
    if (this.parallelAdvanceSaving) return;
    if (!this.studentsParallel) return;
    const isLastLevel = !!this.parallelAdvancePreview?.is_last_level;
    if (!isLastLevel && !this.parallelAdvanceParallelId) {
      this.toast.error('Seleccione un paralelo del siguiente nivel');
      return;
    }
    this.parallelAdvanceSaving = true;
    this.parallelAdvanceConfirmOpen = false;

    // Selecciones manuales por estudiante (desde el detalle de asignación)
    const selections: any = {};
    for (const st of (this.parallelAdvancePreview?.students || [])) {
      if (st?.__assignmentSelections && Object.keys(st.__assignmentSelections).length > 0) {
        selections[String(st.id)] = st.__assignmentSelections;
      }
    }
    const hasSelections = Object.keys(selections).length > 0;

    this.parallelService.advanceParallelLevel(this.studentsParallel.id, this.parallelAdvanceParallelId, this.parallelAdvanceMaxSubjects, hasSelections ? selections : null).subscribe({
      next: (res) => {
        this.parallelAdvanceSaving = false;
        this.parallelAdvanceResult = res;
        this.toast.success(res?.message || 'Paralelo avanzado de nivel correctamente');

        // Cerrar modales previos y dejar solo "Ver paralelos"
        this.parallelAdvanceConfirmOpen = false;
        this.closeParallelAdvance();
        this.cancelStudents();
        this.parallelAdvanceResultModal = false;

        // Actualizar conteo de activos del paralelo en "Ver paralelos"
        if (this.courseIdSelect) {
          this.parallelService.getParallelsByCourse(this.courseIdSelect).subscribe({
            next: (resp) => {
              this.totalStudents = resp.summary?.total_students ?? this.totalStudents;
              this.totalCapacity = resp.summary?.total_capacity ?? this.totalCapacity;
              this.parallels = resp.parallels || [];
              const course = this.courses.find((c: any) => c.id === this.courseIdSelect);
              if (course) {
                course.students_count = resp.summary?.total_students ?? course.students_count;
                course.parallels_count = (resp.parallels || []).length;
                this.courses = [...this.courses];
              }
              this.cdr.markForCheck();
            },
            error: () => {
              this.cdr.markForCheck();
            },
          });
        }

        this.cdr.markForCheck();
      },
      error: (err: any) => {
        this.parallelAdvanceSaving = false;
        const message = err?.error?.message;
        if (message) {
          this.toast.info(message);
          this.cdr.markForCheck();
          return;
        }
        if (err.status === 403) {
          this.toast.error('Solo el administrador puede realizar esta acción');
          this.cdr.markForCheck();
          return;
        }
        this.toast.error('Error al avanzar de nivel el paralelo');
        this.cdr.markForCheck();
      },
    });
  }

  // ── Asignación manual de materias ──
  openAssignSubjects(student: any) {
    this.assignSubjectsStudent = student;
    this.assignSubjectsList = [];
    this._assignSubjectsByLevelCache = null;
    this.modalAssignSubjects = true;
    this.loadCareerSubjects();
  }

  closeAssignSubjects() {
    this.modalAssignSubjects = false;
    this.assignSubjectsStudent = null;
    this.assignSubjectsList = [];
    this._assignSubjectsByLevelCache = null;
  }

  loadCareerSubjects() {
    if (!this.assignSubjectsStudent) return;
    const careerId = this.assignSubjectsStudent.career_id || this.careerId;
    if (!careerId) {
      this.assignSubjectsLoading = false;
      this.toast.error('No se pudo determinar la carrera');
      return;
    }
    this.assignSubjectsLoading = true;
    this.studentService.getCareerSubjects(this.assignSubjectsStudent.id, careerId).subscribe({
      next: (res) => {
        this.assignSubjectsLoading = false;
        this.assignSubjectsList = res.subjects || [];
        this._assignSubjectsByLevelCache = null;
        this.cdr.markForCheck();
      },
      error: () => {
        this.assignSubjectsLoading = false;
        this.toast.error('Error al cargar materias');
        this.cdr.markForCheck();
      }
    });
  }

  toggleSubjectStatus(subject: any, newStatus: string) {
    subject.status = newStatus;
    subject.enrolled = true;
    subject.observation = newStatus === 'Registrado' ? 'Sin calificación' : 'Falta';
    this._assignSubjectsByLevelCache = null;
  }

  getAssignSubjectsByLevel(): { level: number; subjects: any[] }[] {
    if (this._assignSubjectsListCurrentVersion === this._assignSubjectsListVersion && this._assignSubjectsByLevelCache) {
      return this._assignSubjectsByLevelCache;
    }
    const groups: { level: number; subjects: any[] }[] = [];
    const sorted = [...this.assignSubjectsList].sort((a, b) => a.level - b.level);
    for (const s of sorted) {
      let group = groups.find(g => g.level === s.level);
      if (!group) {
        group = { level: s.level, subjects: [] };
        groups.push(group);
      }
      group.subjects.push(s);
    }
    this._assignSubjectsByLevelCache = groups;
    this._assignSubjectsListCurrentVersion = this._assignSubjectsListVersion;
    return groups;
  }

  markFailedSubjectsAsRegistered() {
    const candidates = (this.assignSubjectsList || []).filter(
      (s: any) => s.observation !== 'Aprobado' && s.observation !== 'Aprobado con recuperación'
    );
    let changed = 0;
    for (const s of candidates) {
      if (s.status !== 'Registrado' || !s.enrolled) {
        s.status = 'Registrado';
        s.enrolled = true;
        changed++;
      }
    }
    if (changed === 0) {
      this.toast.info('No hay materias reprobadas/faltantes para reinscribir');
    } else {
      this.toast.success(`${changed} materia(s) marcadas como Registrado. Guarde cambios para confirmar.`);
    }
    this.cdr.markForCheck();
  }

  saveAssignSubjects() {
    if (!this.assignSubjectsStudent || !this.careerId) return;
    this.assignSubjectsSaving = true;

    // Incluye también materias marcadas como Registrado aunque antes no estuvieran inscritas (reinscripción).
    const subjects = this.assignSubjectsList
      .filter(s => s.observation !== 'Aprobado' && s.observation !== 'Aprobado con recuperación')
      .filter(s => s.enrolled || s.status === 'Registrado')
      .map(s => ({ subject_id: s.id, status: s.status }));

    this.studentService.assignSubjects(this.assignSubjectsStudent.id, this.careerId, subjects).subscribe({
      next: () => {
        this.assignSubjectsSaving = false;
        this.toast.success('Materias actualizadas correctamente');
        this.closeAssignSubjects();
        // Si el modal de avance paralelo está abierto, recargar preview
        if (this.modalParallelAdvance) {
          this.loadParallelAdvancePreview();
        } else {
          this.reloadParallelStudents();
        }
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.assignSubjectsSaving = false;
        const message = err?.error?.message;
        this.toast.error(message || 'Error al guardar materias');
        this.cdr.markForCheck();
      }
    });
  }

  // ── Detalle de bloqueo ──
  openBlockDetail(student: any) {
    this.blockDetailStudent = null;
    this.loadingBlockDetail = true;
    this.modalBlockDetail = true;
    setTimeout(() => {
      this.blockDetailStudent = student;
      this.loadingBlockDetail = false;
      this.cdr.markForCheck();
    }, 30);
  }

  closeBlockDetail() {
    this.modalBlockDetail = false;
    this.blockDetailStudent = null;
  }

  assignFromBlockDetail() {
    const student = this.blockDetailStudent;
    this.closeBlockDetail();
    this.openAssignSubjects(student);
  }

  // ── Detalle de asignación por estudiante (datos del preview) ──
  assignmentDetailGroups: any[] = [];
  assignmentSelectedCount = 0;

  openAssignmentDetail(student: any) {
    this.assignmentDetailStudent = student;
    this.initAssignmentDetailSelections(student);
    this.assignmentSelectedCount = this.computeAssignmentSelectedCount();
    this.assignmentDetailGroups = this.buildAssignmentDetailGroups(student);
    this.modalAssignmentDetail = true;
    this.cdr.markForCheck();
  }

  closeAssignmentDetail() {
    this.modalAssignmentDetail = false;
    this.assignmentDetailStudent = null;
    this.assignmentDetailGroups = [];
    this.assignmentSelectedCount = 0;
  }

  initAssignmentDetailSelections(student: any): void {
    if (!student) return;
    if (!student.__assignmentSelections) student.__assignmentSelections = {};
    const sel = student.__assignmentSelections;
    for (const it of (student.assigned || [])) {
      if (sel[it.id] === undefined) sel[it.id] = it.prerequisite_met === false ? 'no-asignar' : 'assign';
    }
    for (const it of (student.missing_by_prerequisite || [])) {
      if (sel[it.id] === undefined) sel[it.id] = 'no-asignar';
    }
  }

  getAssignmentSelection(subjectId: number): string {
    const sel = this.assignmentDetailStudent?.__assignmentSelections || {};
    return sel[subjectId] || 'no-asignar';
  }

  setAssignmentSelection(item: any, value: string): void {
    if (!this.assignmentDetailStudent) return;
    if (!this.assignmentDetailStudent.__assignmentSelections) this.assignmentDetailStudent.__assignmentSelections = {};
    const sel = this.assignmentDetailStudent.__assignmentSelections;
    if (value === 'assign') {
      if (item?.prerequisite_met === false) {
        this.toast.error(`No cumple prerrequisito: ${item?.subject_sigla || 'N/A'}`);
        sel[item.id] = 'no-asignar';
        this.assignmentSelectedCount = this.computeAssignmentSelectedCount();
        return;
      }
      const limit = Number(this.parallelAdvanceMaxSubjects || 0);
      const currentlyAssigned = sel[item.id] === 'assign';
      if (!currentlyAssigned && this.assignmentSelectedCount >= limit) {
        this.toast.error(`Límite de ${limit} materia(s) alcanzado. Aumente el límite o quite otra materia.`);
        sel[item.id] = 'no-asignar';
        this.assignmentSelectedCount = this.computeAssignmentSelectedCount();
        return;
      }
      sel[item.id] = 'assign';
    } else {
      sel[item.id] = 'no-asignar';
    }
    this.assignmentSelectedCount = this.computeAssignmentSelectedCount();
  }

  computeAssignmentSelectedCount(): number {
    const s = this.assignmentDetailStudent;
    if (!s) return 0;
    const sel = s.__assignmentSelections || {};
    let count = 0;
    for (const it of (s.assigned || [])) if (sel[it.id] === 'assign') count++;
    for (const it of (s.missing_by_prerequisite || [])) if (sel[it.id] === 'assign') count++;
    return count;
  }

  getAssignmentSelectedCount(): number {
    return this.assignmentSelectedCount;
  }

  canAssignAssignmentItem(item: any): boolean {
    if (item?.prerequisite_met === false) return false;
    const sel = this.assignmentDetailStudent?.__assignmentSelections || {};
    if (sel[item.id] === 'assign') return true;
    return this.assignmentSelectedCount < Number(this.parallelAdvanceMaxSubjects || 0);
  }

  assignmentAssignDisabledReason(item: any): string {
    if (item?.prerequisite_met === false) return ' (sin prerrequisito)';
    const sel = this.assignmentDetailStudent?.__assignmentSelections || {};
    if (sel[item.id] !== 'assign' && this.assignmentSelectedCount >= Number(this.parallelAdvanceMaxSubjects || 0)) {
      return ' (límite alcanzado)';
    }
    return '';
  }

  levelUnitLabel(level?: number): string {
    const t = Number(this.parallelAdvancePreview?.career_type);
    return t === 1 ? 'Año' : 'Semestre';
  }

  buildAssignmentDetailGroups(student: any): any[] {
    const s = student;
    if (!s) return [];

    const map = new Map<number, any>();
    const ensure = (level: number) => {
      const lv = Number(level || 0);
      if (!map.has(lv)) {
        map.set(lv, { level: lv, approved: [], repeated: [], pending: [], assigned: [], missing: [] });
      }
      return map.get(lv);
    };

    for (const it of (s.approved || [])) ensure(it.level).approved.push(it);
    for (const it of (s.repeated || [])) ensure(it.level).repeated.push(it);
    for (const it of (s.pending || [])) ensure(it.level).pending.push(it);
    for (const it of (s.assigned || [])) ensure(it.level).assigned.push(it);
    for (const it of (s.missing_by_prerequisite || [])) ensure(it.level).missing.push(it);

    const nextLevel = Number(this.parallelAdvancePreview?.new_level || 0);
    const groups = Array.from(map.values()).sort((a: any, b: any) => {
      const aNext = nextLevel > 0 && a.level === nextLevel ? 0 : 1;
      const bNext = nextLevel > 0 && b.level === nextLevel ? 0 : 1;
      return (aNext - bNext) || (a.level - b.level);
    });
    for (const g of groups) {
      const byName = (a: any, b: any) => String(a?.name || '').localeCompare(String(b?.name || ''));
      g.approved.sort(byName); g.repeated.sort(byName); g.pending.sort(byName); g.assigned.sort(byName); g.missing.sort(byName);
      g.total = g.approved.length + g.repeated.length + g.pending.length + g.assigned.length + g.missing.length;
      g.isNextLevel = nextLevel > 0 && g.level === nextLevel;
    }
    return groups;
  }

  // Compat: ya no se usa en template (se usa assignmentDetailGroups cacheado)
  getAssignmentDetailGroups(): any[] {
    return this.assignmentDetailGroups;
  }

  getGradeColor(grade: number | null): string {
    if (grade === null || grade === undefined) return 'text-slate-400';
    return grade >= 61 ? 'text-emerald-600' : 'text-red-600';
  }

  getObservationClass(observation: string): string {
    switch (observation) {
      case 'Aprobado': return 'bg-emerald-100 text-emerald-700';
      case 'Aprobado con recuperación': return 'bg-amber-100 text-amber-700';
      case 'Reprobado': return 'bg-red-100 text-red-700';
      case 'Sin calificación': return 'bg-slate-100 text-slate-500';
      case 'No inscrito': return 'bg-slate-100 text-slate-400';
      default: return 'bg-slate-100 text-slate-500';
    }
  }

  getApprovedCount(): number {
    if (!this.gradesDetailData?.subjects) return 0;
    return this.gradesDetailData.subjects.filter((s: any) =>
      s.observation === 'Aprobado' || s.observation === 'Aprobado con recuperación'
    ).length;
  }

  getRepeatedCount(): number {
    if (!this.gradesDetailData?.subjects) return 0;
    return this.gradesDetailData.subjects.filter((s: any) =>
      s.observation === 'Reprobado'
    ).length;
  }

  getPendingCount(): number {
    if (!this.gradesDetailData?.subjects) return 0;
    return this.gradesDetailData.subjects.filter((s: any) =>
      s.observation === 'Sin calificación' || s.observation === 'No inscrito'
    ).length;
  }

  // ── Detalle de alertas de pre-requisito ──
  openAlertsDetail(student: any) {
    this.alertsDetailStudent = student;
    this.alertsDetailAlerts = student.prerequisite_alerts || [];
    this.modalAlertsDetail = true;
  }

  closeAlertsDetail() {
    this.modalAlertsDetail = false;
    this.alertsDetailStudent = null;
    this.alertsDetailAlerts = [];
  }

  // ── Detalle de bloqueo desde resultado del avance del paralelo ──
  openBlockDetailFromResult(student: any) {
    this.blockDetailStudent = null;
    this.loadingBlockDetail = true;
    this.modalBlockDetail = true;
    setTimeout(() => {
      this.blockDetailStudent = {
        name: student.name,
        block_reasons: student.block_reasons || [],
      };
      this.loadingBlockDetail = false;
      this.cdr.markForCheck();
    }, 30);
  }

  assignFromResult(student: any) {
    this.openAssignSubjects({
      id: student.id,
      name: student.name,
    });
  }

  isLink(material: any): boolean {
    return isLinkMaterial(material);
  }

  openLink(material: any) {
    this.subjectService.getMaterialAccess(material.id).subscribe({
      next: (resp) => {
        const url = extractLinkUrl(resp?.url || '');
        if (!url) {
          this.toast.error('El enlace no es válido');
        } else {
          window.open(url, '_blank', 'noopener,noreferrer');
        }
        this.cdr.markForCheck();
      },
      error: () => {
        this.toast.error('No se pudo abrir el enlace');
        this.cdr.markForCheck();
      },
    });
  }

  viewMaterial(material: any) {
    if (this.isLink(material)) {
      this.openLink(material);
      return;
    }

    this.subjectService.dowloadFile(material.id).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        window.open(url, '_blank');
        setTimeout(() => {
          window.URL.revokeObjectURL(url);
        }, 1000);
        this.cdr.markForCheck();
      },
      error: () => {
        this.toast.error('Error al abrir el archivo');
        this.cdr.markForCheck();
      },
    });
  }

  downloadMaterial(material: any) {
    if (this.isLink(material)) {
      this.openLink(material);
      return;
    }

    this.subjectService.dowloadFile(material.id).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const newWindow = window.open(url, '_blank');
        if (newWindow) {
          setTimeout(() => {
            window.URL.revokeObjectURL(url);
          }, 1000);
        } else {
          const a = document.createElement('a');
          a.href = url;
          a.download = `archivo_${material.id}`;
          a.click();
          window.URL.revokeObjectURL(url);
        }
        this.cdr.markForCheck();
      },
      error: () => {
        this.toast.error('Error al descargar el archivo');
        this.cdr.markForCheck();
      },
    });
  }

  // ── Schedule / Horario CRUD ──

  selectParallel(parallel: any) {
    this.selectedParallel = parallel;
    this.modalSchedule = true;
    this.schedules = [];
    this._timeSlotsCache = null;
    this.showScheduleForm = false;
    this.editingScheduleId = null;
    this.scheduleForm.reset();
    this.confirmDeleteScheduleId = null;
    this.confirmDeleteScheduleOpen = false;

    // Cargar materias de la carrera filtradas por el nivel del curso
    if (this.careerId && this.selectedCourseLevel) {
      this.scheduleService.getSubjectsByCareer(this.careerId, this.selectedCourseLevel).subscribe({
        next: (resp) => {
          this.subjects = resp.subjects || [];
          this.cdr.markForCheck();
        },
        error: () => {
          this.subjects = [];
          this.cdr.markForCheck();
        },
      });
    }

    // Cargar horario existente
    this.loadSchedules();
  }

  loadSchedules() {
    if (!this.selectedParallel) return;
    this.scheduleService.getByParallel(this.selectedParallel.id).subscribe({
      next: (resp) => {
        this.schedules = resp.schedules || [];
        this._timeSlotsCache = null;
        this.cdr.markForCheck();
      },
      error: () => {
        this.schedules = [];
        this._timeSlotsCache = null;
        this.cdr.markForCheck();
      },
    });
  }

  getSubjectName(subjectId: number | null): string {
    if (!subjectId) return '';
    const subject = this.subjects.find((s) => s.id === subjectId);
    return subject ? `${subject.sigla} - ${subject.name}` : '';
  }

  // ── Add / Edit Schedule Item ──
  openAddScheduleForm() {
    this.editingScheduleId = null;
    this.scheduleForm.reset();
    this.showScheduleForm = true;
  }

  openEditScheduleForm(schedule: any) {
    this.editingScheduleId = schedule.id;
    this.scheduleForm.patchValue({
      subject_id: schedule.subject_id,
      day: schedule.day,
      start_time: this.normalizeTime(schedule.start_time),
      end_time: this.normalizeTime(schedule.end_time),
    });
    this.showScheduleForm = true;
  }

  cancelScheduleForm() {
    this.showScheduleForm = false;
    this.editingScheduleId = null;
    this.scheduleForm.reset();
  }

  saveScheduleItem() {
    if (this.scheduleForm.invalid) {
      this.scheduleForm.markAllAsTouched();
      this.toast.info('Complete todos los campos requeridos.');
      return;
    }

    const formValue = this.scheduleForm.value;
    if (formValue.start_time >= formValue.end_time) {
      this.toast.info('La hora de fin debe ser mayor a la hora de inicio.');
      return;
    }

    this.savingScheduleItem = true;
    const data = {
      subject_id: formValue.subject_id,
      day: formValue.day,
      start_time: formValue.start_time,
      end_time: formValue.end_time,
      parallel_id: this.selectedParallel.id,
    };

    if (this.editingScheduleId) {
      // Update existing
      this.scheduleService.updateSchedule(this.editingScheduleId, data).subscribe({
        next: (resp) => {
          this.savingScheduleItem = false;
          this.toast.success('Horario actualizado correctamente.');
          this.cancelScheduleForm();
          this.loadSchedules();
          this.cdr.markForCheck();
        },
        error: () => {
          this.savingScheduleItem = false;
          this.toast.error('Error al actualizar el horario.');
          this.cdr.markForCheck();
        },
      });
    } else {
      // Create new
      this.scheduleService.createSchedule(data).subscribe({
        next: (resp) => {
          this.savingScheduleItem = false;
          this.toast.success('Horario agregado correctamente.');
          this.cancelScheduleForm();
          this.loadSchedules();
          this.cdr.markForCheck();
        },
        error: () => {
          this.savingScheduleItem = false;
          this.toast.error('Error al agregar el horario.');
          this.cdr.markForCheck();
        },
      });
    }
  }

  // ── Delete Schedule Item ──
  confirmDeleteSchedule(scheduleId: number) {
    this.confirmDeleteScheduleId = scheduleId;
    this.confirmDeleteScheduleOpen = true;
  }

  cancelDeleteSchedule() {
    this.confirmDeleteScheduleId = null;
    this.confirmDeleteScheduleOpen = false;
  }

  deleteSchedule() {
    if (!this.confirmDeleteScheduleId) return;
    this.savingScheduleItem = true;
    this.scheduleService.deleteSchedule(this.confirmDeleteScheduleId).subscribe({
      next: () => {
        this.savingScheduleItem = false;
        this.toast.success('Horario eliminado correctamente.');
        this.cancelDeleteSchedule();
        this.loadSchedules();
        this.cdr.markForCheck();
      },
      error: () => {
        this.savingScheduleItem = false;
        this.toast.error('Error al eliminar el horario.');
        this.cdr.markForCheck();
      },
    });
  }

  openEditModal(parallel: any){
    this.parallelSelect = parallel;
    this.formParallel.patchValue({
      course_id: this.courseIdSelect,
      turno: parallel.turno,
      parallel: parallel.paralelo,
      limit: parallel.limit,
    });
    this.openModalEdit = true;
  }

  toggleStatus(parallel : any){
    this.parallelSelect = parallel.id;
    this.modalConfirmToggleStatus = true;
    if(parallel.status == 1){
      this.titleConfirm = "Inhabilitar paralelo"
      this.messageConfirm = "¿Esta accion inhabilitara al paralelo?"
      this.iconConfirm = "fa-solid fa-triangle-exclamation text-4xl text-red-600"
    }else{
      this.titleConfirm = "Habilitar paralelo"
      this.messageConfirm = "¿Esta accion habilitara al paralelo?"
      this.iconConfirm = "fa-solid fa-circle-check text-4xl text-green-600";
    }
  }
  confirmToggleStatus(){
    this.modalConfirmToggleStatus = false;
    this.parallelService.toggleStatus(this.parallelSelect).subscribe({
      next: (resp) =>{
          this.toast.success('El paralelo se habilito')
          const parallel = this.parallels.find(
            p => p.id === this.parallelSelect
          );
          if (parallel) {
            parallel.status = parallel.status ? 0 : 1;
          }
          this.cdr.markForCheck();
      },
      error: (err) =>{
        if(err.status = 422){
          this.toast.info('El paralelo no puede inhabilitarse')
          this.cdr.markForCheck();
          return
        }
        this.toast.error('Error al actualizar el paralelo')
        this.cdr.markForCheck();
      }
    })

  }
  // ── Get day name in Spanish ──
  getDayName(day: string): string {
    const dayMap: { [key: string]: string } = {
      'Lunes': 'Lunes',
      'Martes': 'Martes',
      'Miercoles': 'Miércoles',
      'Jueves': 'Jueves',
      'Viernes': 'Viernes',
      'Sabado': 'Sábado',
      'Domingo': 'Domingo',
    };
    return dayMap[day] || day;
  }

  // ── Grilla de horarios ──
  /** Normaliza hora "09:00:00" -> "09:00" para comparar */
  private normalizeTime(time: string): string {
    return time ? time.substring(0, 5) : '';
  }

  /** Paleta de colores para materias */
  private readonly SUBJECT_COLORS = [
    { bg: 'bg-blue-100', border: 'border-blue-300', text: 'text-blue-800', sigla: 'text-blue-600' },
    { bg: 'bg-emerald-100', border: 'border-emerald-300', text: 'text-emerald-800', sigla: 'text-emerald-600' },
    { bg: 'bg-amber-100', border: 'border-amber-300', text: 'text-amber-800', sigla: 'text-amber-600' },
    { bg: 'bg-rose-100', border: 'border-rose-300', text: 'text-rose-800', sigla: 'text-rose-600' },
    { bg: 'bg-violet-100', border: 'border-violet-300', text: 'text-violet-800', sigla: 'text-violet-600' },
    { bg: 'bg-cyan-100', border: 'border-cyan-300', text: 'text-cyan-800', sigla: 'text-cyan-600' },
    { bg: 'bg-orange-100', border: 'border-orange-300', text: 'text-orange-800', sigla: 'text-orange-600' },
    { bg: 'bg-teal-100', border: 'border-teal-300', text: 'text-teal-800', sigla: 'text-teal-600' },
    { bg: 'bg-pink-100', border: 'border-pink-300', text: 'text-pink-800', sigla: 'text-pink-600' },
    { bg: 'bg-indigo-100', border: 'border-indigo-300', text: 'text-indigo-800', sigla: 'text-indigo-600' },
    { bg: 'bg-lime-100', border: 'border-lime-300', text: 'text-lime-800', sigla: 'text-lime-600' },
    { bg: 'bg-fuchsia-100', border: 'border-fuchsia-300', text: 'text-fuchsia-800', sigla: 'text-fuchsia-600' },
  ];

  private subjectColorMap = new Map<number, { bg: string; border: string; text: string; sigla: string }>();
  private nextColorIndex = 0;

  getSubjectColor(subjectId: number | undefined): { bg: string; border: string; text: string; sigla: string } {
    if (!subjectId) return this.SUBJECT_COLORS[0];
    if (!this.subjectColorMap.has(subjectId)) {
      this.subjectColorMap.set(subjectId, this.SUBJECT_COLORS[this.nextColorIndex % this.SUBJECT_COLORS.length]);
      this.nextColorIndex++;
    }
    return this.subjectColorMap.get(subjectId)!;
  }

  getScheduleForSlot(day: string, startTime: string): any {
    return this.schedules.find(s =>
      s.day === day && this.normalizeTime(s.start_time) === startTime
    ) || null;
  }

  get timeSlots(): { start: string; end: string }[] {
    if (this._schedulesCurrentVersion === this._schedulesVersion && this._timeSlotsCache) {
      return this._timeSlotsCache;
    }
    const seen = new Set<string>();
    const slots: { start: string; end: string }[] = [];
    for (const s of this.schedules) {
      const start = this.normalizeTime(s.start_time);
      const end = this.normalizeTime(s.end_time);
      const key = `${start}-${end}`;
      if (!seen.has(key)) {
        seen.add(key);
        slots.push({ start, end });
      }
    }
    this._timeSlotsCache = slots.sort((a, b) => a.start.localeCompare(b.start));
    this._schedulesCurrentVersion = this._schedulesVersion;
    return this._timeSlotsCache;
  }

}
