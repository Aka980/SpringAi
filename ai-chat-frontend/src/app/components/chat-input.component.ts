import { Component, ElementRef, ViewChild, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ConversationStateService } from '../services/conversation-state.service';
import { ChatService } from '../services/chat.service';

@Component({
  selector: 'app-chat-input',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="input-area-wrapper">
      
      <!-- Image Preview Area -->
      <div class="attachment-preview" *ngIf="attachedImagePreview">
        <div class="preview-card">
          <img [src]="attachedImagePreview" alt="Attachment Preview" />
          <button class="btn-remove-attachment" (click)="removeImage()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
      </div>

      <div class="input-container" [class.disabled]="isLoading$ | async" [class.recording]="isRecording">
        
        <!-- Attachment Button -->
        <button class="btn-icon btn-attach" (click)="fileInput.click()" [disabled]="(isLoading$ | async) || isRecording">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"/>
          </svg>
        </button>
        <input type="file" #fileInput hidden accept="image/*" (change)="onFileSelected($event)">

        <textarea 
          #textarea
          *ngIf="!isRecording"
          [(ngModel)]="messageText"
          placeholder="Message Pulse AI..."
          rows="1"
          [disabled]="(isLoading$ | async) ?? false"
          (keydown)="handleKeydown($event)"
          (input)="adjustHeight($event)">
        </textarea>
        
        <div class="recording-indicator" *ngIf="isRecording">
           <div class="pulse-dot"></div>
           <span>Recording Audio...</span>
        </div>
        
        <!-- Mic Button -->
        <button class="btn-icon btn-mic" 
                *ngIf="!messageText.trim() && !attachedImageFile && !isRecording" 
                [disabled]="(isLoading$ | async) ?? false"
                (click)="startRecording()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"/>
          </svg>
        </button>

        <!-- Stop Mic Button -->
        <button class="btn-icon btn-mic recording-active" 
                *ngIf="isRecording" 
                (click)="stopRecording()">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="6" width="12" height="12" rx="2"/>
          </svg>
        </button>

        <!-- Send Button -->
        <button class="btn-send" 
                *ngIf="messageText.trim() || attachedImageFile"
                [disabled]="(isLoading$ | async) ?? false"
                (click)="sendMessage()">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M3.4 20.4l17.45-7.48a1 1 0 000-1.84L3.4 3.6a.993.993 0 00-1.39.91L2 9.12c0 .5.37.93.87.99L17 12 2.87 13.88c-.5.06-.87.49-.87 1l.01 4.61c0 .71.73 1.2 1.39.91z"/>
          </svg>
        </button>
      </div>
      <div class="disclaimer">AI can make mistakes. Consider verifying important information.</div>
    </div>
  `,
  styles: [`
    .input-area-wrapper {
      padding: 0 1.5rem 1.5rem 1.5rem;
      max-width: 800px;
      margin: 0 auto;
      width: 100%;
    }
    .input-container {
      display: flex;
      align-items: flex-end;
      background-color: var(--bg-message-user);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      padding: 0.5rem 0.75rem 0.5rem 1rem;
      box-shadow: var(--shadow-sm);
      transition: border-color 0.2s;
      
      &:focus-within {
        border-color: var(--accent-primary);
      }
      &.disabled {
        opacity: 0.7;
      }
    }
    textarea {
      flex: 1;
      border: none;
      background: transparent;
      resize: none;
      max-height: 200px;
      padding: 0.5rem 0;
      color: var(--text-primary);
      font-size: 1rem;
      line-height: 1.5;
      outline: none;
      
      &::placeholder {
        color: var(--text-secondary);
      }
    }
    
    .btn-icon {
      background: transparent;
      border: none;
      color: var(--text-secondary);
      width: 36px;
      height: 36px;
      border-radius: var(--radius-full);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
      flex-shrink: 0;
      
      &:hover:not(:disabled) {
        background-color: var(--bg-sidebar-hover);
        color: var(--text-primary);
      }
      &:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
      svg { width: 20px; height: 20px; }
    }
    
    .btn-attach {
      margin-right: 0.5rem;
      margin-bottom: 0.15rem;
    }
    
    .recording-active {
      color: #ef4444; 
      animation: pulse 2s infinite;
      &:hover:not(:disabled) {
        background-color: #fee2e2;
        color: #dc2626;
      }
    }
    
    .recording-indicator {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: var(--text-primary);
      font-weight: 500;
      padding-left: 0.5rem;
      height: 38px;
    }
    
    .pulse-dot {
      width: 10px;
      height: 10px;
      background-color: #ef4444;
      border-radius: 50%;
      animation: pulse 2s infinite;
    }
    
    @keyframes pulse {
      0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4); }
      70% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
      100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
    }
    
    .attachment-preview {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 0.75rem;
      padding: 0 0.5rem;
      
      .preview-card {
        position: relative;
        width: 64px;
        height: 64px;
        border-radius: var(--radius-md);
        border: 2px solid var(--border-color);
        background-color: var(--bg-message-user);
        overflow: hidden;
        
        img { width: 100%; height: 100%; object-fit: cover; }
        
        .btn-remove-attachment {
          position: absolute;
          top: -6px;
          right: -6px;
          background-color: var(--text-primary);
          color: white;
          border: none;
          width: 20px; height: 20px;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer;
          font-size: 14px;
        }
        .btn-remove-attachment svg { width: 12px; height: 12px; }
      }
    }
    .btn-send {
      background-color: var(--text-primary);
      color: white;
      border: none;
      width: 32px;
      height: 32px;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-left: 0.5rem;
      margin-bottom: 0.25rem;
      transition: opacity 0.2s, transform 0.1s;
      
      &:disabled {
        opacity: 0.3;
        cursor: not-allowed;
      }
      &:not(:disabled):hover {
        opacity: 0.9;
        transform: scale(1.05);
      }
      svg { width: 16px; height: 16px; margin-left: 2px; }
    }
    .disclaimer {
      text-align: center;
      font-size: 0.75rem;
      color: var(--text-secondary);
      margin-top: 0.75rem;
    }
    
    @media (max-width: 768px) {
      .input-area-wrapper { padding: 0 1rem 1rem 1rem; }
      .input-container { padding: 0.5rem 0.5rem 0.5rem 0.75rem; }
      textarea { font-size: 0.9375rem; }
    }
  `]
})
export class ChatInputComponent implements OnDestroy {
  @ViewChild('textarea') textareaRef!: ElementRef<HTMLTextAreaElement>;

  messageText: string = '';
  attachedImageFile: File | null = null;
  attachedImagePreview: string | null = null;

  // Audio Recording State
  isRecording = false;
  mediaRecorder: MediaRecorder | null = null;
  audioChunks: Blob[] = [];

  private state: ConversationStateService = inject(ConversationStateService);
  private chatService: ChatService = inject(ChatService);

  isLoading$ = this.state.isLoading$;

  ngOnDestroy() {
    if (this.attachedImagePreview) {
      URL.revokeObjectURL(this.attachedImagePreview);
    }
    if (this.mediaRecorder && this.isRecording) {
      this.mediaRecorder.stop();
    }
  }

  handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  adjustHeight(event: Event) {
    const textarea = event.target as HTMLTextAreaElement;
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      this.attachedImageFile = file;
      this.attachedImagePreview = URL.createObjectURL(file);
    }
    // Reset input
    event.target.value = '';
  }

  removeImage() {
    this.attachedImageFile = null;
    if (this.attachedImagePreview) {
      URL.revokeObjectURL(this.attachedImagePreview);
      this.attachedImagePreview = null;
    }
  }

  startRecording() {
    navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
      this.isRecording = true;
      this.audioChunks = [];
      this.mediaRecorder = new MediaRecorder(stream);

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };

      this.mediaRecorder.start();
    }).catch(err => {
      console.error('Microphone access denied', err);
      alert('Could not access microphone.');
    });
  }

  stopRecording() {
    if (this.mediaRecorder && this.isRecording) {
      this.mediaRecorder.onstop = () => {
        const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
        this.processAudio(audioBlob);

        // Cleanup tracks
        this.mediaRecorder?.stream.getTracks().forEach(track => track.stop());
      };

      this.mediaRecorder.stop();
    }
    this.isRecording = false;
  }

  private processAudio(blob: Blob) {
    this.chatService.transcribeAudio(blob).subscribe({
      next: (res: { text: string }) => {
        this.messageText += (this.messageText ? ' ' : '') + res.text;
        setTimeout(() => {
          if (this.textareaRef) this.adjustHeight({ target: this.textareaRef.nativeElement } as any);
        });
      },
      error: (err: any) => {
        console.error("Transcription failed", err);
        alert("Voice transcription failed. Backend may not be reachable.");
      }
    });
  }

  sendMessage() {
    const text = this.messageText.trim();
    if (text || this.attachedImageFile) {
      this.state.sendMessage(text, this.attachedImageFile || undefined);
      this.messageText = '';
      this.removeImage();

      // Reset height
      setTimeout(() => {
        if (this.textareaRef) {
          this.textareaRef.nativeElement.style.height = 'auto';
        }
      });
    }
  }
}
