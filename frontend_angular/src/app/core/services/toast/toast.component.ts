import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed top-5 left-5 flex flex-col gap-2 z-50">
      @for (toast of toasts(); track toast) {
        <div
          class="flex items-center px-4 py-3 rounded-lg shadow-lg text-white"
          [ngClass]="toastClass(toast.type)"
        >
          <span class="text-sm">{{ toast.message }}</span>
        </div>
      }
    </div>
  `,
  styles: [],
  changeDetection: ChangeDetectionStrategy.Eager, // 👈 aquí, dentro del @Component
})
export class ToastComponent {
  toasts = computed(() => this.toastService.toasts());

  constructor(private toastService: ToastService) {}

  toastClass(type: string) {
    return {
      'dark:bg-green-600 bg-green-800': type === 'success',
      'dark:bg-red-600 bg-red-800': type === 'error',
      'dark:bg-yellow-600 bg-yellow-800': type === 'warning',
      'dark:bg-blue-600 bg-blue-800': type === 'info',
    };
  }
}
