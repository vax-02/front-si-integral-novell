import { CommonModule } from '@angular/common';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Roles } from '../../core/constants/roles.constants';
import { AuthService } from '../../core/services/auth.service';
import { AnnouncementService } from '../../service/announcement.service';
import { BaseModalComponent } from '../../shared/base-modal/base-modal.component';
import { BaseModalConfirmComponent } from '../../shared/base-modal-confirm/base-modal-confirm.component';
import { ToastService } from '../../shared/services/toast.service';

interface AnnouncementForm {
  title: string;
  category: string;
  content: string;
  event_date: string;
  location: string;
  is_featured: boolean;
  expires_at: string;
  image: File | null;
}

@Component({
  selector: 'app-announcements',
  standalone: true,
  imports: [CommonModule, FormsModule, BaseModalComponent, BaseModalConfirmComponent],
  templateUrl: './announcements.component.html',
})
export class AnnouncementsComponent implements OnInit {
  readonly Roles = Roles;
  readonly categories = ['Todos', 'Aviso', 'Evento', 'Noticia'];

  announcements: any[] = [];
  loading = false;
  saving = false;
  error = '';
  filter = 'Todos';
  canPublish = false;

  modalOpen = false;
  editingId: number | null = null;
  form: AnnouncementForm = this.emptyForm();
  imagePreview: string | null = null;
  existingImageUrl: string | null = null;
  private tempPreviewUrl: string | null = null;

  detailOpen = false;
  selected: any = null;
  deleteOpen = false;
  deleteTarget: any = null;

  viewerOpen = false;
  viewerImage: string | null = null;
  viewerTitle = '';

  constructor(
    private announcementService: AnnouncementService,
    private auth: AuthService,
    private toast: ToastService,
  ) {}

  ngOnInit(): void {
    const roleId = this.auth.user?.currentRole?.id;
    this.canPublish = roleId === Roles.ADMIN.id || roleId === Roles.SECRETARIA.id;
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';

    this.announcementService.getAnnouncements(this.filter).subscribe({
      next: (resp) => {
        this.loading = false;
        this.announcements = resp.announcements || [];
      },
      error: () => {
        this.loading = false;
        this.error = 'No se pudieron cargar las publicaciones.';
      },
    });
  }

  applyFilter(): void {
    this.load();
  }

  openCreate(): void {
    this.clearPreview();
    this.editingId = null;
    this.form = this.emptyForm();
    this.existingImageUrl = null;
    this.imagePreview = null;
    this.modalOpen = true;
  }

  openEdit(announcement: any): void {
    this.clearPreview();
    this.editingId = announcement.id;
    this.form = {
      title: announcement.title ?? '',
      category: announcement.category ?? 'Aviso',
      content: announcement.content ?? '',
      event_date: announcement.event_date ?? '',
      location: announcement.location ?? '',
      is_featured: !!announcement.is_featured,
      expires_at: announcement.expires_at ?? '',
      image: null,
    };
    this.existingImageUrl = announcement.image_url ?? null;
    this.imagePreview = this.existingImageUrl;
    this.modalOpen = true;
  }

  closeForm(): void {
    this.clearPreview();
    this.modalOpen = false;
  }

  onImageChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;

    this.clearPreview();
    this.form.image = file;

    if (file) {
      this.tempPreviewUrl = URL.createObjectURL(file);
      this.imagePreview = this.tempPreviewUrl;
    } else {
      this.imagePreview = this.existingImageUrl;
    }
  }

  save(): void {
    if (!this.form.title.trim() || !this.form.content.trim()) {
      this.toast.warning('Completa el título y el texto de la publicación.');
      return;
    }

    this.saving = true;
    const payload = this.buildPayload();
    const request = this.editingId
      ? this.announcementService.update(this.editingId, payload)
      : this.announcementService.create(payload);

    request.subscribe({
      next: (resp) => {
        this.saving = false;
        this.toast.success(resp.message || 'Publicación guardada.');
        this.closeForm();
        this.load();
      },
      error: (err) => {
        this.saving = false;
        this.toast.error(err.error?.error || 'No se pudo guardar la publicación.');
      },
    });
  }

  openDetail(announcement: any): void {
    this.selected = announcement;
    this.detailOpen = true;
  }

  openImage(url: string | null, title: string | null): void {
    if (!url) return;

    this.viewerImage = url;
    this.viewerTitle = title || '';
    this.viewerOpen = true;
  }

  closeImage(): void {
    this.viewerOpen = false;
    this.viewerImage = null;
    this.viewerTitle = '';
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.viewerOpen) {
      this.closeImage();
    }
  }

  confirmDelete(announcement: any): void {
    this.deleteTarget = announcement;
    this.deleteOpen = true;
  }

  deleteAnnouncement(): void {
    if (!this.deleteTarget) return;

    this.saving = true;
    this.announcementService.delete(this.deleteTarget.id).subscribe({
      next: (resp) => {
        this.saving = false;
        this.deleteOpen = false;
        this.deleteTarget = null;
        this.toast.success(resp.message || 'Publicación eliminada.');
        this.load();
      },
      error: (err) => {
        this.saving = false;
        this.toast.error(err.error?.error || 'No se pudo eliminar la publicación.');
      },
    });
  }

  categoryClass(category: string): string {
    if (category === 'Evento') return 'bg-purple-100 text-purple-700';
    if (category === 'Noticia') return 'bg-blue-100 text-blue-700';
    return 'bg-emerald-100 text-emerald-700';
  }

  authorLabel(author: any): string {
    return author?.name || 'Secretaría';
  }

  excerpt(content: string): string {
    const text = content ?? '';
    return text.length > 170 ? `${text.slice(0, 170).trim()}…` : text;
  }

  trackById(_: number, item: any): number {
    return item.id;
  }

  private buildPayload(): FormData {
    const payload = new FormData();
    payload.append('title', this.form.title.trim());
    payload.append('category', this.form.category);
    payload.append('content', this.form.content.trim());
    payload.append('event_date', this.form.event_date || '');
    payload.append('location', this.form.location || '');
    payload.append('is_featured', this.form.is_featured ? '1' : '0');
    payload.append('expires_at', this.form.expires_at || '');

    if (this.form.image) {
      payload.append('image', this.form.image, this.form.image.name);
    }

    return payload;
  }

  private emptyForm(): AnnouncementForm {
    return {
      title: '',
      category: 'Aviso',
      content: '',
      event_date: '',
      location: '',
      is_featured: false,
      expires_at: '',
      image: null,
    };
  }

  private clearPreview(): void {
    if (this.tempPreviewUrl) {
      URL.revokeObjectURL(this.tempPreviewUrl);
      this.tempPreviewUrl = null;
    }
  }
}
