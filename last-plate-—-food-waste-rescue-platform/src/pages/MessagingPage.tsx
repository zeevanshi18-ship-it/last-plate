import React, { useEffect, useState } from 'react';
import { Send, MapPin, ExternalLink, MessageSquare } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FoodImage } from '../components/FoodImage';

const QUICK_REPLIES = [
  'On my way for pickup now!',
  'Can I collect 15 minutes later within the window?',
  'Bringing reusable containers — where is the pickup counter?',
  'Thank you, food collected safely!',
];

export const MessagingPage: React.FC = () => {
  const {
    currentUser,
    conversations,
    activeConversationId,
    setActiveConversationId,
    sendMessage,
    markConversationRead,
    openListing,
    openAuthModal,
  } = useApp();

  const [draft, setDraft] = useState('');

  const userConversations = currentUser
    ? conversations.filter(
        (c) => currentUser.role === 'admin' || c.participantIds.includes(currentUser.id)
      )
    : [];

  const activeConv =
    userConversations.find((c) => c.id === activeConversationId) ?? userConversations[0] ?? null;

  useEffect(() => {
    if (activeConv && currentUser && activeConv.unreadBy.includes(currentUser.id)) {
      markConversationRead(activeConv.id);
    }
  }, [activeConv, currentUser, markConversationRead]);

  if (!currentUser) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <MessageSquare className="w-10 h-10 text-[#215C45] mx-auto" />
        <h1 className="font-display text-2xl font-bold text-[#16241E]">
          Sign in to coordinate pickups
        </h1>
        <p className="text-sm text-[#52635B]">
          Message food donors, NGOs, and recipients directly to confirm pickup times.
        </p>
        <button
          onClick={openAuthModal}
          className="px-5 py-2.5 bg-[#215C45] text-white text-sm font-semibold rounded-lg"
        >
          Sign In / Switch Demo Role
        </button>
      </div>
    );
  }

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv || !draft.trim()) return;
    sendMessage(activeConv.id, draft);
    setDraft('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#215C45]">Pickup Coordination</p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#16241E] mt-1">
          Messages
        </h1>
      </div>

      <div className="bg-white border border-[#E6E2D6] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[560px]">
        {/* Left: Conversation List */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#E6E2D6] divide-y divide-[#E6E2D6]">
          <div className="px-4 py-3 bg-[#FAF8F2] text-xs font-semibold text-[#52635B]">
            Active Threads ({userConversations.length})
          </div>
          {userConversations.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#52635B]">
              No conversations yet. Open any food listing and click “Contact Donor” to start
              coordinating pickup.
            </div>
          ) : (
            userConversations.map((conv) => {
              const otherParticipantId =
                conv.participantIds.find((id) => id !== currentUser.id) ?? conv.participantIds[0];
              const otherName = conv.participantNames[otherParticipantId] ?? 'Community Member';
              const lastMsg = conv.messages[conv.messages.length - 1];
              const hasUnread = conv.unreadBy.includes(currentUser.id);
              const isSelected = activeConv?.id === conv.id;

              return (
                <button
                  key={conv.id}
                  onClick={() => {
                    setActiveConversationId(conv.id);
                    markConversationRead(conv.id);
                  }}
                  className={`w-full text-left p-4 flex items-start gap-3 transition-colors ${
                    isSelected ? 'bg-[#C9E66B]/20' : 'hover:bg-[#FAF8F2]'
                  }`}
                >
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#EFECE3] shrink-0">
                    <FoodImage
                      src={conv.listingImage}
                      alt={conv.listingTitle}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#16241E] truncate">{otherName}</p>
                      {hasUnread && (
                        <span className="px-1.5 py-0.5 rounded bg-[#D96B38] text-white text-[10px] font-semibold">
                          Unread
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-medium text-[#215C45] truncate">
                      {conv.listingTitle} · {conv.listingLocation}
                    </p>
                    {lastMsg && (
                      <p className="text-xs text-[#52635B] truncate mt-1">{lastMsg.text}</p>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right: Chat Window */}
        <div className="lg:col-span-8 flex flex-col justify-between">
          {!activeConv ? (
            <div className="flex-1 flex items-center justify-center p-10 text-sm text-[#52635B]">
              Select a conversation to view messages.
            </div>
          ) : (
            <>
              {/* Attached Food Listing Header */}
              <div className="px-5 py-3.5 bg-[#FAF8F2] border-b border-[#E6E2D6] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                    <FoodImage
                      src={activeConv.listingImage}
                      alt={activeConv.listingTitle}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#16241E] truncate">
                      {activeConv.listingTitle}
                    </p>
                    <p className="text-xs text-[#52635B] flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#215C45]" />
                      {activeConv.listingLocation}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => openListing(activeConv.listingId)}
                  className="px-3 py-1.5 text-xs font-semibold text-[#215C45] bg-white border border-[#E6E2D6] rounded-lg hover:border-[#215C45] inline-flex items-center gap-1.5"
                >
                  View Listing
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Message Feed */}
              <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[380px]">
                {activeConv.messages.map((msg) => {
                  const isMine = msg.senderId === currentUser.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-xl px-4 py-2.5 text-sm ${
                          isMine
                            ? 'bg-[#215C45] text-white'
                            : 'bg-[#FAF8F2] border border-[#E6E2D6] text-[#16241E]'
                        }`}
                      >
                        <p className="leading-relaxed">{msg.text}</p>
                      </div>
                      <span className="text-[11px] text-[#52635B] mt-1 tabular-nums">
                        {msg.senderName} ·{' '}
                        {new Date(msg.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Quick Replies & Composer */}
              <div className="p-4 border-t border-[#E6E2D6] bg-[#FAF8F2] space-y-2.5">
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {QUICK_REPLIES.map((qr) => (
                    <button
                      key={qr}
                      type="button"
                      onClick={() => sendMessage(activeConv.id, qr)}
                      className="px-2.5 py-1 text-[11px] font-medium bg-white border border-[#E6E2D6] hover:border-[#215C45] rounded-md whitespace-nowrap shrink-0 text-[#16241E]"
                    >
                      {qr}
                    </button>
                  ))}
                </div>
                <form onSubmit={handleSend} className="flex gap-2">
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Write a message to coordinate pickup..."
                    className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-[#E6E2D6] rounded-lg focus:outline-none focus:border-[#215C45]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-[#215C45] hover:bg-[#184433] text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center gap-1.5"
                  >
                    <Send className="w-4 h-4" />
                    Send
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
