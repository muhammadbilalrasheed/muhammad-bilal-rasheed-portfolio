import React, { useEffect, useState } from 'react';
import {
  Mail,
  MailOpen,
  Search,
  Trash2,
  ExternalLink,
  CheckCircle2,
  Clock,
  Eye,
  Reply,
  X,
  Inbox,
  Calendar,
  Briefcase,
  DollarSign,
} from 'lucide-react';
import { ContactMessage } from '../types';
import {
  getContactMessages,
  updateContactMessageRead,
  updateContactMessageReplied,
  deleteContactMessage,
} from '../lib/firestore';
import ConfirmDeleteModal from '../components/admin/ConfirmDeleteModal';
import Toast, { ToastMessage } from '../components/admin/Toast';

interface AdminMessagesProps {
  onViewLiveSite: () => void;
  onUnreadCountChange?: (count: number) => void;
}

type MessageFilter = 'all' | 'unread' | 'read' | 'replied';

function isMessageRead(msg: ContactMessage): boolean {
  if (typeof msg.read === 'boolean') return msg.read;
  return msg.status === 'read' || msg.status === 'replied' || msg.status === 'archived';
}

function isMessageReplied(msg: ContactMessage): boolean {
  return Boolean(msg.replied || msg.status === 'replied');
}

function computeUnreadCount(items: ContactMessage[]): number {
  return items.filter((m) => !isMessageRead(m) || m.status === 'new').length;
}

function formatShortDate(value?: string | number | Date): string {
  if (!value) return 'Recent';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'Recent';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatFullDateTime(value?: string | number | Date): string {
  if (!value) return 'Unknown date';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return 'Unknown date';
  return parsed.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function getInitials(name?: string, email?: string): string {
  const source = (name || email || 'M').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.substring(0, 2).toUpperCase();
}

export default function AdminMessages({
  onViewLiveSite,
  onUnreadCountChange,
}: AdminMessagesProps) {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<MessageFilter>('all');

  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [messageToDelete, setMessageToDelete] = useState<ContactMessage | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const syncMessagesState = (items: ContactMessage[]) => {
    setMessages(items);
    onUnreadCountChange?.(computeUnreadCount(items));
    if (selectedMessage?.id) {
      const updatedSelected = items.find((m) => m.id === selectedMessage.id) || null;
      setSelectedMessage(updatedSelected);
    }
  };

  const loadMessages = async () => {
    setLoading(true);
    try {
      const items = await getContactMessages();
      syncMessagesState(items);
    } catch (err) {
      console.error('Failed to load contactMessages:', err);
      setToast({
        type: 'error',
        message: 'Failed to load messages from Firestore. Please check permissions.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, []);

  // Escape closes detail modal (unless confirm delete modal is open)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedMessage && !messageToDelete) {
        setSelectedMessage(null);
      }
    };
    if (selectedMessage) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (!messageToDelete) {
        document.body.style.overflow = '';
      }
    };
  }, [selectedMessage, messageToDelete]);

  const unreadCount = computeUnreadCount(messages);

  const filteredMessages = messages.filter((msg) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchName = (msg.name || '').toLowerCase().includes(q);
      const matchEmail = (msg.email || '').toLowerCase().includes(q);
      const matchText = (msg.message || '').toLowerCase().includes(q);
      const matchService = (msg.service || msg.services?.join(' ') || '').toLowerCase().includes(q);
      if (!matchName && !matchEmail && !matchText && !matchService) {
        return false;
      }
    }

    const read = isMessageRead(msg);
    const replied = isMessageReplied(msg);

    if (selectedFilter === 'unread' && read) return false;
    if (selectedFilter === 'read' && !read) return false;
    if (selectedFilter === 'replied' && !replied) return false;

    return true;
  });

  const handleToggleRead = async (msg: ContactMessage, nextRead?: boolean) => {
    if (!msg.id) return;
    const targetRead = typeof nextRead === 'boolean' ? nextRead : !isMessageRead(msg);
    const replied = isMessageReplied(msg);

    setUpdatingId(msg.id);
    try {
      await updateContactMessageRead(msg.id, targetRead, replied);
      const nextStatus: ContactMessage['status'] = targetRead
        ? replied
          ? 'replied'
          : 'read'
        : 'new';
      const nextItems: ContactMessage[] = messages.map((item) =>
        item.id === msg.id
          ? {
              ...item,
              read: targetRead,
              status: nextStatus,
              updatedAt: new Date().toISOString(),
            }
          : item
      );
      syncMessagesState(nextItems);
      setToast({
        type: 'success',
        message: targetRead
          ? `Marked message from ${msg.name} as read.`
          : `Marked message from ${msg.name} as unread.`,
      });
    } catch (err: unknown) {
      console.error('Error updating read status:', err);
      setToast({
        type: 'error',
        message:
          (err as { message?: string })?.message ||
          'Failed to update read status in Firestore.',
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleToggleReplied = async (msg: ContactMessage) => {
    if (!msg.id) return;
    const nextReplied = !isMessageReplied(msg);
    const currentRead = isMessageRead(msg);

    setUpdatingId(msg.id);
    try {
      await updateContactMessageReplied(msg.id, nextReplied, currentRead);
      const nextStatus: ContactMessage['status'] = nextReplied
        ? 'replied'
        : currentRead
        ? 'read'
        : 'new';
      const nextItems: ContactMessage[] = messages.map((item) =>
        item.id === msg.id
          ? {
              ...item,
              replied: nextReplied,
              repliedAt: nextReplied ? new Date().toISOString() : undefined,
              read: nextReplied ? true : currentRead,
              status: nextStatus,
              updatedAt: new Date().toISOString(),
            }
          : item
      );
      syncMessagesState(nextItems);
      setToast({
        type: 'success',
        message: nextReplied
          ? `Marked inquiry from ${msg.name} as replied.`
          : `Marked inquiry from ${msg.name} as reply pending.`,
      });
    } catch (err: unknown) {
      console.error('Error updating reply status:', err);
      setToast({
        type: 'error',
        message:
          (err as { message?: string })?.message ||
          'Failed to update reply status in Firestore.',
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!messageToDelete?.id) return;
    const deletedId = messageToDelete.id;
    const senderName = messageToDelete.name || 'this sender';

    setIsDeleting(true);
    try {
      await deleteContactMessage(deletedId);
      const nextItems = messages.filter((item) => item.id !== deletedId);
      if (selectedMessage?.id === deletedId) {
        setSelectedMessage(null);
      }
      setMessageToDelete(null);
      syncMessagesState(nextItems);
      setToast({
        type: 'success',
        message: `Deleted message from ${senderName}.`,
      });
    } catch (err: unknown) {
      console.error('Error deleting message:', err);
      setToast({
        type: 'error',
        message:
          (err as { message?: string })?.message ||
          'Failed to delete message from Firestore.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const renderReadBadge = (msg: ContactMessage) => {
    const read = isMessageRead(msg);
    if (!read) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-black text-[#C8F542]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#C8F542]" />
          Unread
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
        <MailOpen className="w-3 h-3" />
        Read
      </span>
    );
  };

  const renderReplyBadge = (msg: ContactMessage) => {
    const replied = isMessageReplied(msg);
    if (replied) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          Replied
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F4F4EE] text-slate-600 border border-slate-200/80">
        <Clock className="w-3 h-3 text-slate-500" />
        Pending
      </span>
    );
  };

  const hasActiveFilters = Boolean(searchQuery.trim()) || selectedFilter !== 'all';

  return (
    <div className="space-y-6 animate-fade-in">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
              Client{' '}
              <span className="font-italic-serif font-normal text-black text-3xl sm:text-4xl">
                Messages
              </span>
            </h2>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#C8F542] text-black shadow-2xs">
              {messages.length} Total
            </span>
            {unreadCount > 0 && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-black text-[#C8F542] shadow-2xs">
                {unreadCount} Unread
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
            Inquiries submitted from the public contact form synced to{' '}
            <code className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[11px] font-mono text-slate-800">
              contactMessages
            </code>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onViewLiveSite}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-800 hover:bg-slate-100 transition-colors shadow-2xs min-h-[44px]"
          >
            <span>View Live Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by sender name, email, or message..."
              className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-black min-h-[44px]"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl shrink-0 overflow-x-auto">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'unread', label: 'Unread' },
                { id: 'read', label: 'Read' },
                { id: 'replied', label: 'Replied' },
              ] as const
            ).map((filterOpt) => (
              <button
                key={filterOpt.id}
                type="button"
                onClick={() => setSelectedFilter(filterOpt.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all min-h-[36px] ${
                  selectedFilter === filterOpt.id
                    ? 'bg-white text-black shadow-xs font-black'
                    : 'text-slate-600 hover:text-black'
                }`}
              >
                {filterOpt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Messages Table / Mobile Cards */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-[#FAFAFA] text-[11px] font-black uppercase tracking-wider text-slate-500">
                <th className="py-4 px-6">Sender</th>
                <th className="py-4 px-4">Message</th>
                <th className="py-4 px-4">Read</th>
                <th className="py-4 px-4">Reply</th>
                <th className="py-4 px-4">Date</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [1, 2, 3].map((i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-200" />
                        <div className="space-y-1.5">
                          <div className="h-4 w-32 bg-slate-200 rounded" />
                          <div className="h-3 w-40 bg-slate-200 rounded" />
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-56 bg-slate-200 rounded" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-6 w-16 bg-slate-200 rounded-full" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-6 w-16 bg-slate-200 rounded-full" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-20 bg-slate-200 rounded" />
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="h-9 w-36 bg-slate-200 rounded-xl ml-auto" />
                    </td>
                  </tr>
                ))
              ) : filteredMessages.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 px-6 text-center text-slate-500">
                    <Inbox className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                    <p className="text-base font-bold text-slate-800">
                      {hasActiveFilters
                        ? 'No messages match your filter criteria'
                        : 'No messages yet — new contact form submissions will appear here'}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                      {hasActiveFilters
                        ? 'Try clearing your search query or switching back to All messages.'
                        : 'Visitors submitting inquiries from the Contact section will arrive here automatically as unread.'}
                    </p>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedFilter('all');
                        }}
                        className="mt-4 px-5 py-2.5 rounded-full bg-black text-white hover:bg-slate-900 text-xs font-bold transition-colors min-h-[44px]"
                      >
                        Reset Filters
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredMessages.map((msg, idx) => {
                  const read = isMessageRead(msg);
                  const replied = isMessageReplied(msg);
                  const busy = updatingId === msg.id;

                  return (
                    <tr
                      key={msg.id || idx}
                      className={`group transition-colors ${
                        !read ? 'bg-[#FCFDF7] hover:bg-[#F7FAE8]' : 'hover:bg-[#FAFAFA]'
                      }`}
                    >
                      <td className="py-4 px-6 max-w-[260px]">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-xs shrink-0 border ${
                              !read
                                ? 'bg-black text-[#C8F542] border-black'
                                : 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            {getInitials(msg.name, msg.email)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              {!read && (
                                <span
                                  className="w-2 h-2 rounded-full bg-[#C8F542] ring-2 ring-black/10 shrink-0"
                                  title="Unread message"
                                />
                              )}
                              <button
                                type="button"
                                onClick={() => setSelectedMessage(msg)}
                                className="font-bold text-sm text-slate-950 truncate hover:underline text-left"
                              >
                                {msg.name}
                              </button>
                            </div>
                            <p className="text-xs text-slate-500 truncate">{msg.email || '—'}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4 max-w-[300px]">
                        <button
                          type="button"
                          onClick={() => setSelectedMessage(msg)}
                          className="text-left w-full group/msg"
                        >
                          <p
                            className={`text-xs line-clamp-1 ${
                              !read
                                ? 'font-bold text-slate-950'
                                : 'font-medium text-slate-600'
                            } group-hover/msg:text-black`}
                          >
                            {msg.message || '(No message content)'}
                          </p>
                          {(msg.service || msg.budget) && (
                            <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                              {[msg.service, msg.budget].filter(Boolean).join(' • ')}
                            </p>
                          )}
                        </button>
                      </td>

                      <td className="py-4 px-4 whitespace-nowrap">{renderReadBadge(msg)}</td>

                      <td className="py-4 px-4 whitespace-nowrap">{renderReplyBadge(msg)}</td>

                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="text-xs font-medium text-slate-500">
                          {formatShortDate(msg.createdAt)}
                        </span>
                      </td>

                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedMessage(msg)}
                            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-black hover:text-white text-slate-800 text-xs font-bold transition-colors min-h-[44px] inline-flex items-center gap-1.5"
                            title="Open message details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Open</span>
                          </button>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleToggleRead(msg)}
                            className="p-2.5 rounded-xl border border-slate-200 bg-white hover:border-black text-slate-700 hover:text-black transition-colors min-h-[44px] min-w-[44px] inline-flex items-center justify-center disabled:opacity-50"
                            title={read ? 'Mark as unread' : 'Mark as read'}
                            aria-label={read ? `Mark ${msg.name} as unread` : `Mark ${msg.name} as read`}
                          >
                            {read ? <Mail className="w-4 h-4" /> : <MailOpen className="w-4 h-4" />}
                          </button>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleToggleReplied(msg)}
                            className={`p-2.5 rounded-xl border transition-colors min-h-[44px] min-w-[44px] inline-flex items-center justify-center disabled:opacity-50 ${
                              replied
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-black hover:text-black'
                            }`}
                            title={replied ? 'Mark reply pending' : 'Mark as replied'}
                            aria-label={replied ? `Mark ${msg.name} pending` : `Mark ${msg.name} replied`}
                          >
                            <Reply className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setMessageToDelete(msg)}
                            className="p-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 border border-red-200/80 transition-colors min-h-[44px] min-w-[44px] inline-flex items-center justify-center disabled:opacity-50"
                            title={`Delete message from ${msg.name}`}
                            aria-label={`Delete message from ${msg.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View (< md) */}
        <div className="md:hidden divide-y divide-slate-100">
          {loading ? (
            [1, 2].map((i) => (
              <div key={i} className="p-4 space-y-3 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-200" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-32 bg-slate-200 rounded" />
                    <div className="h-3 w-44 bg-slate-200 rounded" />
                  </div>
                </div>
                <div className="h-3 w-full bg-slate-200 rounded" />
              </div>
            ))
          ) : filteredMessages.length === 0 ? (
            <div className="p-8 text-center text-slate-500 space-y-3">
              <Inbox className="w-10 h-10 mx-auto text-slate-300" />
              <p className="text-sm font-bold text-slate-800">
                {hasActiveFilters
                  ? 'No messages match your filter criteria'
                  : 'No messages yet — new contact form submissions will appear here'}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedFilter('all');
                  }}
                  className="px-5 py-2.5 rounded-full bg-black text-white text-xs font-bold min-h-[44px]"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            filteredMessages.map((msg, idx) => {
              const read = isMessageRead(msg);
              const replied = isMessageReplied(msg);
              const busy = updatingId === msg.id;

              return (
                <div
                  key={msg.id || idx}
                  className={`p-4 space-y-3 ${!read ? 'bg-[#FCFDF7]' : ''}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-xs shrink-0 ${
                          !read
                            ? 'bg-black text-[#C8F542]'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {getInitials(msg.name, msg.email)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          {!read && (
                            <span className="w-2 h-2 rounded-full bg-[#C8F542] shrink-0" />
                          )}
                          <h4 className="font-bold text-sm text-slate-950 truncate">
                            {msg.name}
                          </h4>
                        </div>
                        <p className="text-xs text-slate-500 truncate">{msg.email}</p>
                      </div>
                    </div>
                    <span className="text-[11px] text-slate-400 font-medium shrink-0">
                      {formatShortDate(msg.createdAt)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 line-clamp-2 leading-relaxed">
                    {msg.message}
                  </p>

                  <div className="flex items-center flex-wrap gap-2">
                    {renderReadBadge(msg)}
                    {renderReplyBadge(msg)}
                    {msg.service && (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                        {msg.service}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setSelectedMessage(msg)}
                      className="px-3 py-2 rounded-xl bg-black text-white text-xs font-bold min-h-[44px] flex items-center justify-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Open</span>
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleToggleRead(msg)}
                      className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-800 text-xs font-bold min-h-[44px] flex items-center justify-center gap-1.5"
                    >
                      {read ? <Mail className="w-3.5 h-3.5" /> : <MailOpen className="w-3.5 h-3.5" />}
                      <span>{read ? 'Mark Unread' : 'Mark Read'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleToggleReplied(msg)}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold min-h-[44px] flex items-center justify-center gap-1.5 ${
                        replied
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-white border-slate-200 text-slate-800'
                      }`}
                    >
                      <Reply className="w-3.5 h-3.5" />
                      <span>{replied ? 'Replied' : 'Mark Replied'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setMessageToDelete(msg)}
                      className="px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold min-h-[44px] flex items-center justify-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Count Summary */}
        <div className="p-4 sm:p-5 bg-[#FAFAFA] border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <span className="font-medium">
            Showing <strong className="text-black">{filteredMessages.length}</strong> of{' '}
            <strong className="text-black">{messages.length}</strong>{' '}
            {messages.length === 1 ? 'message' : 'messages'} in Firestore database{' '}
            <code className="text-slate-700 font-mono">default</code>
          </span>
          <span className="text-[11px] text-slate-400">
            Unread inquiries: {unreadCount}
          </span>
        </div>
      </div>

      {/* Message Detail Modal */}
      {selectedMessage && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setSelectedMessage(null)}
          />

          <div className="relative w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-2xl z-10 animate-fade-in max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-full bg-black text-[#C8F542] flex items-center justify-center font-black text-sm shrink-0">
                  {getInitials(selectedMessage.name, selectedMessage.email)}
                </div>
                <div className="min-w-0">
                  <h3 className="text-xl font-black text-slate-950 tracking-tight truncate">
                    {selectedMessage.name}
                  </h3>
                  <a
                    href={`mailto:${selectedMessage.email}`}
                    className="text-xs font-semibold text-slate-600 hover:text-black underline underline-offset-2 break-all"
                  >
                    {selectedMessage.email}
                  </a>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-black hover:bg-slate-100 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0"
                aria-label="Close message details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Metadata & Status Badges */}
            <div className="py-4 flex flex-wrap items-center gap-2 border-b border-slate-100">
              {renderReadBadge(selectedMessage)}
              {renderReplyBadge(selectedMessage)}

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium bg-[#F4F4EE] text-slate-700">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                {formatFullDateTime(selectedMessage.createdAt)}
              </span>

              {selectedMessage.service && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-800">
                  <Briefcase className="w-3.5 h-3.5 text-slate-500" />
                  {selectedMessage.service}
                </span>
              )}

              {selectedMessage.budget && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#C8F542]/40 text-black">
                  <DollarSign className="w-3.5 h-3.5" />
                  {selectedMessage.budget}
                </span>
              )}
            </div>

            {/* Full Message Body */}
            <div className="py-5">
              <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 block mb-2">
                Inquiry Details
              </span>
              <div className="p-4 sm:p-5 rounded-2xl bg-[#F9F9F5] border border-slate-200/80 text-sm text-slate-800 leading-relaxed whitespace-pre-wrap break-words">
                {selectedMessage.message || '(No message text provided.)'}
              </div>
            </div>

            {/* Action Footer */}
            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={updatingId === selectedMessage.id}
                onClick={() => setMessageToDelete(selectedMessage)}
                className="px-4 py-2.5 rounded-full bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold transition-colors min-h-[44px] inline-flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={updatingId === selectedMessage.id}
                  onClick={() => handleToggleRead(selectedMessage)}
                  className="px-4 py-2.5 rounded-full bg-white border border-slate-200 hover:border-black text-slate-800 text-xs font-bold transition-colors min-h-[44px] inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  {isMessageRead(selectedMessage) ? (
                    <>
                      <Mail className="w-3.5 h-3.5" />
                      <span>Mark Unread</span>
                    </>
                  ) : (
                    <>
                      <MailOpen className="w-3.5 h-3.5" />
                      <span>Mark Read</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={updatingId === selectedMessage.id}
                  onClick={() => handleToggleReplied(selectedMessage)}
                  className={`px-4 py-2.5 rounded-full text-xs font-bold transition-colors min-h-[44px] inline-flex items-center gap-1.5 disabled:opacity-50 ${
                    isMessageReplied(selectedMessage)
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                      : 'bg-[#C8F542] text-black hover:bg-[#b8e632]'
                  }`}
                >
                  <Reply className="w-3.5 h-3.5" />
                  <span>
                    {isMessageReplied(selectedMessage) ? 'Replied' : 'Mark Replied'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedMessage(null)}
                  className="px-5 py-2.5 rounded-full bg-black text-white hover:bg-slate-900 text-xs font-bold transition-colors min-h-[44px]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      <ConfirmDeleteModal
        isOpen={Boolean(messageToDelete)}
        title="Delete Message"
        itemName={messageToDelete?.name}
        confirmLabel="Delete Message"
        message={`Are you sure you want to delete the message from ${messageToDelete?.name || 'this sender'}? This action will permanently remove it from Firestore and cannot be undone.`}
        isDeleting={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setMessageToDelete(null)}
      />
    </div>
  );
}
