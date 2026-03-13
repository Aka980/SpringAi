import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ChatRequest, ChatResponse } from '../models/chat.model';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class ChatService {
    private http: HttpClient = inject(HttpClient);
    private apiUrl = environment.apiUrl;

    sendMessage(message: string): Observable<ChatResponse> {
        const payload: ChatRequest = { message };
        return this.http.post<ChatResponse>(`${this.apiUrl}/chat`, payload);
    }

    sendVisionMessage(message: string, imageFile: File): Observable<ChatResponse> {
        const formData = new FormData();
        if (message) formData.append('message', message);
        formData.append('image', imageFile);

        return this.http.post<ChatResponse>(`${this.apiUrl}/chat/vision`, formData);
    }

    transcribeAudio(audioFile: Blob): Observable<{ text: string }> {
        const formData = new FormData();
        formData.append('audio', audioFile, 'recording.webm');

        return this.http.post<{ text: string }>(`${this.apiUrl}/voice/transcribe`, formData);
    }
}
