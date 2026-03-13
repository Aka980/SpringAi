import { Component, ElementRef, ViewChild, inject, AfterViewChecked, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { ConversationStateService } from '../services/conversation-state.service';
import { MessageBubbleComponent } from './message-bubble.component';
import { TypingIndicatorComponent } from './typing-indicator.component';
import { EmptyStateComponent } from './empty-state.component';

@Component({
  selector: 'app-message-list',
  standalone: true,
  imports: [CommonModule, MessageBubbleComponent, TypingIndicatorComponent, EmptyStateComponent],
  template: `
    <div class="scroll-container" #scrollContainer>
      
      <div class="empty-wrapper" *ngIf="(activeConv$ | async)?.messages?.length === 0">
        <app-empty-state></app-empty-state>
      </div>

      <div class="messages-wrapper" *ngIf="(activeConv$ | async)?.messages?.length">
        <app-message-bubble 
          *ngFor="let msg of (activeConv$ | async)?.messages" 
          [message]="msg">
        </app-message-bubble>
        
        <app-typing-indicator *ngIf="isLoading$ | async"></app-typing-indicator>
      </div>
    </div>
  `,
  styles: [`
    :host {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-height: 0;
    }
    .scroll-container {
      flex: 1;
      overflow-y: auto;
      padding: 2rem 0;
      scroll-behavior: smooth;
    }
    .empty-wrapper {
      height: 100%;
    }
    .messages-wrapper {
      max-width: 800px;
      margin: 0 auto;
      padding: 0 1.5rem;
    }
  `]
})
export class MessageListComponent implements OnInit, AfterViewChecked, OnDestroy {
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;

  private state: ConversationStateService = inject(ConversationStateService);
  private sub = new Subscription();
  private previousMessageCount = 0;
  private shouldScroll = false;

  activeConv$ = this.state.activeConversation$;
  isLoading$ = this.state.isLoading$;

  ngOnInit() {
    this.sub.add(
      this.activeConv$.subscribe((conv) => {
        const count = conv?.messages?.length || 0;
        if (count !== this.previousMessageCount) {
          this.shouldScroll = true;
          this.previousMessageCount = count;
        }
      })
    );

    this.sub.add(
      this.isLoading$.subscribe((loading) => {
        if (loading) {
          this.shouldScroll = true;
        }
      })
    );
  }

  ngAfterViewChecked() {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }

  private scrollToBottom(): void {
    try {
      const el = this.scrollContainer.nativeElement;
      el.scrollTop = el.scrollHeight;
    } catch (err) { }
  }
}
