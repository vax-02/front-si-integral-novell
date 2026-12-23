import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { DocenteService } from '../service/docente.service';

@Component({
  selector: 'app-docente-subjects',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './docente-subjects.component.html',
  styleUrl: './docente-subjects.component.css',
})
export class DocenteSubjectsComponent implements OnInit {
  subjects: any[] = [];
  loading = false;
  error = '';
  selectedLevel: number | null = null;
  levels: number[] = [];

  constructor(
    private docenteService: DocenteService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.loadMySubjects();
  }

  loadMySubjects() {
    this.loading = true;
    this.error = '';
    this.docenteService.getMySubjects().subscribe({
      next: (resp) => {
        this.loading = false;
        this.subjects = resp.subjects || [];
        this.levels = Array.from(
          new Set(
            this.subjects
              .map((s: any) => Number(s.level ?? s.course_level))
              .filter((n: number) => Number.isFinite(n) && n > 0),
          ),
        ).sort((a, b) => a - b) as number[];
        if (this.selectedLevel !== null && !this.levels.includes(this.selectedLevel)) {
          this.selectedLevel = null;
        }
      },
      error: () => {
        this.loading = false;
        this.error = 'Error al cargar las materias asignadas.';
        this.subjects = [];
        this.levels = [];
      },
    });
  }

  get filteredSubjects(): any[] {
    if (this.selectedLevel === null) return this.subjects;
    return this.subjects.filter((s) => Number(s.level ?? s.course_level) === this.selectedLevel);
  }

  get filterLevelTerm(): string {
    const types = Array.from(new Set(this.subjects.map((s) => Number(s.career_type)).filter((t) => t === 1 || t === 2)));
    if (types.length === 1) return types[0] === 2 ? 'Semestre' : 'Año';
    return 'Nivel';
  }

  levelTerm(subject: any): string {
    return Number(subject?.career_type) === 2 ? 'Semestre' : 'Año';
  }

  levelLabel(subject: any): string {
    const n = subject?.level ?? subject?.course_level;
    if (n === null || n === undefined || n === '') return '—';
    return `${this.levelTerm(subject)} ${n}`;
  }

  publicationLabel(subject: any): string {
    if (!subject?.grades_count || subject.grades_count === 0) return 'Sin notas registradas';
    return subject.grades_published ? 'Notas publicadas' : 'Notas no publicadas';
  }

  publicationClass(subject: any): string {
    if (!subject?.grades_count || subject.grades_count === 0) return 'bg-slate-100 text-slate-600';
    return subject.grades_published ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700';
  }

  /** Navegar a calificaciones de la materia */
  goToCalifications(subject: any) {
    this.router.navigate(['/home/professor/grades'], {
      queryParams: {
        subject_id: subject.id,
        parallel_id: subject.parallel_id,
      },
    });
  }

  /** Navegar al informe de parciales de la materia */
  goToParcialReport(subject: any) {
    this.router.navigate(['/home/professor/parcial-report'], {
      queryParams: {
        subject_id: subject.id,
        parallel_id: subject.parallel_id,
      },
    });
  }

  /** Navegar al repositorio con la materia preseleccionada */
  goToRepository(subject: any) {
    this.router.navigate(['/home/professor/repository'], {
      queryParams: { subject_id: subject.id },
    });
  }
}
