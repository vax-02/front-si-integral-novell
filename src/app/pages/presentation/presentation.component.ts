import { Component, AfterViewInit, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { RouterModule } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { InstitutionService } from '../../service/institution.service';
@Component({
  selector: 'app-presentation',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './presentation.component.html',
  styleUrl: './presentation.component.css',
})
export class PresentationComponent implements AfterViewInit, OnInit {
  institution = {
    address: '',
    cellphone: '',
    email: '',
    facebook: '',
    tiktok: '',
    whatsapp: '',
    instagram: '',
  };


  constructor(
    private router: Router,
    private institutionService: InstitutionService,
    private title: Title,
    private meta: Meta,
  ) {}

  ngOnInit(): void {
    this.setupSeo();
    this.loadInstitution();
  }

  loadInstitution(): void {
    this.institutionService.getPublicInstitution().subscribe({
      next: (res) => {
        this.institution.address = res?.address ?? '';
        this.institution.cellphone = res?.cellphone ?? '';
        this.institution.email = res?.email ?? '';
        this.institution.facebook = res?.facebook ?? '';
        this.institution.tiktok = res?.tiktok ?? '';
        this.institution.whatsapp = res?.whatsapp ?? '';
        this.institution.instagram = res?.instagram ?? '';
      },
      error: () => {
        this.institution.address = '';
        this.institution.cellphone = '';
        this.institution.email = '';
        this.institution.facebook = '';
        this.institution.tiktok = '';
        this.institution.whatsapp = '';
        this.institution.instagram = '';
      },
    });
  }

  socialUrl(url: string): string {
    const value = (url || '').trim();
    if (!value) return '';
    if (/^https?:\/\//i.test(value)) return value;
    return `https://${value}`;
  }

  get whatsappNumber(): string {
    const raw = (this.institution.whatsapp || this.institution.cellphone || '').trim();
    const digits = raw.replace(/\D+/g, '');
    if (!digits) return '';
    if (digits.startsWith('591')) return digits;
    return `591${digits}`;
  }

  get whatsappLink(): string {
    const number = this.whatsappNumber;
    if (!number) return '';
    const text = encodeURIComponent('Hola, quisiera información sobre las carreras y el proceso de inscripción.');
    return `https://api.whatsapp.com/send?phone=${number}&text=${text}`;
  }

  get mapsLink(): string {
    const address = (this.institution.address || '').trim();
    if (!address) return 'https://www.google.com/maps';
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  }

  private setupSeo(): void {
    const pageTitle = 'Instituto Técnico Novell | Carreras técnicas y formación profesional';
    const description = 'Estudia carreras técnicas con formación práctica, docentes especializados y orientación laboral. Conoce nuestras carreras e inscríbete en el Instituto Técnico Novell.';
    this.title.setTitle(pageTitle);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: pageTitle });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:image', content: 'images/presentacion.webp' });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: pageTitle });
    this.meta.updateTag({ name: 'twitter:description', content: description });
  }

  ngAfterViewInit(): void {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
  }
}
