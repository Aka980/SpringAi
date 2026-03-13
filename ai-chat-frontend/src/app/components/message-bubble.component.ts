import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChatMessage } from '../models/chat.model';

@Component({
  selector: 'app-message-bubble',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="message-wrapper" [ngClass]="message?.role">
      <div class="avatar" *ngIf="message?.role === 'assistant'">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.5v-9l6 4.5-6 4.5z"/>
        </svg>
      </div>
      
      <div class="message-content-wrapper">
        <div class="message-header" *ngIf="message?.role === 'assistant'">
          <span class="sender-name">Pulse AI</span>
        </div>
        
        <div class="message-bubble" [class.error]="message?.isError">
          <div class="attachment-display" *ngIf="message?.imageUrl">
            <img [src]="message.imageUrl" alt="Attached Image" />
          </div>
          <div class="text-content" *ngIf="message?.content">{{ message?.content }}</div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .message-wrapper {
      display: flex;
      gap: 1rem;
      max-width: 85%;
      margin-bottom: 1.5rem;
      
      &.user {
        margin-left: auto;
        flex-direction: row-reverse;
        
        .message-bubble {
          background-color: var(--bg-message-user);
          color: var(--text-primary);
          border-radius: var(--radius-lg) var(--radius-lg) 0 var(--radius-lg);
        }
      }
      
      &.assistant {
        .message-bubble {
          background-color: var(--bg-message-assistant);
          color: var(--text-primary);
        }
      }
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
    
    .message-content-wrapper {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      min-width: 0;
    }
    
    .message-header {
      .sender-name {
        font-weight: 600;
        font-size: 0.875rem;
        color: var(--text-primary);
      }
    }
    
    .message-bubble {
      padding: 0.875rem 1rem;
      font-size: 1rem;
      line-height: 1.6;
      border-radius: var(--radius-lg);
      word-wrap: break-word;
      
      &.error {
        background-color: #fef2f2 !important;
        color: #b91c1c !important;
        border: 1px solid #f87171;
      }
    }
    
    .text-content {
      white-space: pre-wrap;
    }
    
    .attachment-display {
      margin-bottom: 0.5rem;
      border-radius: var(--radius-sm);
      overflow: hidden;
      max-width: 300px;
      
      img {
        width: 100%;
        height: auto;
        display: block;
        border-radius: var(--radius-sm);
      }
    }
    
    @media (max-width: 768px) {
      .message-wrapper { max-width: 95%; gap: 0.5rem; }
      .avatar { width: 28px; height: 28px; }
      .avatar svg { width: 16px; height: 16px; }
      .message-bubble { padding: 0.75rem 0.875rem; font-size: 0.9375rem; }
    }
  `]
})
export class MessageBubbleComponent {
  @Input() message!: ChatMessage;
}
