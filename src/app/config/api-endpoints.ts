const resolveApiBaseUrl = (): string => {
  if (typeof window === 'undefined' || !window.location) {
    return 'http://127.0.0.1:8000/api';
  }

  const { protocol, hostname } = window.location;

  // Desarrollo local: backend en php artisan serve / 127.0.0.1:8000
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://127.0.0.1:8000/api';
  }

  // Producción/LAN: el backend se expone en el puerto 8080 del mismo host.
  return `${protocol}//${hostname}:8080/api`;
};

export const API_BASE_URL = resolveApiBaseUrl();

export const API_ENDPOINTS = {
  dashboard: `${API_BASE_URL}/dashboard`,
  dashboardPublicationSummary: `${API_BASE_URL}/dashboard/publication-summary`,
  auth: {
    login: `${API_BASE_URL}/login`,
  },
  institution : `${API_BASE_URL}/institutions`,
  users: `${API_BASE_URL}/users`,
  degrees: `${API_BASE_URL}/degrees`,
  docentes: `${API_BASE_URL}/docentes`,
  docenteMySubjects: `${API_BASE_URL}/docente/my-subjects`,
  students: {
    index: `${API_BASE_URL}/students`,
    nextMatricula: `${API_BASE_URL}/students/next-matricula`,
    advanceLevel: (id: number) => `${API_BASE_URL}/students/${id}/advance-level`,
    advancePreview: (id: number) => `${API_BASE_URL}/students/${id}/preview-advance`,
    careerSubjects: (id: number) => `${API_BASE_URL}/students/${id}/career-subjects`,
    gradesDetail: (id: number) => `${API_BASE_URL}/students/${id}/grades-detail`,
    assignSubjects: (id: number) => `${API_BASE_URL}/students/${id}/assign-subjects`,
    graduate: (id: number) => `${API_BASE_URL}/students/${id}/graduate`,
    academicHistoryExport: (id: number) => `${API_BASE_URL}/students/${id}/academic-history/export`,
    workshopEnrollments: (id: number) => `${API_BASE_URL}/students/${id}/workshop-enrollments`,
  },
  carrers: {
    index: `${API_BASE_URL}/careers`,
    simple: `${API_BASE_URL}/careers/simple`,
    downloadTemplate: `${API_BASE_URL}/careers/download-template`,
  },

  courses: {
    index: `${API_BASE_URL}/courses`,
  },
  parallels: {
    index: `${API_BASE_URL}/parallels`,
    materialsByParallel: (id: number) => `${API_BASE_URL}/parallels/${id}/materials`,
    studentsByParallel: (id: number) => `${API_BASE_URL}/parallels/${id}/students`,
    previewAdvance: (id: number) => `${API_BASE_URL}/parallels/${id}/preview-advance`,
    advanceLevel: (id: number) => `${API_BASE_URL}/parallels/${id}/advance-level`,
    autoAdvance: (id: number) => `${API_BASE_URL}/parallels/${id}/auto-advance`,
  },
  schedules: {
    byCareer: (careerId: number) => `${API_BASE_URL}/subjects/${careerId}/by-career`,
    byParallel: (parallelId: number) => `${API_BASE_URL}/schedules/parallel/${parallelId}`,
    save: `${API_BASE_URL}/schedules/save`,
    store: `${API_BASE_URL}/schedules`,
    update: (id: number) => `${API_BASE_URL}/schedules/${id}`,
    delete: (id: number) => `${API_BASE_URL}/schedules/${id}`,
  },
  subjects: {
    detail: (id: number) => `${API_BASE_URL}/subjects/${id}/detail`,
    history: (id: number) => `${API_BASE_URL}/subjects/${id}/history`,
    assignDocente: (id: number) => `${API_BASE_URL}/subjects/${id}/assign-docente`,
    removeDocente: (id: number) => `${API_BASE_URL}/subjects/${id}/remove-docente`,
  },
  concepts :{
    index : `${API_BASE_URL}/concepts`,
    store: `${API_BASE_URL}/concepts`,
    update: (id: number) => `${API_BASE_URL}/concepts/${id}`,
    delete: (id: number) => `${API_BASE_URL}/concepts/${id}`,
    show: (id: number) => `${API_BASE_URL}/concepts/${id}`,
  },
  studentPensum: `${API_BASE_URL}/student/my-pensum`,
  studentSchedule: `${API_BASE_URL}/student/my-schedule`,
  studentSubjects: `${API_BASE_URL}/student/my-subjects`,
  studentGrades: `${API_BASE_URL}/student/my-grades`,
  studentCareers: {
    index: `${API_BASE_URL}/student-careers`,
    store: `${API_BASE_URL}/student-careers`,
    withdraw: (studentId: number, careerId: number) => `${API_BASE_URL}/students/${studentId}/withdraw/${careerId}`,
    reinstate: (studentId: number, careerId: number) => `${API_BASE_URL}/students/${studentId}/reinstate/${careerId}`,
    previewReinstate: (studentId: number, careerId: number) => `${API_BASE_URL}/students/${studentId}/preview-reinstate/${careerId}`,
    getByStudent: (studentId: number) => `${API_BASE_URL}/students/${studentId}/careers`,
    getActiveByCareer: (careerId: number, gestion: number) => `${API_BASE_URL}/careers/${careerId}/active-students/${gestion}`,
  },

  announcements: {
    index: `${API_BASE_URL}/announcements`,
    store: `${API_BASE_URL}/announcements`,
    update: (id: number) => `${API_BASE_URL}/announcements/${id}`,
    delete: (id: number) => `${API_BASE_URL}/announcements/${id}`,
  },
  materials: {
    index: `${API_BASE_URL}/materials`,
    store: `${API_BASE_URL}/materials`,
    update: (id: number) => `${API_BASE_URL}/materials/${id}`,
    delete: (id: number) => `${API_BASE_URL}/materials/${id}`,
    download: (id: number) => `${API_BASE_URL}/materials/${id}/download`,
  },
  workshops: {
    index: `${API_BASE_URL}/workshops`,
    simple: `${API_BASE_URL}/workshops/simple`,
    show: (id: number) => `${API_BASE_URL}/workshops/${id}`,
    editions: (id: number) => `${API_BASE_URL}/workshops/${id}/editions`,
    modules: (id: number) => `${API_BASE_URL}/workshops/${id}/modules`,
    module: (workshopId: number, moduleId: number) => `${API_BASE_URL}/workshops/${workshopId}/modules/${moduleId}`,
    editionsSimple: `${API_BASE_URL}/workshop-editions/simple/all`,
    editionShow: (id: number) => `${API_BASE_URL}/workshop-editions/${id}`,
    editionConcepts: (id: number) => `${API_BASE_URL}/workshop-editions/${id}/concepts`,
    allConcepts: `${API_BASE_URL}/workshop-concepts/all`,
    conceptDelete: (id: number) => `${API_BASE_URL}/workshop-concepts/${id}`,
    enrollments: `${API_BASE_URL}/workshop-enrollments`,
    enrollmentUpdate: (id: number) => `${API_BASE_URL}/workshop-enrollments/${id}`,
  },
  studentMaterials: `${API_BASE_URL}/student/materials`,
  pays: {
    index : `${API_BASE_URL}/pays`,
    store: `${API_BASE_URL}/pays`,
    receipt: (id: number) => `${API_BASE_URL}/pays/${id}/receipt`,
    myPays: `${API_BASE_URL}/student/my-pays`,
    myWorkshops: `${API_BASE_URL}/student/my-workshops`,
  },
  grades: {
    students: (parallelId: number) => `${API_BASE_URL}/grades/students/${parallelId}`,
    years: `${API_BASE_URL}/grades/years`,
    export: `${API_BASE_URL}/grades/export`,
    generalByParallel: (parallelId: number) => `${API_BASE_URL}/grades/parallel/${parallelId}/general`,
    save: `${API_BASE_URL}/grades/save`,
    publish: `${API_BASE_URL}/grades/publish`,
    unpublish: `${API_BASE_URL}/grades/unpublish`,
    saveRecovery: `${API_BASE_URL}/grades/save-recovery`,
    subjectConfig: `${API_BASE_URL}/grades/subject-config`,
    parcialReport: `${API_BASE_URL}/grades/parcial-report`,
    exportParcialReport: `${API_BASE_URL}/grades/parcial-report/export`,
    columns: {
      store: `${API_BASE_URL}/grades/columns`,
      update: (id: number) => `${API_BASE_URL}/grades/columns/${id}`,
      delete: (id: number) => `${API_BASE_URL}/grades/columns/${id}`,
    },
  },
  attendance: {
    import:         `${API_BASE_URL}/attendance/import`,
    validate:       `${API_BASE_URL}/attendance/validate`,
    myAttendance:   `${API_BASE_URL}/attendance/my-attendance`,
    personal:       `${API_BASE_URL}/attendance/personal`,
    personalConfig: (userId: number | string) => `${API_BASE_URL}/attendance/personal/${userId}/config`,
    personalSchedules: (userId: number | string) => `${API_BASE_URL}/attendance/personal/${userId}/schedules`,
    deletePersonalSchedule: (scheduleId: number | string) => `${API_BASE_URL}/attendance/personal/schedules/${scheduleId}`,
    // compat
    config:         (docenteId: number | string) => `${API_BASE_URL}/docentes/${docenteId}/attendance-config`,
    schedules:      (docenteId: number | string) => `${API_BASE_URL}/docentes/${docenteId}/schedules`,
    deleteSchedule: (scheduleId: number | string) => `${API_BASE_URL}/docente-schedules/${scheduleId}`,
  },
} as const;
