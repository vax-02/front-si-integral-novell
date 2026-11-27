import { Component, Input, Output, EventEmitter } from '@angular/core';
import { NgClass, CommonModule } from '@angular/common';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'detail'
  | 'info'
  | 'edit'
  | 'warning'
  | 'delete'
  | 'danger'
  | 'options'
  | 'success'
  | 'success-solid'
  | 'danger-solid';

export type ButtonSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [NgClass, CommonModule],
  templateUrl: './button.component.html',
})
export class ButtonComponent {
  @Input() icon: string = '';

  @Input() label: string = '';

  @Input() title: string = '';

  @Input() variant?: ButtonVariant;

  @Input() type?: ButtonVariant;

  @Input() size: ButtonSize = 'md';

  @Input() nativeType: 'button' | 'submit' | 'reset' = 'button';

  @Input() disabled: boolean = false;

  @Input() loading: boolean = false;

  @Input() fullWidth: boolean = false;

  @Input() rounded: boolean = true;

  @Output() click = new EventEmitter<void>();

  get activeVariant(): ButtonVariant {
    return this.variant ?? this.type ?? 'primary';
  }

  get iconOnly(): boolean {
    return !this.label;
  }

  get classes(): string {
    const base =
      'inline-flex items-center justify-center gap-2 font-semibold transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed';

    const variants: Record<ButtonVariant, string> = {
      primary:
        'bg-blue-600 text-white hover:bg-blue-800 active:bg-blue-900 shadow-sm focus-visible:ring-blue-500',
      secondary:
        'bg-slate-200 text-slate-700 hover:bg-slate-300 active:bg-slate-300 focus-visible:ring-slate-400',
      tertiary:
        'bg-transparent border border-blue-600 text-blue-600 hover:bg-blue-50 active:bg-blue-100 focus-visible:ring-blue-500',
      detail:
        'bg-sky-100 text-sky-700 hover:bg-sky-200 active:bg-sky-300 focus-visible:ring-sky-400',
      info:
        'bg-sky-700 text-white hover:bg-sky-800 active:bg-sky-900 focus-visible:ring-sky-500',
      edit:
        'bg-amber-600 text-white hover:bg-amber-800 active:bg-amber-900 focus-visible:ring-amber-500',
      warning:
        'bg-amber-100 text-amber-700 hover:bg-amber-200 active:bg-amber-300 focus-visible:ring-amber-400',
      delete:
        'bg-rose-600 text-white hover:bg-rose-800 active:bg-rose-900 focus-visible:ring-rose-500',
      danger:
        'bg-rose-100 text-rose-700 hover:bg-rose-200 active:bg-rose-300 focus-visible:ring-rose-400',
      options:
        'bg-slate-600 text-white hover:bg-slate-800 active:bg-slate-900 focus-visible:ring-slate-500',
      success:
        'bg-emerald-100 text-emerald-700 hover:bg-emerald-200 active:bg-emerald-300 focus-visible:ring-emerald-400',
      'success-solid':
        'bg-emerald-600 text-white hover:bg-emerald-700 active:bg-emerald-800 shadow-sm focus-visible:ring-emerald-500',
      'danger-solid':
        'bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 shadow-sm focus-visible:ring-rose-500',
    };

    const sizes: Record<ButtonSize, string> = {
      sm: this.iconOnly ? 'h-7 w-7 text-xs' : 'px-2.5 py-1 text-xs',
      md: this.iconOnly ? 'h-9 w-9 text-sm' : 'px-3 py-2 text-sm',
      lg: this.iconOnly ? 'h-11 w-11 text-base' : 'px-4 py-2.5 text-base',
    };

    const width = this.fullWidth ? 'w-full' : '';
    const radius = this.rounded ? 'rounded-md' : '';
    const disabledStyle =
      this.disabled || this.loading ? 'opacity-50 cursor-not-allowed' : '';

    return `${base} ${variants[this.activeVariant]} ${
      sizes[this.size]
    } ${radius} ${width} ${disabledStyle}`;
  }

  onClick(): void {
    if (!this.disabled && !this.loading) {
      this.click.emit();
    }
  }
}
