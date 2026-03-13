import { Injectable, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ChatConversation, ChatMessage } from '../models/chat.model';
import { ChatService } from './chat.service';

@Injectable({
    providedIn: 'root'
})
export class ConversationStateService {
    private chatService: ChatService = inject(ChatService);

    private conversationsSubject = new BehaviorSubject<ChatConversation[]>([]);
    public conversations$ = this.conversationsSubject.asObservable();

    private activeConversationIdSubject = new BehaviorSubject<string | null>(null);
    public activeConversationId$ = this.activeConversationIdSubject.asObservable();

    private activeConversationSubject = new BehaviorSubject<ChatConversation | null>(null);
    public activeConversation$ = this.activeConversationSubject.asObservable();

    private isLoadingSubject = new BehaviorSubject<boolean>(false);
    public isLoading$ = this.isLoadingSubject.asObservable();

    private readonly STORAGE_KEY = 'ai_chat_conversations';

    constructor() {
        this.loadFromStorage();
    }

    get conversations(): ChatConversation[] {
        return this.conversationsSubject.value;
    }

    get activeConversation(): ChatConversation | null {
        return this.activeConversationSubject.value;
    }

    startNewConversation(): void {
        const newId = this.generateId();
        const newConv: ChatConversation = {
            id: newId,
            title: 'New Chat',
            messages: [],
            lastUpdated: new Date()
        };

        const updated = [newConv, ...this.conversations];
        this.conversationsSubject.next(updated);
        this.setActiveConversation(newId);
        this.saveToStorage();
    }

    setActiveConversation(id: string): void {
        this.activeConversationIdSubject.next(id);
        const conv = this.conversations.find(c => c.id === id) || null;
        this.activeConversationSubject.next(conv);
    }

    clearAllHistory(): void {
        this.conversationsSubject.next([]);
        this.activeConversationIdSubject.next(null);
        this.activeConversationSubject.next(null);
        localStorage.removeItem(this.STORAGE_KEY);
    }

    sendMessage(content: string, imageFile?: File): void {
        let currentConv = this.activeConversation;
        if (!currentConv) {
            this.startNewConversation();
            currentConv = this.activeConversation!;
        }

        // Auto generate title on first message
        if (currentConv.messages.length === 0) {
            currentConv.title = content.length > 30 ? content.substring(0, 30) + '...' : content || 'Voice Message';
        }

        // Logic to construct a local ObjectURL to preview the image instantly for the user
        let imgUrlPreview: string | undefined;
        if (imageFile) {
            imgUrlPreview = URL.createObjectURL(imageFile);
        }

        const userMessage: ChatMessage = {
            id: this.generateId(),
            role: 'user',
            content,
            timestamp: new Date(),
            imageUrl: imgUrlPreview
        };

        this.addMessageToActive(currentConv.id, userMessage);
        this.isLoadingSubject.next(true);

        const request$ = imageFile
            ? this.chatService.sendVisionMessage(content, imageFile)
            : this.chatService.sendMessage(content);

        request$.subscribe({
            next: (res) => {
                const assistantMsg: ChatMessage = {
                    id: this.generateId(),
                    role: 'assistant',
                    content: res.reply,
                    timestamp: new Date()
                };
                this.addMessageToActive(currentConv!.id, assistantMsg);
                this.isLoadingSubject.next(false);
            },
            error: (err) => {
                const errorMsg: ChatMessage = {
                    id: this.generateId(),
                    role: 'assistant',
                    content: 'Sorry, I am having trouble connecting to the server. Please check if the backend is running.',
                    timestamp: new Date(),
                    isError: true
                };
                this.addMessageToActive(currentConv!.id, errorMsg);
                this.isLoadingSubject.next(false);
            }
        });
    }

    private addMessageToActive(conversationId: string, message: ChatMessage) {
        const allConvs = [...this.conversations];
        const index = allConvs.findIndex(c => c.id === conversationId);
        if (index > -1) {
            const updatedConv = {
                ...allConvs[index],
                messages: [...allConvs[index].messages, message],
                lastUpdated: new Date()
            };

            // Move to top
            allConvs.splice(index, 1);
            allConvs.unshift(updatedConv);

            this.conversationsSubject.next(allConvs);
            if (this.activeConversationIdSubject.value === conversationId) {
                this.activeConversationSubject.next(updatedConv);
            }
            this.saveToStorage();
        }
    }

    private generateId(): string {
        return Math.random().toString(36).substring(2, 9);
    }

    private saveToStorage(): void {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.conversations));
    }

    private loadFromStorage(): void {
        const data = localStorage.getItem(this.STORAGE_KEY);
        if (data) {
            try {
                const parsed = JSON.parse(data) as ChatConversation[];
                const convs = parsed.map(c => ({
                    ...c,
                    lastUpdated: new Date(c.lastUpdated),
                    messages: c.messages.map(m => ({ ...m, timestamp: new Date(m.timestamp) }))
                }));
                this.conversationsSubject.next(convs);

                if (convs.length > 0) {
                    this.setActiveConversation(convs[0].id);
                }
            } catch (e) {
                console.error('Failed to parse chat history', e);
            }
        }
    }
}
