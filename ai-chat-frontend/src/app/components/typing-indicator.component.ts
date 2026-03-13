import { Component } from '@angular/core';

@Component({
    selector: 'app-typing-indicator',
    standalone: true,
    template: `
    <div class="typing-indicator-wrapper">
      <div class="avatar">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.5v-9l6 4.5-6 4.5z"/>
        </svg>
      </div>
      <div class="dots-container">
        <div class="dot"></div>
        <div class="dot"></div>
        <div class="dot"></div>
      </div>
    </div>
  `,
    styles: [`
    .typing-indicator-wrapper {
      display: flex;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    .avatar {
      width: 32px;
      height: 32px;
      background-color: var(--bg-sidebar);
      color: white;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-top: 2px;
      svg { width: 18px; height: 18px; }
    }
    .dots-container {
      display: flex;
      align-items: center;
      gap: 0.3rem;
      padding: 0.875rem 1rem;
    }
    .dot {
      width: 6px;
      height: 6px;
      background-color: var(--text-secondary);
      border-radius: 50%;
      animation: typing 1.4s infinite ease-in-out both;
    }
    .dot:nth-child(1) { animation-delay: -0.32s; }
    .dot:nth-child(2) { animation-delay: -0.16s; }
    
    @keyframes typing {
      0%, 80%, 100% { transform: scale(0); opacity: 0.6; }
      40% { transform: scale(1); opacity: 1; }
    }
  `]
})
export class TypingIndicatorComponent { }
