import { Component, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-chat-header',
  standalone: true,
  template: `
    <header class="header">
      <button class="btn-menu" (click)="toggleSidebar.emit()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"/>
        </svg>
      </button>
      <div class="title-area">
        <h1>Pulse AI Assistant</h1>
        <span class="badge">Enterprise</span>
      </div>
    </header>
  `,
  styles: [`
    .header {
      height: 60px;
      display: flex;
      align-items: center;
      padding: 0 1.5rem;
      background-color: var(--bg-chat-area);
      border-bottom: 1px solid var(--border-color);
      flex-shrink: 0;
      gap: 1rem;
    }
    .btn-menu {
      display: none;
      background: none;
      border: none;
      color: var(--text-primary);
      padding: 0.25rem;
    }
    .btn-menu svg { width: 24px; height: 24px; }
    
    @media (max-width: 768px) {
      .btn-menu { display: flex; }
      .header { padding: 0 1rem; gap: 0.75rem; }
    }
    .title-area {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      
      h1 {
        font-size: 1.125rem;
        font-weight: 600;
        color: var(--text-primary);
        letter-spacing: -0.01em;
      }
      
      .badge {
        font-size: 0.65rem;
        text-transform: uppercase;
        font-weight: 700;
        background-color: #eef2ff;
        color: var(--accent-primary);
        padding: 0.2rem 0.5rem;
        border-radius: var(--radius-full);
      }
    }
  `]
})
export class ChatHeaderComponent {
  @Output() toggleSidebar = new EventEmitter<void>();
}
