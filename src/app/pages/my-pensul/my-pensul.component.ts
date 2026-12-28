import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {ButtonComponent} from '../../shared/button/button.component';
import { CareerService } from '../../service/career.service';

interface MateriaPensum {
  sigla: string;
  nombre: string;
  prerequisito?: string;
  status?: string;
  calificacion?: number | null;
}

interface LevelPensum {
  level: number;
  label: string;
  subjects: MateriaPensum[];
}

interface TrackingSubject {
  sigla: string;
  name: string;
  level: number;
  gestion: number;
  final_grade: number | null;
  recovery_grade: number | null;
  effective_grade: number | null;
  observation: string;
}

interface TrackingGestion {
  gestion: number;
  subjects: TrackingSubject[];
  approved: number;
  failed: number;
}

interface Carrera {
  id: number;
  nombre: string;
  matricula: string;
  career_status: string;
  duration: string;
  type: number;
  total_subjects: number;
  levels: LevelPensum[];
  tracking: TrackingGestion[];
}

@Component({
  selector: 'app-my-pensul',
  imports: [CommonModule, FormsModule, ButtonComponent],
  templateUrl: './my-pensul.component.html',
  styleUrl: './my-pensul.component.css',
})
export class MyPensulComponent {
  readonly carreras = signal<Carrera[]>([]);
  readonly carreraSeleccionadaId = signal<number | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly tab = signal<'plan' | 'seguimiento'>('plan');

  readonly carreraActual = computed(
    () =>
      this.carreras().find((c) => c.id === this.carreraSeleccionadaId()) ??
      null,
  );

  constructor(private careerService: CareerService){}

  ngOnInit(){
    this.loadMyPensum();
  }

  loadMyPensum(){
    this.loading.set(true);
    this.error.set(null);
    this.careerService.getMyPensum().subscribe({
      next: (resp) => {
        this.loading.set(false);
        const careers = (resp.careers || []).map((c: any) => ({
          id: c.id,
          nombre: c.name,
          matricula: c.matricula,
          career_status: c.career_status,
          duration: c.duration,
          type: c.type,
          total_subjects: c.total_subjects,
          levels: (c.levels || []).map((l: any) => ({
            level: l.level,
            label: l.label,
            subjects: (l.subjects || []).map((s: any) => ({
              sigla: s.sigla,
              nombre: s.name,
              prerequisito: s.prerequisite_sigla,
              status: s.status,
              calificacion: s.final_grade,
            })),
          })),
          tracking: (c.tracking || []).map((g: any) => ({
            gestion: g.gestion,
            approved: g.approved,
            failed: g.failed,
            subjects: (g.subjects || []).map((s: any) => ({
              sigla: s.sigla,
              name: s.name,
              level: s.level,
              gestion: g.gestion,
              final_grade: s.final_grade,
              recovery_grade: s.recovery_grade,
              effective_grade: s.effective_grade,
              observation: s.observation,
            })),
          })),
        }));
        this.carreras.set(careers);
        if (careers.length > 0) {
          this.carreraSeleccionadaId.set(careers[0].id);
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set('Error al cargar el plan de estudios.');
      }
    });
  }

  seleccionarCarrera(id: number): void {
    this.carreraSeleccionadaId.set(id);
  }

  totalMaterias(carrera: Carrera): number {
    return carrera.levels.reduce((acc, level) => acc + level.subjects.length, 0);
  }

  esAnual(carrera: Carrera): boolean {
    return Number(carrera.type) === 1;
  }

  totalNiveles(carrera: Carrera): number {
    return Number(carrera.duration) * Number(carrera.type);
  }
}