import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonComponent } from '../../shared/button/button.component';
import { BaseModalComponent } from '../../shared/base-modal/base-modal.component';
import { BaseInputComponent } from '../../shared/base-input/base-input.component';
import { CareerService } from '../../service/career.service';
import { ConceptService } from '../../service/concept.service';
import { CareerForSelect } from '../../interfaces/career';
import { StudentService } from '../../service/student.service';
import { ToastService } from '../../shared/services/toast.service';
import { ParallelService } from '../../service/parallel.service';
import { BaseModalConfirmComponent } from '../../shared/base-modal-confirm/base-modal-confirm.component';
import { AuthService } from '../../core/services/auth.service';
import { Roles } from '../../core/constants/roles.constants';

export interface Student {
  id: number;
  user_id: number;
  career_id: number;
  student_careers : any[],
  user: {
    id: number;
    name: string;
    first_lastname: string;
    second_lastname: string;
    email: string;
    ci: string | number;
    status: number
  };
  careers: (CareerForSelect & { pivot?: { status: string } })[];
  matricula: string;
}
interface Card {
  total: number;
  actives: number;
  inactives: number;
}
@Component({
  selector: 'app-students',
  imports: [
    CommonModule,
    FormsModule,
    ButtonComponent,
    BaseModalComponent,
    BaseInputComponent,
    BaseModalConfirmComponent
  ],
  templateUrl: './students.component.html',
  styleUrl: './students.component.css',
})
export class StudentsComponent {
  private searchTimeout: any;
  parallels: any[] = []
  modalParallels : boolean = false
  students: Student[] = [];
  dataCards: Card = {
    total: 0,
    actives: 0,
    inactives: 0,
  };

  search: string = '';
  currentPage = 1;
  perPage = 10;
  lastPage = 1;
  totalStudents = 0;
  loading = false;
  saving = false;

    registerModalStudent = false;
  viewModalStudent = false;
  editModalStudent = false;
  optionModalStudent = false;
  parallelHistoryModal = false;
  subjectHistoryModal = false;
    careersForSelect: CareerForSelect[] = [];
  selectedStudent: any | null = null;
  parallelHistory: any[] = [];
  subjectHistory: any[] = [];
  subjectHistoryGroups: any[] = [];
  planByCareer: any[] = [];
  trackingByCareer: any[] = [];
  infoTab: 'plan' | 'seguimiento' = 'plan';
  workshopEnrollments: any[] = [];

  // Propiedades del formulario de inscripción/edición
  enrollment = {
    name: '',
    first_lastname: '',
    second_lastname: '',
    ci: '',
    email: '',
    cellphone: 0,
    parallel_id: 0,
    career_id: null as number | null,
    gestion: new Date().getFullYear().toString(),
    birth_certificate: false,
    school_diploma: false,
    carnet: false,
    matricula: '',
  };

  // Indica si la matrícula fue editada manualmente por el usuario.
  // Si es false, el backend calcula el siguiente correlativo de la carrera.
  matriculaManual = false;
  private matriculaTimeout: any;

  // Convalidación
  ingresoType: 'nuevo' | 'convalidacion' = 'nuevo';
  convalidation_type: 'BTH' | 'Tecnico_Medio' | '' = '';

  // Propiedades para adición de carrera
  newCareer = {
    career_id: null as number | null,
    parallel_id: null as number | null,
  };
  newCareerParallels: any[] = [];
  newCareerIngresoType: 'nuevo' | 'convalidacion' = 'nuevo';
  newCareerConvalidationType: 'BTH' | 'Tecnico_Medio' | '' = '';

  // Propiedades para el modal de opciones (4 tabs)
  optionTab: string = 'add-career'; // 'add-career' | 'change-parallel' | 'assign-parallel' | 'withdraw'
  // Para cambio de paralelo
  changeParallelCareerId: number | null = null;
  changeParallels: any[] = [];
  changeParallelId: number | null = null;
  changeParallelCurrent: any = null;
  studentCareers: any[] = [];
  optionSubjectHistory: any[] = [];

  // Para asignar paralelo (cuando no tiene paralelo y faltan materias)
  assignParallelCareerId: number | null = null;
  assignParallels: any[] = [];
  assignParallelId: number | null = null;
  assignParallelLevel: number | null = null;

  // Conceptos de pago cargados desde el backend (solo informativo)
  conceptosCarrera: any[] = [];

  constructor(
    private careerService: CareerService,
    private conceptService: ConceptService,
    private studentService: StudentService,
    private parallelService: ParallelService,
    private toast: ToastService,
    private auth: AuthService,
  ) {}
  get isSecretaria(): boolean {
    return this.auth.user?.currentRole?.id === Roles.SECRETARIA.id;
  }
  ngOnInit() {
    this.loadCareersForSelect();
    this.loadStudents();
  }
  loadCareersForSelect() {
    this.careerService.getCareersForSelect().subscribe({
      next: (response) => {
        this.careersForSelect = response.careers;
      },
      error: (err) => {
        this.toast.error('Error al cargar carreras');
      },
    });
  }
  loadStudents() {
    this.loading = true;
    this.studentService
      .getStudents(this.currentPage, this.perPage, this.search)
      .subscribe({
        next: (response) => {
          this.loading = false;
          this.totalStudents = response.total;
          this.dataCards.total = response.total;
          this.dataCards.actives = response.actives;
          this.dataCards.inactives = response.inactive;

          this.currentPage = response.students.current_page;
          this.lastPage = response.students.last_page;
          this.students = response.students.data;
        },
        error: (err) => {
          this.loading = false;
          this.toast.error('Error al cargar estudiantes');
        },
      });
  }

  nextPage() {
    if (this.currentPage < this.lastPage) {
      this.currentPage++;
      this.loadStudents();
    }
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.loadStudents();
    }
  }

  goToPage(page: number) {
    this.currentPage = page;
    this.loadStudents();
  }

  get from() {
    return (this.currentPage - 1) * this.perPage + 1;
  }

  get to() {
    return Math.min(this.currentPage * this.perPage, this.totalStudents);
  }

  onSearchChange() {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.currentPage = 1;
      this.loadStudents();
    }, 400);
  }

  // ============ Manejo del formulario de inscripción ============

  openModalStudent() {
    this.resetEnrollmentForm();
    this.registerModalStudent = true;
  }

  resetEnrollmentForm() {
    this.enrollment = {
      name: '',
      first_lastname: '',
      second_lastname: '',
      ci: '',
      email: '',
      cellphone: 0,
      career_id: null,
      parallel_id : 0,
      gestion: new Date().getFullYear().toString(),
      birth_certificate: false,
      school_diploma: false,
      carnet: false,
      matricula: '',
    };
    this.parallels = [];
    this.saving = false;
    this.ingresoType = 'nuevo';
    this.convalidation_type = '';
    this.matriculaManual = false;
    clearTimeout(this.matriculaTimeout);
  }

  getConvalidationStartLevel(): number {
    if (this.ingresoType !== 'convalidacion' || !this.convalidation_type || !this.enrollment.career_id) {
      return 1;
    }
    const career = this.careersForSelect.find(c => c.id === this.enrollment.career_id);
    if (!career) return 1;
    const isSemestral = career.type == 2;
    if (this.convalidation_type === 'BTH') {
      return isSemestral ? 3 : 2;
    }
    // Tecnico_Medio
    return isSemestral ? 5 : 3;
  }

  onCareerChange() {
    if (!this.enrollment.career_id) {
      this.parallels = [];
      this.enrollment.matricula = '';
      this.matriculaManual = false;
      return;
    }
    // Consulta al backend el siguiente correlativo de la carrera
    if (!this.matriculaManual) {
      this.refreshMatriculaPreview();
    }
    
    const startLevel = this.getConvalidationStartLevel();
    this.parallelService.getParallelsForCareerAtLevel(this.enrollment.career_id, startLevel).subscribe({
        next: (response) =>{
          this.parallels = response.parallels;
        },
        error: (err) =>{
          this.parallels = [];
        }
    });
  }

  onStudentNameChange() {
    if (!this.matriculaManual) {
      this.refreshMatriculaPreview();
    }
  }

  onMatriculaInput() {
    // Si el usuario modifica la matrícula, se respeta su valor manual.
    this.matriculaManual = true;
  }

  refreshMatriculaPreview() {
    if (!this.enrollment.career_id || this.matriculaManual) {
      return;
    }
    if (!this.enrollment.first_lastname || !this.enrollment.name) {
      return;
    }

    clearTimeout(this.matriculaTimeout);
    this.matriculaTimeout = setTimeout(() => {
      if (
        this.matriculaManual ||
        !this.enrollment.career_id ||
        !this.enrollment.first_lastname ||
        !this.enrollment.name
      ) {
        return;
      }

      this.studentService
        .getNextMatricula(this.enrollment.career_id as number, {
          name: this.enrollment.name,
          first_lastname: this.enrollment.first_lastname,
          second_lastname: this.enrollment.second_lastname,
        })
        .subscribe({
          next: (response) => {
            if (!this.matriculaManual) {
              this.enrollment.matricula = response.matricula || '';
            }
          },
          error: () => {
            // El backend generará la matrícula final al guardar.
          },
        });
    }, 250);
  }

  onIngresoTypeChange() {
    this.convalidation_type = '';
    this.onCareerChange();
  }

  onConvalidationTypeChange() {
    this.onCareerChange();
  }

  validarFormulario(): boolean {
    if (!this.enrollment.name) { this.toast.error('El nombre es requerido'); return false; }
    if (!this.enrollment.first_lastname) { this.toast.error('El apellido paterno es requerido'); return false; }
    if (!this.enrollment.ci) { this.toast.error('El C.I. es requerido'); return false; }
    if (!this.enrollment.email) { this.toast.error('El correo electrónico es requerido'); return false; }
    if (!this.enrollment.career_id) { this.toast.error('Seleccione una carrera'); return false; }
    if (this.ingresoType === 'convalidacion') {
      if (!this.convalidation_type) { this.toast.error('Seleccione el tipo de convalidación'); return false; }
    }
    return true;
  }
  saveStudent() {
    if (!this.validarFormulario()) return;
    this.saving = true;

    const data: any = {
      name: this.enrollment.name,
      first_lastname: this.enrollment.first_lastname,
      second_lastname: this.enrollment.second_lastname,
      ci: this.enrollment.ci,
      email: this.enrollment.email,
      cellphone: this.enrollment.cellphone,
      career_id: this.enrollment.career_id,
      parallel_id : this.enrollment.parallel_id,
      birth_certificate: this.enrollment.birth_certificate,
      school_diploma: this.enrollment.school_diploma,
      carnet: this.enrollment.carnet,
      matricula: this.enrollment.matricula,
    };

    // Agregar datos de convalidación si aplica
    if (this.ingresoType === 'convalidacion' && this.convalidation_type) {
      data.convalidation_type = this.convalidation_type;
    }


    if (this.editModalStudent && this.selectedStudent) {
      delete data.ci;
      this.studentService.updateStudent(this.selectedStudent.id, data).subscribe({
        next: (response) => {
          this.saving = false;
          this.toast.success('Estudiante actualizado exitosamente');
          this.editModalStudent = false;
          this.loadStudents();
        },
        error: (err) => {
          this.saving = false;
          this.showValidationError(err, 'Error al actualizar estudiante');
        }
      });
    } else {
      // Si la matrícula no fue editada manualmente, no se envía: el backend
      // calcula el siguiente correlativo real de la carrera al guardar.
      if (!this.matriculaManual) {
        delete data.matricula;
      }
      this.studentService.createStudent(data).subscribe({
        next: (response) => {
          this.saving = false;
          this.toast.success('Estudiante inscrito exitosamente');
          this.registerModalStudent = false;
          this.loadStudents();
        },
        error: (err) => {
          this.saving = false;
          this.showValidationError(err, 'Error al inscribir estudiante');
        },
      });
    }
  }

  private showValidationError(err: any, fallback: string): void {
    const errors = err?.error?.errors;
    if (errors) {
      const messages: string[] = [];
      if (errors.ci) messages.push(errors.ci[0] || 'El C.I. ya está registrado');
      if (errors.email) messages.push(errors.email[0] || 'El correo electrónico ya está registrado');
      if (messages.length) {
        this.toast.error(messages.join('. '));
        return;
      }
      const first = Object.values(errors)[0] as string[];
      if (first?.[0]) {
        this.toast.error(first[0]);
        return;
      }
    }
    this.toast.error(fallback);
  }

  openModalView(student: Student) {
    this.selectedStudent = student;
    this.parallelHistory = [];
    this.subjectHistory = [];
    this.planByCareer = [];
    this.trackingByCareer = [];
    this.infoTab = 'plan';
    this.workshopEnrollments = [];
    this.viewModalStudent = true;
    this.studentService.getStudent(student.id).subscribe({
      next: (res) => {
        this.selectedStudent = res.student || student;
        this.parallelHistory = (res.parallel_history || []).map((group: any) => ({
          career_id: group.career_id,
          career_name: group.career_name,
          courses: (group.courses || []).map((c: any) => ({
            id: c.id,
            name: c.name,
            level: c.level,
            changes: (group.changes || []).filter((ch: any) => Number(ch.level) === Number(c.level)),
          })),
        }));
        this.subjectHistory = res.subject_history || [];
        this.planByCareer = res.plan_by_career || [];
        this.trackingByCareer = res.tracking_by_career || [];

        const careers = res.student?.student_careers || [];
        this.subjectHistoryGroups = careers.map((sc: any) => {
          const careerId = sc.career_id ?? sc.career?.id;
          const subjects = (this.subjectHistory || []).filter((s: any) => s.career_id === careerId);
          return {
            career_id: careerId,
            career_name: sc.career?.name || '',
            subjects,
            registered: subjects.filter((s: any) => s.status === 'Registrado').length,
            approved: subjects.filter((s: any) => s.status === 'Aprobado').length,
            missing: subjects.filter((s: any) => s.status === 'Falta').length,
          };
        });
      },
      error: () => {
        this.toast.error('Error al cargar el detalle del estudiante');
      }
    });

    this.studentService.getWorkshopEnrollments(student.id).subscribe({
      next: (res) => {
        this.workshopEnrollments = res.enrollments || [];
      },
      error: () => {
        this.workshopEnrollments = [];
      }
    });
  }

  get totalParallelChanges(): number {
    return this.parallelHistory.reduce(
      (acc: number, g: any) => acc + g.courses.reduce((a: number, c: any) => a + c.changes.length, 0),
      0
    );
  }

  get registeredSubjects(): number {
    return this.subjectHistoryGroups.reduce((acc: number, g: any) => acc + g.registered, 0);
  }

  get approvedSubjects(): number {
    return this.subjectHistoryGroups.reduce((acc: number, g: any) => acc + g.approved, 0);
  }

  get missingSubjects(): number {
    return this.subjectHistoryGroups.reduce((acc: number, g: any) => acc + g.missing, 0);
  }

  downloadingStudentId: number | null = null;

  exportAcademicHistory(careerId?: number) {
    if (!this.selectedStudent) return;

    this.downloadingStudentId = this.selectedStudent.id;
    this.studentService.exportAcademicHistory(this.selectedStudent.id, careerId).subscribe({
      next: (blob) => {
        this.downloadingStudentId = null;
        const a = window.document.createElement('a');
        a.href = window.URL.createObjectURL(blob);
        const nombre = this.selectedStudent.user.first_lastname + '_' +
                       (this.selectedStudent.user.second_lastname || '') + '_' +
                       this.selectedStudent.user.name;
        a.download = `Historial_Academico_${nombre.toUpperCase()}.xlsx`;
        a.click();
        window.URL.revokeObjectURL(a.href);
        this.toast.success('Historial académico descargado correctamente');
      },
      error: () => {
        this.downloadingStudentId = null;
        this.toast.error('Error al descargar el historial académico');
      }
    });
  }

  openModalEdit(student: any) {
    this.selectedStudent = student;
    // Get matricula from first student career if available
    const firstCareer = student.student_careers?.[0];
    const matricula = firstCareer?.matricula || '';
    
    this.enrollment = {
      name: student.user.name,
      first_lastname: student.user.first_lastname,
      second_lastname: student.user.second_lastname,
      ci: student.user.ci.toString(),
      email: student.user.email,
      cellphone: this.selectedStudent.user.cellphone,
      career_id: null,
      parallel_id: 0,
      gestion: new Date().getFullYear().toString(),
      birth_certificate: student.birth_certificate,
      school_diploma: student.school_diploma,
      carnet: student.carnet,
      matricula: matricula,
    };

    this.matriculaManual = true;
    this.editModalStudent = true;
  }

  openModalOption(student: Student) {
    this.selectedStudent = student;
    this.optionModalStudent = true;
    this.optionTab = 'add-career';
    this.newCareer = {
      career_id: null,
      parallel_id: null
    };
    this.changeParallelCareerId = null;
    this.changeParallels = [];
    this.changeParallelId = null;
    this.changeParallelCurrent = null;
    this.assignParallelCareerId = null;
    this.assignParallels = [];
    this.assignParallelId = null;
    this.assignParallelLevel = null;
    this.optionSubjectHistory = [];

    // Cargar las carreras del estudiante para el modal
    this.studentService.getStudent(student.id).subscribe(res => {
      this.studentCareers = res.student.student_careers || [];
      this.optionSubjectHistory = res.subject_history || [];
    });
  }

  // ============ Paralelos de Adicionar Carrera ============
  onNewCareerCareerChange() {
    if (!this.newCareer.career_id) {
      this.newCareerParallels = [];
      this.newCareer.parallel_id = null;
      return;
    }
    const startLevel = this.getNewCareerConvalidationStartLevel();
    this.parallelService.getParallelsForCareerAtLevel(this.newCareer.career_id, startLevel).subscribe({
      next: (response) => {
        this.newCareerParallels = response.parallels;
        this.newCareer.parallel_id = null;
      },
      error: (err) => {
        this.toast.error('Error al cargar paralelos');
      }
    });
  }

  getNewCareerConvalidationStartLevel(): number {
    if (this.newCareerIngresoType !== 'convalidacion' || !this.newCareerConvalidationType || !this.newCareer.career_id) {
      return 1;
    }
    const career = this.careersForSelect.find(c => c.id === this.newCareer.career_id);
    if (!career) return 1;
    const isSemestral = career.type === 2;
    if (this.newCareerConvalidationType === 'BTH') {
      return isSemestral ? 3 : 2;
    }
    return isSemestral ? 5 : 3;
  }

  onNewCareerIngresoTypeChange() {
    this.newCareerConvalidationType = '';
    this.onNewCareerCareerChange();
  }

  onNewCareerConvalidationTypeChange() {
    this.onNewCareerCareerChange();
  }

  isStudentInCareer(careerId: number): boolean {
    if (!this.selectedStudent?.student_careers) return false;
    return this.selectedStudent.student_careers.some(
      (sc: any) => sc.career_id === careerId || sc.career?.id === careerId
    );
  }

  addCareer() {
    if (this.saving) {
      return;
    }
    if (!this.newCareer.career_id ) {
      this.toast.error('Seleccione una carrera');
      return;
    }
    // Validar que no esté ya inscrito
    if (this.isStudentInCareer(this.newCareer.career_id)) {
      this.toast.error('El estudiante ya está inscrito en esta carrera');
      return;
    }
    if (this.newCareerIngresoType === 'convalidacion') {
      if (!this.newCareerConvalidationType) {
        this.toast.error('Seleccione el tipo de convalidación');
        return;
      }
    }
    this.saving = true;
    const data: any = {
      student_id: this.selectedStudent?.id,
      career_id: this.newCareer.career_id,
      parallel_id: this.newCareer.parallel_id
    };

    if (this.newCareerIngresoType === 'convalidacion' && this.newCareerConvalidationType) {
      data.convalidation_type = this.newCareerConvalidationType;
    }

    this.studentService.addCareer(data).subscribe({
      next: (resp) => {
        this.saving = false;
        this.toast.success('Carrera adicionada correctamente');
        this.loadStudents();

        // Recargar carreras del estudiante
        this.studentService.getStudent(this.selectedStudent!.id).subscribe( {
          next: (res) =>{
            this.studentCareers = res.student.student_careers || [];
          },error: (err) =>{
            this.studentCareers = []
          }
        });
      },
      error: (err) => {
        this.saving = false;
        if(err.status === 409){
          this.toast.info('El estudiante ya se encuentra inscrito en esa carrera')
          return
        }
        this.toast.error('Error al adicionar carrera');
      }
    });
  }

  // ============ Pestaña 2: Cambiar de Paralelo ============

  onCareerForParallelChange() {
    if (!this.changeParallelCareerId) {
      this.changeParallels = [];
      this.changeParallelCurrent = null;
      return;
    }
    const careerEntry = this.studentCareers.find(
      (sc: any) => (sc.career?.id || sc.career_id) === this.changeParallelCareerId
    );
    this.changeParallelCurrent = careerEntry?.current_parallel || null;
    const level = this.changeParallelCurrent?.level || 1;
    this.parallelService.getParallelsForCareerAtLevel(this.changeParallelCareerId, level).subscribe({
      next: (response) => {
        this.changeParallels = response.parallels;
        this.changeParallelId = null;
      },
      error: () => {
        this.toast.error('Error al cargar paralelos');
      }
    });
  }

  saveChangeParallel() {
    if (!this.changeParallelCareerId) {
      this.toast.error('Seleccione una carrera');
      return;
    }
    if (!this.changeParallelId) {
      this.toast.error('Seleccione un paralelo');
      return;
    }
    this.saving = true;

    this.studentService.updateStudentParallel(this.selectedStudent!.id, {
      career_id: this.changeParallelCareerId,
      parallel_id: this.changeParallelId
    }).subscribe({
      next: () => {
        this.saving = false;
        this.toast.success('Paralelo cambiado correctamente');
        this.loadStudents();
      },
      error: (err: any) => {
        this.saving = false;
        if(err.status == 409){
          this.toast.info('Ya se encuentra en el paralelo');
          return
        }
        this.toast.error('Error al cambiar paralelo');
      }
    });
  }

  // ============ Pestaña: Asignar Paralelo (sin paralelo activo, con materias pendientes) ============
  get careersNeedingParallel(): any[] {
    return (this.studentCareers || []).filter((sc: any) => {
      const careerId = sc.career?.id || sc.career_id;
      if (sc.current_parallel) return false;
      return (this.optionSubjectHistory || []).some(
        (s: any) => s.career_id === careerId && s.status === 'Registrado'
      );
    });
  }

  get canAssignParallel(): boolean {
    return this.careersNeedingParallel.length > 0;
  }

  getRegisteredSubjectsForCareer(careerId: number): any[] {
    return (this.optionSubjectHistory || []).filter(
      (s: any) => s.career_id === careerId && s.status === 'Registrado'
    );
  }

  onAssignParallelCareerChange() {
    this.assignParallels = [];
    this.assignParallelId = null;
    this.assignParallelLevel = null;
    if (!this.assignParallelCareerId) return;

    const registered = this.getRegisteredSubjectsForCareer(this.assignParallelCareerId);
    const levels = registered.map((s: any) => Number(s.level)).filter((n: number) => !isNaN(n) && n > 0);
    // Nivel objetivo: el nivel más frecuente entre materias registradas (fallback: mínimo)
    let level = 1;
    if (levels.length > 0) {
      const freq: Record<number, number> = {};
      levels.forEach((l: number) => { freq[l] = (freq[l] || 0) + 1; });
      level = Number(Object.keys(freq).sort((a, b) => freq[Number(b)] - freq[Number(a)] || Number(a) - Number(b))[0]);
    }
    this.assignParallelLevel = level;

    this.parallelService.getParallelsForCareerAtLevel(this.assignParallelCareerId, level).subscribe({
      next: (response) => {
        this.assignParallels = response.parallels || [];
      },
      error: () => {
        this.toast.error('Error al cargar paralelos');
      }
    });
  }

  saveAssignParallel() {
    if (!this.assignParallelCareerId) {
      this.toast.error('Seleccione una carrera');
      return;
    }
    if (!this.assignParallelId) {
      this.toast.error('Seleccione un paralelo');
      return;
    }
    if (this.saving) return;
    this.saving = true;

    this.studentService.updateStudentParallel(this.selectedStudent!.id, {
      career_id: this.assignParallelCareerId,
      parallel_id: this.assignParallelId
    }).subscribe({
      next: () => {
        this.saving = false;
        this.toast.success('Paralelo asignado correctamente');
        this.loadStudents();
        // refrescar estado del modal
        if (this.selectedStudent) {
          this.studentService.getStudent(this.selectedStudent.id).subscribe(res => {
            this.studentCareers = res.student.student_careers || [];
            this.optionSubjectHistory = res.subject_history || [];
            this.assignParallelCareerId = null;
            this.assignParallels = [];
            this.assignParallelId = null;
            this.assignParallelLevel = null;
          });
        }
      },
      error: (err: any) => {
        this.saving = false;
        if (err.status == 409) {
          this.toast.info('Ya se encuentra en el paralelo');
          return;
        }
        this.toast.error(err?.error?.error || err?.error?.message || 'Error al asignar paralelo');
      }
    });
  }

  // ============ Gestión de materias (repetir/reinscribir) ============
  openManageSubjects(sc: any) {
    if (!this.selectedStudent) return;
    this.manageSubjectsCareerId = sc.career?.id || sc.career_id;
    this.manageSubjectsCareerName = sc.career?.name || ('Carrera #' + this.manageSubjectsCareerId);
    this.manageSubjectsList = [];
    this.modalManageSubjects = true;
    this.loadManageSubjects();
  }

  closeManageSubjects() {
    this.modalManageSubjects = false;
    this.manageSubjectsCareerId = null;
    this.manageSubjectsCareerName = '';
    this.manageSubjectsList = [];
  }

  loadManageSubjects() {
    if (!this.selectedStudent || !this.manageSubjectsCareerId) return;
    this.manageSubjectsLoading = true;
    this.studentService.getCareerSubjects(this.selectedStudent.id, this.manageSubjectsCareerId).subscribe({
      next: (res: any) => {
        this.manageSubjectsList = (res.subjects || []).map((s: any) => ({
          ...s,
          enrolled: !!s.enrolled,
          status: s.status || 'No inscrito',
        }));
        this.manageSubjectsLoading = false;
      },
      error: () => {
        this.manageSubjectsLoading = false;
        this.toast.error('Error al cargar materias del estudiante');
      }
    });
  }

  getManageSubjectsByLevel(): { level: number; subjects: any[] }[] {
    const groups: { level: number; subjects: any[] }[] = [];
    const sorted = [...this.manageSubjectsList].sort((a, b) => (a.level - b.level) || String(a.name).localeCompare(String(b.name)));
    for (const s of sorted) {
      let g = groups.find(x => x.level === s.level);
      if (!g) { g = { level: s.level, subjects: [] }; groups.push(g); }
      g.subjects.push(s);
    }
    return groups;
  }

  isManageSubjectReadonly(s: any): boolean {
    return s.observation === 'Aprobado' || s.observation === 'Aprobado con recuperación';
  }

  markManageFailedAsRegistered() {
    let changed = 0;
    for (const s of this.manageSubjectsList) {
      if (this.isManageSubjectReadonly(s)) continue;
      if (s.status !== 'Registrado' || !s.enrolled) { s.status = 'Registrado'; s.enrolled = true; changed++; }
    }
    if (changed === 0) this.toast.info('No hay materias reprobadas/faltantes para reinscribir');
    else this.toast.success(`${changed} materia(s) marcadas como Registrado. Guarde cambios para confirmar.`);
  }

  setManageSubjectStatus(s: any, status: string) {
    if (this.isManageSubjectReadonly(s)) return;
    s.status = status;
    s.enrolled = status === 'Registrado' || status === 'Falta';
  }

  saveManageSubjects() {
    if (!this.selectedStudent || !this.manageSubjectsCareerId) return;
    this.manageSubjectsSaving = true;
    const subjects = this.manageSubjectsList
      .filter(s => !this.isManageSubjectReadonly(s))
      .filter(s => s.enrolled || s.status === 'Registrado')
      .map(s => ({ subject_id: s.id, status: s.status }));
    this.studentService.assignSubjects(this.selectedStudent.id, this.manageSubjectsCareerId, subjects).subscribe({
      next: () => {
        this.manageSubjectsSaving = false;
        this.toast.success('Materias actualizadas correctamente');
        this.closeManageSubjects();
        this.loadStudents();
      },
      error: () => {
        this.manageSubjectsSaving = false;
        this.toast.error('Error al guardar materias');
      }
    });
  }

  // ============ Pestaña 3: Dar de Baja / Readmisión ============
  modalConfirmBajaReadmision : boolean = false
  careerSelectId: number = 0;
  modalConfirmReinstate = false;
  careerToReinstate: number | null = null;

  // Readmisión: límite y selección por materia
  reinstateSubjectLimit: number = 6;
  reinstatePreview: any = null;
  reinstateLoading = false;
  reinstateSubjectSelection: Record<number, string> = {};
  reinstateSelectedParallelId: number | null = null;

  // Gestionar/Reinscribir materias (repetición)
  modalManageSubjects = false;
  manageSubjectsCareerId: number | null = null;
  manageSubjectsCareerName = '';
  manageSubjectsList: any[] = [];
  manageSubjectsLoading = false;
  manageSubjectsSaving = false;
  reinstateTargetLevel: number = 0;

  confirmWithdraw(careerId:number){
    this.careerSelectId = careerId;
    this.modalConfirmBajaReadmision = true
  }

  withdraw() {
    this.saving = true
    this.studentService.withdrawCareer(this.selectedStudent!.id, this.careerSelectId).subscribe({
      next: () => {
        this.toast.success('Baja procesada');
        this.loadStudents();
        // Recargar carreras del estudiante
        this.studentService.getStudent(this.selectedStudent!.id).subscribe(res => {
          this.studentCareers = res.student.student_careers || [];
        });
      this.saving = false
      this.modalConfirmBajaReadmision = false

      },
      error: (err) => {
      this.saving = false
        this.toast.error('Error al procesar baja')
      }
    });
  }

  confirmReinstate(careerId: number): void {
    if (!this.selectedStudent) return;
    this.careerToReinstate = careerId;
    this.reinstatePreview = null;
    this.reinstateSubjectLimit = 6;
    this.reinstateSubjectSelection = {};
    this.modalConfirmReinstate = true;
    this.reinstateLoading = true;

    // Pedir preview con límite amplio; el límite real se ajusta al nivel correspondiente al cargar.
    this.studentService.previewReinstateCareer(this.selectedStudent.id, careerId, 99).subscribe({
      next: (res) => {
        this.reinstatePreview = res;
        this.reinstateSubjectSelection = {};
        const items = (res?.assignments?.items || []);

        // Nivel correspondiente al reingreso (nivel del paralelo previo)
        const targetLevel = Number(res?.target_level || res?.previous_parallel?.course?.level || 0);
        this.reinstateTargetLevel = targetLevel;
        const levelItems = targetLevel > 0
          ? items.filter((it: any) => Number(it.level) === targetLevel)
          : items;

        // Por defecto: no asignar todo
        for (const it of items) {
          this.reinstateSubjectSelection[it.subject_id] = 'no-asignar';
        }

        // Auto-asignar TODAS las materias del nivel correspondiente que se puedan (cumplen prerrequisito)
        let assigned = 0;
        for (const it of levelItems) {
          const shouldAuto = it?.default_action
            ? it.default_action === 'assign'
            : (it?.prerequisite_met && it?.resulting_status !== 'Reprobado' && it?.action !== 'kept');
          if (shouldAuto) {
            this.reinstateSubjectSelection[it.subject_id] = 'assign';
            assigned++;
          }
        }

        // Límite por defecto = cantidad de materias del nivel correspondiente (o al menos las asignadas)
        const targetLevelCount = Number(res?.target_level_subject_count || 0);
        const fallbackCount = levelItems.length > 0 ? levelItems.length : (items.length || 6);
        this.reinstateSubjectLimit = Math.max(targetLevelCount || fallbackCount, assigned, 0);

        this.reinstateSelectedParallelId = res?.default_parallel_id ?? null;
        this.reinstateLoading = false;
      },
      error: (err) => {
        this.reinstateLoading = false;
        this.toast.error(err?.error?.error || 'Error al preparar readmisión');
        this.closeReinstateModal();
      }
    });
  }

  get reinstateAssignedCount(): number {
    const items = this.reinstatePreview?.assignments?.items || [];
    return items.filter((it: any) => this.reinstateSubjectSelection[it.subject_id] === 'assign').length;
  }

  onReinstateLimitChange(): void {
    const n = Number(this.reinstateSubjectLimit);
    if (!Number.isFinite(n) || n < 0) {
      this.reinstateSubjectLimit = 0;
    } else {
      this.reinstateSubjectLimit = Math.floor(n);
    }
    // Si el nuevo límite es menor, desasignar excedentes respetando prioridad (nivel inferior primero).
    this.enforceReinstateLimit();
  }

  /** Mantiene solo hasta el límite las materias asignadas, priorizando nivel correspondiente y luego nivel inferior. */
  enforceReinstateLimit(): void {
    const target = Number(this.reinstateTargetLevel || 0);
    const items = [...(this.reinstatePreview?.assignments?.items || [])]
      .sort((a: any, b: any) => {
        const aTarget = target > 0 && Number(a.level) === target ? 0 : 1;
        const bTarget = target > 0 && Number(b.level) === target ? 0 : 1;
        return (aTarget - bTarget) || (a.level - b.level) || String(a.name).localeCompare(String(b.name));
      });
    const limit = Number(this.reinstateSubjectLimit) || 0;
    let assigned = 0;
    for (const it of items) {
      if (this.reinstateSubjectSelection[it.subject_id] === 'assign') {
        if (assigned < limit && it.prerequisite_met) {
          assigned++;
        } else {
          this.reinstateSubjectSelection[it.subject_id] = 'no-asignar';
        }
      }
    }
  }

  canAssignReinstateSubject(item: any): boolean {
    if (!item?.prerequisite_met) return false;
    if (this.reinstateSubjectSelection[item.subject_id] === 'assign') return true;
    const limit = Number(this.reinstateSubjectLimit) || 0;
    return this.reinstateAssignedCount < limit;
  }

  reinstateAssignDisabledReason(item: any): string {
    if (!item?.prerequisite_met) return ' (sin prerrequisito)';
    const limit = Number(this.reinstateSubjectLimit) || 0;
    if (this.reinstateSubjectSelection[item.subject_id] !== 'assign' && this.reinstateAssignedCount >= limit) {
      return ' (límite alcanzado)';
    }
    return '';
  }


  onReinstateSelectionChange(item: any, value: string): void {
    if (value === 'assign') {
      if (!item.prerequisite_met) {
        this.toast.error(`No cumple prerrequisito: ${item.prerequisite_sigla || 'N/A'}`);
        this.reinstateSubjectSelection[item.subject_id] = 'no-asignar';
        return;
      }
      const limit = Number(this.reinstateSubjectLimit) || 0;
      const currentAssigned = this.reinstateAssignedCount;
      // currentAssigned ya incluye el valor recién seteado por ngModel? depende; aseguramos contando sin este
      const assignedWithoutThis = (this.reinstatePreview?.assignments?.items || [])
        .filter((it: any) => it.subject_id !== item.subject_id && this.reinstateSubjectSelection[it.subject_id] === 'assign').length;
      if (assignedWithoutThis >= limit) {
        this.toast.error(`Límite de ${limit} materia(s) alcanzado. Aumente el límite o quite otra materia.`);
        this.reinstateSubjectSelection[item.subject_id] = 'no-asignar';
        return;
      }
      this.reinstateSubjectSelection[item.subject_id] = 'assign';
    } else {
      this.reinstateSubjectSelection[item.subject_id] = 'no-asignar';
    }
  }

  closeReinstateModal(): void {
    this.modalConfirmReinstate = false;
    this.careerToReinstate = null;
    this.reinstatePreview = null;
    this.reinstateLoading = false;
    this.reinstateSubjectSelection = {};
    this.reinstateSubjectLimit = 6;
    this.reinstateSelectedParallelId = null;
    this.reinstateTargetLevel = 0;
  }

  reinstate() {
    if (this.careerToReinstate === null || !this.selectedStudent) return;
    if (!this.reinstateSelectedParallelId) {
      this.toast.error('Seleccione un paralelo para la readmisión');
      return;
    }
    if (this.reinstateAssignedCount < 1) {
      this.toast.error('Debe asignar al menos 1 materia para la readmisión');
      return;
    }

    this.saving = true;
    const payload: any = {
      max_subjects: Number(this.reinstateSubjectLimit) || 0,
      selections: this.reinstateSubjectSelection,
      parallel_id: this.reinstateSelectedParallelId,
    };
    this.studentService.reinstateCareer(this.selectedStudent.id, this.careerToReinstate, payload).subscribe({
      next: () => {
        this.toast.success('Readmisión procesada');
        this.loadStudents();
        // Recargar carreras del estudiante
        this.studentService.getStudent(this.selectedStudent!.id).subscribe(res => {
          this.studentCareers = res.student.student_careers || [];
        });
        this.saving = false;
        this.closeReinstateModal();
      },
      error: (err) => {
        this.toast.error(err.error?.error || 'Error al procesar readmisión');
        this.saving = false;
      }
    });
  }

  // ── Toggle status (bloquear/activar acceso al sistema) ───────────────────
  modalConfirmToggleStatus = false;
  studentToToggleStatus: any | null = null;

  get toggleStatusMessage(): string {
    return this.studentToToggleStatus?.user?.status
      ? '¿Bloquear acceso a este estudiante?'
      : '¿Activar acceso a este estudiante?';
  }

  confirmToggleStatus(student: any): void {
    this.studentToToggleStatus = student;
    this.modalConfirmToggleStatus = true;
  }

  toggleStatus(): void {
    const student = this.studentToToggleStatus;
    if (!student) return;

    this.saving = true;
    this.studentService.toggleStatus(student.id).subscribe({
      next: (res) => {
        student.user.status = res.status;
        this.toast.success(res.message);
        this.loadStudents();
        this.saving = false;
        this.modalConfirmToggleStatus = false;
        this.studentToToggleStatus = null;
      },
      error: (e) => {
        this.toast.error(e.error?.message || 'Error al cambiar el estado del estudiante');
        this.saving = false;
        this.modalConfirmToggleStatus = false;
      },
    });
  }
}
