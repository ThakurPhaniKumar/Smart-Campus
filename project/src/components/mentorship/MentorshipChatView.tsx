import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Send,
  Paperclip,
  Check,
  CheckCheck,
  Edit2,
  Trash2,
  Reply,
  X,
  Search,
  FileText,
  Download,
  Eye,
  Smile,
  Clock,
  User,
  ShieldAlert,
  AlertCircle
} from 'lucide-react';
import {
  MentorshipMessage,
  MentorshipConversation
} from '../../types/mentorship.types';
import { mentorshipService } from '../../services/mentorshipService';
import { StoredFileMetadata } from '../../types/fileStorage.types';
import { fileStorageService } from '../../services/fileStorageService';
import { FilePreviewModal } from '../files/FilePreviewModal';

export interface MentorshipChatViewProps {
  currentUserId?: string;
  currentUserName?: string;
  currentUserRole: 'student' | 'faculty' | 'admin';
  partnerId?: string;
  partnerName?: string;
  partnerRole?: 'student' | 'faculty' | 'admin';
  partnerAvatar?: string;
  partnerSubtext?: string;
  className?: string;
  studentId?: string;
  studentName?: string;
  mentorId?: string;
  mentorName?: string;
}

export const MentorshipChatView: React.FC<MentorshipChatViewProps> = (props) => {
  const currentUserRole = props.currentUserRole;
  const currentUserId =
    props.currentUserId ||
    (currentUserRole === 'faculty' ? props.mentorId || 'FAC-CSE-001' : props.studentId || 'SC20260001');
  const currentUserName =
    props.currentUserName ||
    (currentUserRole === 'faculty' ? props.mentorName || 'Faculty Mentor' : props.studentName || 'Student Mentee');
  const partnerRole =
    props.partnerRole || (currentUserRole === 'faculty' ? 'student' : 'faculty');
  const partnerId =
    props.partnerId ||
    (currentUserRole === 'faculty' ? props.studentId || 'SC20260001' : props.mentorId || 'FAC-CSE-001');
  const partnerName =
    props.partnerName ||
    (currentUserRole === 'faculty' ? props.studentName || 'Student Mentee' : props.mentorName || 'Assigned Mentor');
  const partnerAvatar = props.partnerAvatar;
  const partnerSubtext = props.partnerSubtext || (currentUserRole === 'faculty' ? 'B.Tech Student Mentee' : 'Assigned Academic Mentor');
  const className = props.className || '';
  const conversationId = `CONV-${currentUserRole === 'student' ? currentUserId : partnerId}-${
    currentUserRole === 'faculty' ? currentUserId : partnerId
  }`;

  const [messages, setMessages] = useState<MentorshipMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [replyingTo, setReplyingTo] = useState<MentorshipMessage | null>(null);
  const [editingMessage, setEditingMessage] = useState<MentorshipMessage | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [activePreviewFile, setActivePreviewFile] = useState<StoredFileMetadata | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<StoredFileMetadata[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadMessages = useCallback(() => {
    const list = mentorshipService.getMessages(conversationId);
    setMessages(list);
    mentorshipService.markMessagesAsRead(conversationId, currentUserRole as any);
  }, [conversationId, currentUserRole]);

  useEffect(() => {
    loadMessages();
    const unsubscribe = mentorshipService.subscribe(() => {
      loadMessages();
    });
    return () => unsubscribe();
  }, [loadMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && attachedFiles.length === 0) return;

    if (editingMessage) {
      mentorshipService.editMessage(editingMessage.id, inputText.trim());
      setEditingMessage(null);
      setInputText('');
      return;
    }

    mentorshipService.sendMessage({
      conversationId,
      senderId: currentUserId,
      senderName: currentUserName,
      senderRole: currentUserRole,
      recipientId: partnerId,
      recipientName: partnerName,
      content: inputText.trim(),
      attachments: attachedFiles.length > 0 ? attachedFiles : undefined,
      replyToMessageId: replyingTo?.id,
      replyToSnippet: replyingTo?.content ? replyingTo.content.substring(0, 60) : undefined
    });

    setInputText('');
    setAttachedFiles([]);
    setReplyingTo(null);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setIsUploading(true);

    try {
      const rawFile = e.target.files[0];
      const stored = await fileStorageService.uploadFile(rawFile, {
        module: 'study_materials',
        recordId: conversationId,
        department: 'Computer Science and Engineering',
        uploaderId: currentUserId,
        uploaderName: currentUserName,
        uploaderRole: currentUserRole
      });

      setAttachedFiles((prev) => [...prev, stored]);
      e.target.value = '';
    } catch (err: any) {
      alert(`Attachment failed: ${err.message || 'File upload error'}`);
    } finally {
      setIsUploading(false);
    }
  };

  const filteredMessages = messages.filter((m) =>
    searchQuery.trim() === ''
      ? true
      : m.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div
      className={`flex flex-col h-[650px] bg-slate-900/90 border border-emerald-500/30 rounded-3xl overflow-hidden shadow-2xl relative ${className}`}
    >
      {/* Chat Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-slate-950/90 border-b border-emerald-500/20 backdrop-blur-md shrink-0">
        <div className="flex items-center space-x-3.5">
          <div className="relative">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white font-bold text-base shadow-md">
              {partnerAvatar ? (
                <img
                  src={partnerAvatar}
                  alt={partnerName}
                  className="w-full h-full object-cover rounded-2xl"
                />
              ) : (
                partnerName.charAt(0)
              )}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-slate-950 rounded-full" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-sm md:text-base font-bold text-slate-100">{partnerName}</h3>
              <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-emerald-950/80 text-emerald-400 border border-emerald-500/30">
                {partnerRole.toUpperCase()}
              </span>
            </div>
            <p className="text-xs text-slate-400">{partnerSubtext} • Available Online</p>
          </div>
        </div>

        {/* Message Search */}
        <div className="flex items-center space-x-2">
          <div className="relative hidden sm:block">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search chat..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:border-emerald-500 outline-none w-44"
            />
          </div>
        </div>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-slate-950/40">
        {filteredMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-emerald-950/50 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Smile className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-semibold text-slate-300">Start the Mentorship Conversation</h4>
            <p className="text-xs text-slate-500 max-w-sm">
              Direct and real-time guidance channel between student and mentor. Ask questions, request feedback, or attach academic files.
            </p>
          </div>
        ) : (
          filteredMessages.map((msg) => {
            const isMe = msg.senderId === currentUserId;

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} group`}
              >
                {/* Replying indicator */}
                {msg.replyToSnippet && (
                  <div className="text-[10px] text-slate-400 mb-1 flex items-center space-x-1 px-2 py-0.5 rounded bg-slate-800/60 max-w-xs truncate">
                    <Reply className="w-3 h-3 text-emerald-400" />
                    <span>Replying to: "{msg.replyToSnippet}"</span>
                  </div>
                )}

                <div className="flex items-end space-x-2 max-w-[85%] md:max-w-[70%]">
                  {!isMe && (
                    <div className="w-7 h-7 rounded-xl bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-300 shrink-0">
                      {msg.senderName.charAt(0)}
                    </div>
                  )}

                  <div
                    className={`relative p-3.5 rounded-2xl text-xs leading-relaxed shadow-md transition-all ${
                      isMe
                        ? 'bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-br-sm'
                        : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-sm'
                    } ${msg.isDeleted ? 'italic text-slate-400 bg-slate-900/50' : ''}`}
                  >
                    {!isMe && (
                      <span className="block font-semibold text-[11px] text-emerald-400 mb-1">
                        {msg.senderName}
                      </span>
                    )}

                    <p className="whitespace-pre-wrap break-words">{msg.content}</p>

                    {/* Attachments */}
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="mt-2.5 space-y-1.5 pt-2 border-t border-white/20">
                        {msg.attachments.map((file) => (
                          <div
                            key={file.id}
                            className="flex items-center justify-between p-2 rounded-xl bg-black/30 border border-white/10 space-x-3 text-xs"
                          >
                            <div className="flex items-center space-x-2 min-w-0">
                              <FileText className="w-4 h-4 text-emerald-300 shrink-0" />
                              <div className="truncate">
                                <span className="font-medium text-slate-100 block truncate">
                                  {file.name}
                                </span>
                                <span className="text-[10px] text-slate-300 font-mono">
                                  {file.sizeFormatted}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center space-x-1 shrink-0">
                              <button
                                onClick={() => {
                                  setActivePreviewFile(file);
                                  setIsPreviewOpen(true);
                                }}
                                className="p-1 rounded text-slate-300 hover:text-white"
                                title="Preview"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => fileStorageService.downloadFile(file)}
                                className="p-1 rounded text-slate-300 hover:text-white"
                                title="Download"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Metadata footer */}
                    <div
                      className={`flex items-center justify-end space-x-1.5 text-[9.5px] mt-1.5 ${
                        isMe ? 'text-emerald-100/80' : 'text-slate-400'
                      }`}
                    >
                      {msg.isEdited && <span>(edited)</span>}
                      <span>
                        {new Date(msg.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                      {isMe && (
                        <span>
                          {msg.status === 'read' ? (
                            <CheckCheck className="w-3.5 h-3.5 text-cyan-200" />
                          ) : msg.status === 'delivered' ? (
                            <CheckCheck className="w-3.5 h-3.5 text-slate-300" />
                          ) : (
                            <Check className="w-3 h-3 text-slate-300" />
                          )}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions for message (Reply, Edit, Delete) */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center space-x-1 pb-1">
                    <button
                      onClick={() => setReplyingTo(msg)}
                      className="p-1 text-slate-400 hover:text-emerald-400"
                      title="Reply"
                    >
                      <Reply className="w-3.5 h-3.5" />
                    </button>
                    {isMe && !msg.isDeleted && (
                      <>
                        <button
                          onClick={() => {
                            setEditingMessage(msg);
                            setInputText(msg.content);
                          }}
                          className="p-1 text-slate-400 hover:text-cyan-400"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm('Delete this message?')) {
                              mentorshipService.deleteMessage(msg.id);
                            }
                          }}
                          className="p-1 text-slate-400 hover:text-rose-400"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Replying banner */}
      {replyingTo && (
        <div className="px-5 py-2 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-xs text-slate-300">
          <div className="flex items-center space-x-2 truncate">
            <Reply className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-slate-400">Replying to {replyingTo.senderName}:</span>
            <span className="italic truncate font-medium">"{replyingTo.content}"</span>
          </div>
          <button
            onClick={() => setReplyingTo(null)}
            className="text-slate-400 hover:text-white p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Editing banner */}
      {editingMessage && (
        <div className="px-5 py-2 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-xs text-cyan-300">
          <div className="flex items-center space-x-2">
            <Edit2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>Editing message</span>
          </div>
          <button
            onClick={() => {
              setEditingMessage(null);
              setInputText('');
            }}
            className="text-slate-400 hover:text-white p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Attached Files Staging */}
      {attachedFiles.length > 0 && (
        <div className="px-5 py-2 bg-slate-950/80 border-t border-slate-800 flex items-center space-x-2 overflow-x-auto">
          {attachedFiles.map((file, idx) => (
            <div
              key={idx}
              className="flex items-center space-x-2 px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-200"
            >
              <FileText className="w-3.5 h-3.5 text-emerald-400" />
              <span className="truncate max-w-[150px]">{file.name}</span>
              <button
                onClick={() => setAttachedFiles((prev) => prev.filter((_, i) => i !== idx))}
                className="text-slate-400 hover:text-rose-400"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Message Input Bar */}
      <form
        onSubmit={handleSendMessage}
        className="p-3.5 bg-slate-950/90 border-t border-emerald-500/20 flex items-center space-x-2.5 shrink-0"
      >
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileUpload}
          className="hidden"
          accept=".pdf,.docx,.doc,.txt,.png,.jpg,.jpeg,.zip"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-emerald-400 hover:border-emerald-500/40 transition-colors"
          title="Attach PDF, Document, or Image"
        >
          <Paperclip className={`w-4 h-4 ${isUploading ? 'animate-spin' : ''}`} />
        </button>

        <input
          type="text"
          placeholder={
            editingMessage ? 'Update your message...' : `Message ${partnerName}...`
          }
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:border-emerald-500 outline-none"
        />

        <button
          type="submit"
          disabled={!inputText.trim() && attachedFiles.length === 0}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold flex items-center space-x-1.5 shadow-lg shadow-emerald-950 disabled:opacity-40 transition-all"
        >
          <span>Send</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>

      {/* File Preview Modal */}
      <FilePreviewModal
        file={activePreviewFile}
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
      />
    </div>
  );
};
