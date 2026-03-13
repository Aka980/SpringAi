import { Component, inject, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConversationStateService } from '../services/conversation-state.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <aside class="sidebar">
      <div class="sidebar-header">
        <div class="logo-wrapper">
          <div class="logo">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.5v-9l6 4.5-6 4.5z"/>
            </svg>
            <h2>PulseAI</h2>
          </div>
          <button class="btn-close-mobile" (click)="closeSidebar.emit()">
             <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
               <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
             </svg>
          </button>
        </div>
        <button class="btn-new" (click)="newChat()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/>
          </svg>
          <span>New Chat</span>
        </button>
      </div>
      
      <div class="chat-list">
        <h3 class="list-title" *ngIf="(conversations$).length > 0">Recent</h3>
        
        <div class="chat-item" 
             *ngFor="let chat of conversations$" 
             [class.active]="chat.id === (activeId$)"
             (click)="selectChat(chat.id)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
          </svg>
          <span class="chat-title">{{ chat.title }}</span>
        </div>
      </div>
      
      <div class="sidebar-footer">
        <button class="btn-clear" (click)="clearAll()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
          </svg>
          Clear History
        </button>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 260px;
      height: 100vh;
      background-color: var(--bg-sidebar);
      color: var(--text-inverse);
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
    }
    .sidebar-header {
      padding: var(--spacing-base);
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .logo-wrapper {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .btn-close-mobile {
      display: none;
      background: none;
      border: none;
      color: var(--text-inverse-secondary);
      padding: 0.25rem;
    }
    .btn-close-mobile svg { width: 24px; height: 24px; }
    
    @media (max-width: 768px) {
      .sidebar { width: 280px; }
      .btn-close-mobile { display: flex; }
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 0;
      svg { width: 28px; height: 28px; color: #fff; }
      h2 { font-size: 1.125rem; font-weight: 600; letter-spacing: -0.025em; }
    }
    .btn-new {
      background-color: var(--bg-sidebar-hover);
      color: white;
      border: 1px solid var(--border-color-dark);
      padding: 0.75rem;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 500;
      transition: background-color 0.2s;
      svg { width: 18px; height: 18px; }
      &:hover { background-color: var(--bg-sidebar-active); }
    }
    .chat-list {
      flex: 1;
      overflow-y: auto;
      padding: 0 var(--spacing-base);
    }
    .list-title {
      font-size: 0.75rem;
      font-weight: 500;
      color: var(--text-inverse-secondary);
      text-transform: uppercase;
      margin-bottom: 0.5rem;
      letter-spacing: 0.05em;
    }
    .chat-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.75rem;
      border-radius: var(--radius-md);
      cursor: pointer;
      color: var(--text-inverse-secondary);
      transition: background-color 0.2s;
      margin-bottom: 0.25rem;
      
      svg { width: 18px; height: 18px; flex-shrink: 0; }
      .chat-title { 
        white-space: nowrap; 
        overflow: hidden; 
        text-overflow: ellipsis; 
        font-size: 0.875rem;
      }
      
      &:hover { background-color: var(--bg-sidebar-hover); color: white; }
      &.active { background-color: var(--bg-sidebar-active); color: white; }
    }
    .sidebar-footer {
      padding: var(--spacing-base);
      border-top: 1px solid var(--border-color-dark);
    }
    .btn-clear {
      width: 100%;
      background: transparent;
      color: var(--text-inverse-secondary);
      border: none;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.75rem;
      border-radius: var(--radius-md);
      transition: all 0.2s;
      font-size: 0.875rem;
      svg { width: 18px; height: 18px; }
      &:hover { background-color: var(--bg-sidebar-hover); color: white; }
    }

    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.1); border-radius: var(--radius-full); }
    ::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.2); }
  `]
})
export class SidebarComponent {
  @Output() closeSidebar = new EventEmitter<void>();
  private state: ConversationStateService = inject(ConversationStateService);

  get conversations$() { return this.state.conversations; }
  get activeId$() { return this.state.activeConversation?.id; }

  newChat() {
    this.state.startNewConversation();
    this.closeSidebar.emit();
  }

  selectChat(id: string) {
    this.state.setActiveConversation(id);
    this.closeSidebar.emit();
  }

  clearAll() {
    if (confirm('Are you sure you want to delete all chat history?')) {
      this.state.clearAllHistory();
      this.closeSidebar.emit();
    }
  }
}
