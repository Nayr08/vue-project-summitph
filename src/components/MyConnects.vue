<!-- @ts-nocheck -->
<template>
    <div class="connects-container">
        <!-- Notification Modal -->
        <div v-if="notification.show" class="notification-modal" :class="`notification-${notification.type}`">
            <div class="notification-content">
                <p>{{ notification.message }}</p>
                <button @click="notification.show = false" class="notification-close">✕</button>
            </div>
        </div>

        <div class="connects-header">
            <div class="header-left">
                <button @click="$router.push({ name: 'home' })" class="back-btn-header" title="Back to Globe Viewer">
                    <i class="ph ph-arrow-left"></i>
                </button>
                <h2>My Connects</h2>
            </div>
            <div class="header-tabs">
                <button @click="activeTab = 'threads'" :class="{ active: activeTab === 'threads' }" class="tab-btn">
                    <i class="ph ph-chats-circle"></i> Threads
                </button>
                <button @click="activeTab = 'friends'" :class="{ active: activeTab === 'friends' }" class="tab-btn">
                    <i class="ph ph-users"></i> Friends
                </button>
                <button @click="activeTab = 'messages'" :class="{ active: activeTab === 'messages' }" class="tab-btn">
                    <i class="ph ph-envelope"></i> Messages
                    <span v-if="unreadMessageCount > 0" class="badge-unread">{{ unreadMessageCount }}</span>
                </button>
                <button @click="activeTab = 'profile'" :class="{ active: activeTab === 'profile' }" class="tab-btn">
                    <i class="ph ph-user-circle"></i> Profile
                </button>
                <button @click="activeTab = 'support'" :class="{ active: activeTab === 'support' }" class="tab-btn">
                    <i class="ph ph-headphones"></i> Support
                </button>
            </div>
        </div>

        <!-- Threads Tab -->
        <section v-if="activeTab === 'threads'" class="threads-section">
            <div class="threads-controls">
                <button @click="showCreateThreadModal = true" class="btn-create-thread">
                    <i class="ph ph-plus"></i> Create Thread
                </button>
                <div class="filter-buttons">
                    <button @click="selectedCategory = 'general'"
                        :class="{ active: selectedCategory === 'general' }">General</button>
                    <button @click="selectedCategory = 'tips'"
                        :class="{ active: selectedCategory === 'tips' }">Tips</button>
                    <button @click="selectedCategory = 'events'"
                        :class="{ active: selectedCategory === 'events' }">Events</button>
                    <button @click="selectedCategory = 'support'"
                        :class="{ active: selectedCategory === 'support' }">Support</button>
                </div>
            </div>

            <div class="threads-list">
                <div v-if="filteredThreads.length === 0" class="empty-state">
                    <p>No threads found in this category</p>
                </div>
                <div v-for="thread in filteredThreads" :key="thread.id" class="thread-card"
                    @click="selectThread(thread)">
                    <div class="thread-header">
                        <h3>{{ thread.title }}</h3>
                        <span v-if="thread.is_pinned" class="badge-pinned"><i class="ph ph-pushpin"></i> Pinned</span>
                    </div>
                    <p class="thread-description">{{ truncateText(thread.description, 100) }}</p>
                    <div class="thread-meta">
                        <span class="category-badge" :class="`cat-${thread.category}`">{{ thread.category }}</span>
                        <span v-if="thread.mountain_id" class="mountain-tag">📍 Mountain</span>
                        <span class="reply-count"><i class="ph ph-chat"></i> {{ thread.reply_count }} replies</span>
                        <span class="created-by">by {{ truncateEmail(thread.creator_email) }}</span>
                        <span class="created-at">{{ formatDate(thread.created_at) }}</span>
                    </div>
                </div>
            </div>
        </section>

        <!-- Friends Tab -->
        <section v-if="activeTab === 'friends'" class="friends-section">
            <div class="friends-controls">
                <button @click="showSearchFriendModal = true" class="btn-add-friend">
                    <i class="ph ph-plus-circle"></i> Add Friend
                </button>
            </div>

            <div class="friends-grid">
                <!-- Pending Requests -->
                <div v-if="pendingRequests.length > 0" class="friends-category">
                    <h3>Friend Requests ({{ pendingRequests.length }})</h3>
                    <div class="friends-list">
                        <div v-for="request in pendingRequests" :key="request.id" class="friend-card pending">
                            <div class="friend-avatar">{{ getInitials(request.sender_email) }}</div>
                            <div class="friend-info">
                                <h4>{{ request.sender_email.split('@')[0] }}</h4>
                                <p class="friend-email">{{ request.sender_email }}</p>
                            </div>
                            <div class="friend-actions">
                                <button @click.stop="acceptFriendRequest(request.id)" class="btn-accept" title="Accept">
                                    <i class="ph ph-check"></i>
                                </button>
                                <button @click.stop="rejectFriendRequest(request.id)" class="btn-reject" title="Reject">
                                    <i class="ph ph-x"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Accepted Friends -->
                <div v-if="acceptedFriends.length > 0" class="friends-category">
                    <h3>Friends ({{ acceptedFriends.length }})</h3>
                    <div class="friends-list">
                        <div v-for="friend in acceptedFriends" :key="friend.id" class="friend-card"
                            @click="viewFriendProfile(friend)" style="cursor: pointer;">
                            <div class="friend-avatar">{{ getInitials(getFriendEmail(friend)) }}</div>
                            <div class="friend-info">
                                <h4>{{ getFriendEmail(friend).split('@')[0] }}</h4>
                                <p class="friend-email">{{ getFriendEmail(friend) }}</p>
                            </div>
                            <div class="friend-actions">
                                <button @click.stop="messageThisFriend(getFriendEmail(friend))" class="btn-message"
                                    title="Message">
                                    <i class="ph ph-chat"></i>
                                </button>
                                <button @click.stop="removeFriend(friend.id)" class="btn-remove" title="Remove">
                                    <i class="ph ph-trash"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div v-if="pendingRequests.length === 0 && acceptedFriends.length === 0" class="empty-state">
                    <p>No friends yet. Click "Add Friend" to get started!</p>
                </div>
            </div>
        </section>

        <!-- Thread Detail Modal -->
        <transition name="fade">
            <div v-if="selectedThread" class="modal-overlay" @click="selectedThread = null">
                <div class="thread-detail-modal" @click.stop>
                    <button class="close-btn" @click="selectedThread = null">✕</button>
                    <div class="thread-detail-header">
                        <h2>{{ selectedThread.title }}</h2>
                        <div class="thread-detail-meta">
                            <span class="category-badge" :class="`cat-${selectedThread.category}`">{{
                                selectedThread.category }}</span>
                            <span>by {{ selectedThread.creator_email }}</span>
                            <span>{{ formatDate(selectedThread.created_at) }}</span>
                        </div>
                    </div>

                    <div class="thread-detail-body">
                        <p>{{ selectedThread.description }}</p>
                    </div>

                    <div class="thread-replies">
                        <h3>Replies ({{ threadReplies.length }})</h3>
                        <div v-if="threadReplies.length === 0" class="no-replies">
                            <p>No replies yet. Be the first to reply!</p>
                        </div>
                        <div v-for="reply in threadReplies" :key="reply.id" class="reply-card">
                            <div class="reply-header">
                                <strong>{{ reply.author_email }}</strong>
                                <span class="reply-date">{{ formatDate(reply.created_at) }}</span>
                            </div>
                            <p class="reply-content">{{ reply.content }}</p>
                        </div>
                    </div>

                    <div class="reply-input-section">
                        <textarea v-model="newReplyText" placeholder="Add your reply..."
                            class="reply-textarea"></textarea>
                        <div class="reply-actions">
                            <button @click="submitReply" class="btn-submit-reply" :disabled="!newReplyText.trim()">
                                Post Reply
                            </button>
                            <button v-if="selectedThread.creator_email === userEmail"
                                @click="deleteThread(selectedThread.id)" class="btn-delete-thread">
                                <i class="ph ph-trash"></i> Delete Thread
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </transition>

        <!-- Create Thread Modal -->
        <transition name="fade">
            <div v-if="showCreateThreadModal" class="modal-overlay" @click="showCreateThreadModal = false">
                <div class="create-thread-modal" @click.stop>
                    <button class="close-btn" @click="showCreateThreadModal = false">✕</button>
                    <h2>Create New Thread</h2>

                    <div class="form-group">
                        <label>Title</label>
                        <input v-model="newThread.title" type="text" placeholder="Thread title" class="form-input" />
                    </div>

                    <div class="form-group">
                        <label>Description</label>
                        <textarea v-model="newThread.description" placeholder="Describe your thread..."
                            class="form-textarea"></textarea>
                    </div>

                    <div class="form-group">
                        <label>Category</label>
                        <select v-model="newThread.category" class="form-select">
                            <option value="general">General Discussion</option>
                            <option value="tips">Tips & Advice</option>
                            <option value="events">Events</option>
                            <option value="support">Support & Questions</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label>Related Mountain (Optional)</label>
                        <select v-model="newThread.mountain_id" class="form-select">
                            <option :value="null">No specific mountain</option>
                            <option v-for="mountain in mountains" :key="mountain.id" :value="mountain.id">
                                {{ mountain.name }}
                            </option>
                        </select>
                    </div>

                    <div class="modal-actions">
                        <button @click="createThread" class="btn-create"
                            :disabled="!newThread.title || !newThread.description">
                            Create Thread
                        </button>
                        <button @click="showCreateThreadModal = false" class="btn-cancel">Cancel</button>
                    </div>
                </div>
            </div>
        </transition>

        <!-- Search Friend Modal -->
        <transition name="fade">
            <div v-if="showSearchFriendModal" class="modal-overlay" @click="showSearchFriendModal = false">
                <div class="search-friend-modal" @click.stop>
                    <button class="close-btn" @click="showSearchFriendModal = false">✕</button>
                    <h2>Add Friend</h2>

                    <div class="form-group">
                        <label>Search by Email</label>
                        <input v-model="searchFriendEmail" type="text" placeholder="Enter hiker email"
                            class="form-input" @keyup.enter="searchFriend" />
                    </div>

                    <div v-if="searchResults.length > 0" class="search-results">
                        <h3>Results</h3>
                        <div v-for="user in searchResults" :key="user.email" class="search-result-item">
                            <div class="result-avatar">{{ getInitials(user.email) }}</div>
                            <div class="result-info">
                                <h4>{{ user.email.split('@')[0] }}</h4>
                                <p>{{ user.email }}</p>
                            </div>
                            <button @click="sendFriendRequest(user.email)" class="btn-add"
                                :disabled="isAlreadyFriend(user.email)">
                                {{ isAlreadyFriend(user.email) ? 'Friends' : 'Add' }}
                            </button>
                        </div>
                    </div>

                    <div v-if="searchAttempted && searchResults.length === 0" class="no-results">
                        <p>No users found with that email</p>
                    </div>

                    <div class="modal-actions">
                        <button @click="searchFriend" class="btn-search">Search</button>
                        <button @click="showSearchFriendModal = false" class="btn-cancel">Close</button>
                    </div>
                </div>
            </div>
        </transition>

        <!-- Messages Tab -->
        <section v-if="activeTab === 'messages'" class="messages-section">
            <div class="messages-layout">
                <!-- Conversations List -->
                <div class="conversations-panel">
                    <h3>Messages</h3>
                    <div class="conversations-list">
                        <div v-if="conversations.length === 0" class="empty-state">
                            <p>No messages yet</p>
                        </div>
                        <div v-for="conv in conversations" :key="conv.email" class="conversation-item"
                            :class="{ active: selectedConversation === conv.email }"
                            @click="selectConversation(conv.email)">
                            <div class="conv-avatar">{{ getInitials(conv.email) }}</div>
                            <div class="conv-info">
                                <h4>{{ conv.email.split('@')[0] }}</h4>
                                <p>{{ truncateText(conv.lastMessage, 30) }}</p>
                            </div>
                            <span v-if="conv.unread > 0" class="unread-badge">{{ conv.unread }}</span>
                        </div>
                    </div>
                </div>

                <!-- Chat Area -->
                <div class="chat-panel">
                    <div v-if="selectedConversation" class="chat-header">
                        <h3>{{ selectedConversation.split('@')[0] }}</h3>
                        <p>{{ selectedConversation }}</p>
                    </div>

                    <div v-if="selectedConversation" class="chat-messages">
                        <div v-for="msg in currentMessages" :key="msg.id" class="message"
                            :class="{ sent: msg.sender_email === userEmail }">
                            <p>{{ msg.content }}</p>
                            <span class="msg-time">{{ formatTime(msg.created_at) }}</span>
                        </div>
                    </div>

                    <div v-if="selectedConversation" class="chat-input-area">
                        <textarea v-model="messageInput" placeholder="Type your message..." class="msg-textarea"
                            @keyup.enter="sendMessage"></textarea>
                        <button @click="sendMessage" class="btn-send" :disabled="!messageInput.trim()">
                            <i class="ph ph-paper-plane"></i> Send
                        </button>
                    </div>

                    <div v-if="!selectedConversation" class="no-chat">
                        <p>Select a conversation to start messaging</p>
                    </div>
                </div>
            </div>
        </section>

        <!-- Profile Tab -->
        <section v-if="activeTab === 'profile'" class="profile-section">
            <div class="profile-card">
                <div class="profile-header">
                    <div class="profile-avatar-large">{{ getInitials(userEmail) }}</div>
                    <div class="profile-name">
                        <h2>{{ userEmail.split('@')[0] }}</h2>
                        <p>{{ userEmail }}</p>
                    </div>
                    <button @click="editingProfile = true" class="btn-edit-profile">
                        <i class="ph ph-pencil"></i> Edit Profile
                    </button>
                </div>

                <div class="profile-stats">
                    <div class="stat">
                        <div class="stat-value">{{ userProfile.total_hikes }}</div>
                        <div class="stat-label">Hikes</div>
                    </div>
                    <div class="stat">
                        <div class="stat-value">{{ userProfile.total_mountains }}</div>
                        <div class="stat-label">Mountains</div>
                    </div>
                    <div class="stat">
                        <div class="stat-value">{{ acceptedFriends.length }}</div>
                        <div class="stat-label">Friends</div>
                    </div>
                </div>

                <div class="profile-info">
                    <h3>Hiking Level</h3>
                    <p class="hiking-level" :class="`level-${userProfile.hiking_level}`">
                        {{ userProfile.hiking_level ? userProfile.hiking_level.charAt(0).toUpperCase() +
                            userProfile.hiking_level.slice(1) : 'Not Set' }}
                    </p>

                    <h3>Bio</h3>
                    <p>{{ userProfile.bio || 'No bio yet' }}</p>

                    <h3>Favorite Mountain</h3>
                    <p>{{ userProfile.favorite_mountain_name || 'Not set' }}</p>
                </div>
            </div>

            <!-- Edit Profile Modal -->
            <transition name="fade">
                <div v-if="editingProfile" class="modal-overlay" @click="editingProfile = false">
                    <div class="edit-profile-modal" @click.stop>
                        <button class="close-btn" @click="editingProfile = false">✕</button>
                        <h2>Edit Profile</h2>

                        <div class="form-group">
                            <label>Bio</label>
                            <textarea v-model="profileForm.bio" placeholder="Tell others about yourself..."
                                class="form-textarea"></textarea>
                        </div>

                        <div class="form-group">
                            <label>Hiking Level</label>
                            <select v-model="profileForm.hiking_level" class="form-select">
                                <option value="beginner">Beginner</option>
                                <option value="intermediate">Intermediate</option>
                                <option value="advanced">Advanced</option>
                                <option value="expert">Expert</option>
                            </select>
                        </div>

                        <div class="form-group">
                            <label>Favorite Mountain</label>
                            <select v-model="profileForm.favorite_mountain_id" class="form-select">
                                <option :value="null">Select a mountain...</option>
                                <option v-for="mountain in mountains" :key="mountain.id" :value="mountain.id">
                                    {{ mountain.name }}
                                </option>
                            </select>
                        </div>

                        <div class="modal-actions">
                            <button @click="updateProfile" class="btn-save">Save Changes</button>
                            <button @click="editingProfile = false" class="btn-cancel">Cancel</button>
                        </div>
                    </div>
                </div>
            </transition>
        </section>

        <!-- Support Tab -->
        <section v-if="activeTab === 'support'" class="support-section">
            <div class="support-container">
                <div class="support-controls">
                    <button @click="showSupportModal = true" class="btn-new-ticket">
                        <i class="ph ph-plus"></i> Create Support Ticket
                    </button>
                </div>

                <div class="support-tickets">
                    <h3>Your Support Tickets</h3>
                    <div v-if="supportTickets.length === 0" class="empty-state">
                        <p>No support tickets yet</p>
                    </div>
                    <div v-for="ticket in supportTickets" :key="ticket.id" class="ticket-card"
                        @click="selectTicket(ticket)">
                        <div class="ticket-header">
                            <h4>{{ ticket.subject }}</h4>
                            <span class="status-badge" :class="`status-${ticket.status}`">{{ ticket.status }}</span>
                        </div>
                        <p class="ticket-message">{{ truncateText(ticket.message, 80) }}</p>
                        <div class="ticket-meta">
                            <span class="category-tag" :class="`cat-${ticket.category}`">{{ ticket.category }}</span>
                            <span>{{ formatDate(ticket.created_at) }}</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Support Ticket Detail Modal -->
            <transition name="fade">
                <div v-if="selectedTicket" class="modal-overlay" @click="selectedTicket = null">
                    <div class="ticket-detail-modal" @click.stop>
                        <button class="close-btn" @click="selectedTicket = null">✕</button>
                        <div class="ticket-detail-header">
                            <h2>{{ selectedTicket.subject }}</h2>
                            <span class="status-badge" :class="`status-${selectedTicket.status}`">{{
                                selectedTicket.status }}</span>
                        </div>

                        <div class="ticket-details">
                            <div class="detail-row">
                                <span class="label">Category:</span>
                                <span class="category-tag" :class="`cat-${selectedTicket.category}`">{{
                                    selectedTicket.category }}</span>
                            </div>
                            <div class="detail-row">
                                <span class="label">Created:</span>
                                <span>{{ formatTicketDate(selectedTicket.created_at) }}</span>
                            </div>
                            <div v-if="selectedTicket.resolved_at" class="detail-row">
                                <span class="label">Resolved:</span>
                                <span>{{ formatTicketDate(selectedTicket.resolved_at) }}</span>
                            </div>
                        </div>

                        <div class="ticket-message-section">
                            <h3>Your Message</h3>
                            <p>{{ selectedTicket.message }}</p>
                        </div>

                        <div v-if="selectedTicket.admin_reply" class="admin-reply-section">
                            <h3>Admin Response</h3>
                            <p>{{ selectedTicket.admin_reply }}</p>
                            <span class="reply-date">{{ formatTicketDate(selectedTicket.admin_reply_at) }}</span>
                        </div>

                        <div v-if="selectedTicket.status === 'open'" class="ticket-actions">
                            <button @click="closeTicket(selectedTicket.id)" class="btn-close-ticket">Mark as
                                Resolved</button>
                        </div>
                    </div>
                </div>
            </transition>

            <!-- Create Support Ticket Modal -->
            <transition name="fade">
                <div v-if="showSupportModal" class="modal-overlay" @click="showSupportModal = false">
                    <div class="create-ticket-modal" @click.stop>
                        <button class="close-btn" @click="showSupportModal = false">✕</button>
                        <h2>Create Support Ticket</h2>

                        <div class="form-group">
                            <label>Category</label>
                            <select v-model="newTicket.category" class="form-select">
                                <option value="booking">Booking Issue</option>
                                <option value="payment">Payment Issue</option>
                                <option value="technical">Technical Problem</option>
                                <option value="feedback">Feedback</option>
                                <option value="general">General Inquiry</option>
                            </select>
                        </div>

                        <div class="form-group">
                            <label>Subject</label>
                            <input v-model="newTicket.subject" type="text" placeholder="Brief subject"
                                class="form-input" />
                        </div>

                        <div class="form-group">
                            <label>Description</label>
                            <textarea v-model="newTicket.message" placeholder="Describe your issue..."
                                class="form-textarea"></textarea>
                        </div>

                        <div class="modal-actions">
                            <button @click="submitSupportTicket" class="btn-submit"
                                :disabled="!newTicket.subject || !newTicket.message">
                                Submit Ticket
                            </button>
                            <button @click="showSupportModal = false" class="btn-cancel">Cancel</button>
                        </div>
                    </div>
                </div>
            </transition>
        </section>
    </div>

    <!-- Friend Profile Modal (Global) -->
    <transition name="fade">
        <div v-if="showFriendProfile && selectedFriendProfile" class="modal-overlay" @click="showFriendProfile = false">
            <div class="friend-profile-modal" @click.stop>
                <button class="close-btn" @click="showFriendProfile = false">✕</button>
                <div class="friend-profile-content">
                    <div class="friend-profile-header">
                        <div class="friend-profile-avatar">{{ getInitials(selectedFriendProfile.email) }}</div>
                        <div class="friend-profile-info">
                            <h2>{{ selectedFriendProfile.email.split('@')[0] }}</h2>
                            <p>{{ selectedFriendProfile.email }}</p>
                        </div>
                    </div>

                    <div class="friend-profile-stats">
                        <div class="stat">
                            <div class="stat-value">{{ selectedFriendProfile.total_hikes || 0 }}</div>
                            <div class="stat-label">Hikes</div>
                        </div>
                        <div class="stat">
                            <div class="stat-value">{{ selectedFriendProfile.total_mountains || 0 }}</div>
                            <div class="stat-label">Mountains</div>
                        </div>
                    </div>

                    <div class="friend-profile-details">
                        <h3>Hiking Level</h3>
                        <p class="hiking-level" :class="`level-${selectedFriendProfile.hiking_level || 'beginner'}`">
                            {{ selectedFriendProfile.hiking_level ?
                                selectedFriendProfile.hiking_level.charAt(0).toUpperCase() +
                                selectedFriendProfile.hiking_level.slice(1) : 'Not Set' }}
                        </p>

                        <h3>Bio</h3>
                        <p>{{ selectedFriendProfile.bio || 'No bio yet' }}</p>

                        <h3>Favorite Mountain</h3>
                        <p>{{ selectedFriendProfile.favorite_mountain_name || 'Not set' }}</p>
                    </div>

                    <div class="friend-profile-actions">
                        <button @click="messageThisFriend(selectedFriendProfile.email)" class="btn-message">
                            <i class="ph ph-envelope"></i> Message
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </transition>
</template>

<script lang="ts">
// @ts-nocheck
import { defineComponent } from 'vue'
import type { DefineComponent } from 'vue'
import { supabase } from '../lib/supabase'
import { useAuthStore } from '../stores/auth'

export default defineComponent({
    name: 'MyConnects',
    data() {
        return {
            authStore: useAuthStore(),
            activeTab: 'threads' as string,
            selectedCategory: 'general' as string,
            threads: [] as any[],
            threadReplies: [] as any[],
            friendships: [] as any[],
            mountains: [] as any[],
            selectedThread: null as any,
            showCreateThreadModal: false as boolean,
            showSearchFriendModal: false as boolean,
            newThread: {
                title: '',
                description: '',
                category: 'general',
                mountain_id: null
            } as any,
            newReplyText: '' as string,
            searchFriendEmail: '' as string,
            searchResults: [] as any[],
            searchAttempted: false as boolean,
            userEmail: localStorage.getItem('userEmail') || '',
            // Phase 2 - Messages
            conversations: [] as any[],
            selectedConversation: null as string | null,
            messageInput: '' as string,
            directMessages: [] as any[],
            unreadMessageCount: 0 as number,
            // Phase 2 - Profile
            userProfile: {
                bio: '',
                hiking_level: 'beginner',
                total_hikes: 0,
                total_mountains: 0,
                favorite_mountain_id: null,
                favorite_mountain_name: ''
            } as any,
            profileForm: {
                bio: '',
                hiking_level: 'beginner',
                favorite_mountain_id: null as any
            } as any,
            editingProfile: false as boolean,
            // Phase 2 - Support
            supportTickets: [] as any[],
            selectedTicket: null as any,
            showSupportModal: false as boolean,
            newTicket: {
                category: 'general',
                subject: '',
                message: ''
            } as any,
            // Friend Profile
            selectedFriendProfile: null as any,
            showFriendProfile: false as boolean,
            // Notifications
            notification: {
                show: false,
                message: '',
                type: 'success'
            } as any
        }
    },
    computed: {
        filteredThreads() {
            return this.threads.filter(t => t.category === this.selectedCategory)
        },
        pendingRequests() {
            return this.friendships.filter(f => f.status === 'pending' && f.receiver_email === this.userEmail)
        },
        acceptedFriends() {
            return this.friendships.filter(f => f.status === 'accepted')
        },
        currentMessages() {
            if (!this.selectedConversation) return []
            return this.directMessages.filter(m =>
                (m.sender_email === this.userEmail && m.receiver_email === this.selectedConversation) ||
                (m.sender_email === this.selectedConversation && m.receiver_email === this.userEmail)
            )
        }
    },
    methods: {
        async loadThreads() {
            try {
                const { data, error } = await supabase
                    .from('threads')
                    .select('*')
                    .eq('is_closed', false)
                    .order('is_pinned', { ascending: false })
                    .order('created_at', { ascending: false, nullsFirst: false })

                if (error) throw error
                this.threads = data || []
                console.log('Threads loaded:', this.threads)
            } catch (error) {
                console.error('Error loading threads:', error)
            }
        },

        async loadFriendships() {
            try {
                const { data, error } = await supabase
                    .from('friendships')
                    .select('*')
                    .or(`sender_email.eq.${this.userEmail},receiver_email.eq.${this.userEmail}`)
                    .neq('status', 'blocked')

                if (error) throw error
                this.friendships = data || []
                console.log('Friendships loaded:', this.friendships)
            } catch (error) {
                console.error('Error loading friendships:', error)
            }
        },

        async loadMountains() {
            try {
                const { data, error } = await supabase
                    .from('mountains')
                    .select('id, name')
                    .order('name')

                if (error) throw error
                this.mountains = data || []
            } catch (error) {
                console.error('Error loading mountains:', error)
            }
        },

        showNotification(message: string, type = 'success') {
            this.notification = {
                show: true,
                message,
                type
            }
            // Auto-hide after 3 seconds
            setTimeout(() => {
                this.notification.show = false
            }, 3000)
        },

        async selectThread(thread) {
            this.selectedThread = thread
            await this.loadThreadReplies(thread.id)
        },

        async loadThreadReplies(threadId) {
            try {
                const { data, error } = await supabase
                    .from('thread_replies')
                    .select('*')
                    .eq('thread_id', threadId)
                    .order('created_at')

                if (error) throw error
                this.threadReplies = data || []
            } catch (error) {
                console.error('Error loading replies:', error)
            }
        },

        async createThread() {
            if (!this.newThread.title || !this.newThread.description) {
                this.showNotification('Please fill in title and description', 'error')
                return
            }

            try {
                const { data, error } = await supabase
                    .from('threads')
                    .insert([{
                        creator_email: this.userEmail,
                        title: this.newThread.title,
                        description: this.newThread.description,
                        category: this.newThread.category,
                        mountain_id: this.newThread.mountain_id,
                        created_at: new Date().toISOString()
                    }])
                    .select()

                if (error) throw error

                this.showNotification('Thread created successfully!', 'success')
                this.showCreateThreadModal = false
                this.newThread = {
                    title: '',
                    description: '',
                    category: 'general',
                    mountain_id: null
                }
                await this.loadThreads()
            } catch (error) {
                console.error('Error creating thread:', error)
                this.showNotification('Failed to create thread', 'error')
            }
        },

        async deleteThread(threadId) {
            // Check if user is the thread creator
            if (this.selectedThread.creator_email !== this.userEmail) {
                this.showNotification('You can only delete your own threads', 'error')
                return
            }

            if (!confirm('Are you sure you want to delete this thread? This action cannot be undone.')) {
                return
            }

            try {
                const { error } = await supabase
                    .from('threads')
                    .delete()
                    .eq('id', threadId)
                    .eq('creator_email', this.userEmail)

                if (error) throw error

                this.showNotification('Thread deleted successfully', 'success')
                this.selectedThread = null
                await this.loadThreads()
            } catch (error) {
                console.error('Error deleting thread:', error)
                this.showNotification('Failed to delete thread', 'error')
            }
        },

        async submitReply() {
            if (!this.newReplyText.trim()) return

            try {
                const { data, error } = await supabase
                    .from('thread_replies')
                    .insert([{
                        thread_id: this.selectedThread.id,
                        author_email: this.userEmail,
                        content: this.newReplyText
                    }])
                    .select()

                if (error) throw error

                this.newReplyText = ''
                await this.loadThreadReplies(this.selectedThread.id)

                // Update reply count
                const { error: updateError } = await supabase
                    .from('threads')
                    .update({ reply_count: this.threadReplies.length })
                    .eq('id', this.selectedThread.id)

                if (updateError) throw updateError
            } catch (error) {
                console.error('Error submitting reply:', error)
                this.showNotification('Failed to post reply', 'error')
            }
        },

        async searchFriend() {
            if (!this.searchFriendEmail.trim()) return

            try {
                const { data, error } = await supabase
                    .from('accounts')
                    .select('email, role')
                    .eq('role', 'client')
                    .ilike('email', `%${this.searchFriendEmail}%`)
                    .neq('email', this.userEmail)

                if (error) throw error
                this.searchResults = data || []
                this.searchAttempted = true
                console.log('Search results:', this.searchResults)
            } catch (error) {
                console.error('Error searching friends:', error)
            }
        },

        async sendFriendRequest(receiverEmail) {
            try {
                const { data, error } = await supabase
                    .from('friendships')
                    .insert([{
                        sender_email: this.userEmail,
                        receiver_email: receiverEmail,
                        status: 'pending'
                    }])
                    .select()

                if (error) throw error

                this.showNotification('Friend request sent!', 'success')
                this.searchFriendEmail = ''
                this.searchResults = []
                this.searchAttempted = false
                await this.loadFriendships()
            } catch (error) {
                console.error('Error sending friend request:', error)
                this.showNotification('Failed to send friend request', 'error')
            }
        },

        async acceptFriendRequest(friendshipId) {
            try {
                const { error } = await supabase
                    .from('friendships')
                    .update({ status: 'accepted' })
                    .eq('id', friendshipId)

                if (error) throw error

                await this.loadFriendships()
            } catch (error) {
                console.error('Error accepting request:', error)
                this.showNotification('Failed to accept friend request', 'error')
            }
        },

        async rejectFriendRequest(friendshipId) {
            try {
                const { error } = await supabase
                    .from('friendships')
                    .delete()
                    .eq('id', friendshipId)

                if (error) throw error

                await this.loadFriendships()
            } catch (error) {
                console.error('Error rejecting request:', error)
                this.showNotification('Failed to reject friend request', 'error')
            }
        },

        async removeFriend(friendshipId) {
            if (!confirm('Are you sure you want to remove this friend?')) return

            try {
                const { error } = await supabase
                    .from('friendships')
                    .delete()
                    .eq('id', friendshipId)

                if (error) throw error

                await this.loadFriendships()
            } catch (error) {
                console.error('Error removing friend:', error)
                this.showNotification('Failed to remove friend', 'error')
            }
        },

        getFriendEmail(friendship) {
            return friendship.sender_email === this.userEmail ? friendship.receiver_email : friendship.sender_email
        },

        isAlreadyFriend(email) {
            return this.friendships.some(f =>
                (f.sender_email === email || f.receiver_email === email) && f.status === 'accepted'
            )
        },

        getInitials(email) {
            const name = email.split('@')[0]
            return name.substring(0, 2).toUpperCase()
        },

        truncateEmail(email) {
            return email.split('@')[0]
        },

        truncateText(text, length) {
            return text.length > length ? text.substring(0, length) + '...' : text
        },

        formatDate(dateString) {
            if (!dateString) return ''
            const date = new Date(dateString)
            const now = new Date()
            const diff = now - date

            if (diff < 60000) return 'just now'
            if (diff < 3600000) return Math.floor(diff / 60000) + 'm ago'
            if (diff < 86400000) return Math.floor(diff / 3600000) + 'h ago'
            if (diff < 604800000) return Math.floor(diff / 86400000) + 'd ago'

            return date.toLocaleDateString()
        },

        formatTicketDate(dateString) {
            if (!dateString) return ''
            const date = new Date(dateString)
            return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },

        formatTime(dateString) {
            if (!dateString) return ''
            const date = new Date(dateString)
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        },

        // Phase 2 - Direct Messaging Methods
        async loadDirectMessages() {
            try {
                const { data, error } = await supabase
                    .from('direct_messages')
                    .select('*')
                    .or(`sender_email.eq.${this.userEmail},receiver_email.eq.${this.userEmail}`)
                    .order('created_at', { ascending: true })

                if (error) throw error
                this.directMessages = data || []
                this.buildConversations()
                this.countUnreadMessages()
            } catch (error) {
                console.error('Error loading messages:', error)
            }
        },

        buildConversations() {
            const convMap = {}
            this.directMessages.forEach(msg => {
                const otherEmail = msg.sender_email === this.userEmail ? msg.receiver_email : msg.sender_email
                if (!convMap[otherEmail]) {
                    convMap[otherEmail] = {
                        email: otherEmail,
                        lastMessage: msg.content,
                        unread: msg.is_read ? 0 : (msg.receiver_email === this.userEmail ? 1 : 0)
                    }
                } else {
                    convMap[otherEmail].lastMessage = msg.content
                    if (!msg.is_read && msg.receiver_email === this.userEmail) {
                        convMap[otherEmail].unread++
                    }
                }
            })
            this.conversations = Object.values(convMap).sort((a, b) => b.unread - a.unread)
        },

        countUnreadMessages() {
            this.unreadMessageCount = this.directMessages.filter(m => !m.is_read && m.receiver_email === this.userEmail).length
        },

        selectConversation(email) {
            this.selectedConversation = email
            this.messageInput = ''
        },

        async sendMessage() {
            if (!this.messageInput.trim() || !this.selectedConversation) return

            try {
                const { error } = await supabase
                    .from('direct_messages')
                    .insert([{
                        sender_email: this.userEmail,
                        receiver_email: this.selectedConversation,
                        content: this.messageInput,
                        is_read: false
                    }])

                if (error) throw error
                this.messageInput = ''
                await this.loadDirectMessages()
            } catch (error) {
                console.error('Error sending message:', error)
            }
        },

        // Phase 2 - User Profile Methods
        async loadUserProfile() {
            try {
                const { data, error } = await supabase
                    .from('user_profiles')
                    .select('*')
                    .eq('email', this.userEmail)
                    .single()

                if (error && error.code !== 'PGRST116') throw error

                if (data) {
                    this.userProfile = data
                    this.profileForm = {
                        bio: data.bio || '',
                        hiking_level: data.hiking_level || 'beginner',
                        favorite_mountain_id: data.favorite_mountain_id || null
                    }

                    if (data.favorite_mountain_id) {
                        const mountain = this.mountains.find(m => m.id === data.favorite_mountain_id)
                        this.userProfile.favorite_mountain_name = mountain?.name || 'Unknown'
                    }
                } else {
                    // Create profile if doesn't exist
                    await supabase
                        .from('user_profiles')
                        .insert([{ email: this.userEmail }])
                }

                // Load user's booking stats
                await this.loadUserStats()
            } catch (error) {
                console.error('Error loading profile:', error)
            }
        },

        async loadUserStats() {
            try {
                // Count total bookings (hikes)
                const { data: bookings, error: bookingsError } = await supabase
                    .from('bookings')
                    .select('id, mountain_id')
                    .eq('email', this.userEmail)

                if (bookingsError && bookingsError.code !== 'PGRST116') throw bookingsError

                // Count unique mountains
                const uniqueMountains = new Set()
                if (bookings) {
                    bookings.forEach(booking => {
                        if (booking.mountain_id) {
                            uniqueMountains.add(booking.mountain_id)
                        }
                    })
                }

                this.userProfile.total_hikes = bookings?.length || 0
                this.userProfile.total_mountains = uniqueMountains.size
            } catch (error) {
                console.error('Error loading user stats:', error)
            }
        },

        async updateProfile() {
            try {
                const updateData: any = {
                    bio: this.profileForm.bio,
                    hiking_level: this.profileForm.hiking_level,
                    profile_updated_at: new Date()
                }

                // Only update favorite_mountain_id if it's not null
                if (this.profileForm.favorite_mountain_id) {
                    updateData.favorite_mountain_id = this.profileForm.favorite_mountain_id
                }

                const { error } = await supabase
                    .from('user_profiles')
                    .update(updateData)
                    .eq('email', this.userEmail)

                if (error) throw error

                this.userProfile.bio = this.profileForm.bio
                this.userProfile.hiking_level = this.profileForm.hiking_level
                if (this.profileForm.favorite_mountain_id) {
                    this.userProfile.favorite_mountain_id = this.profileForm.favorite_mountain_id
                    const mountain = this.mountains.find(m => m.id === this.profileForm.favorite_mountain_id)
                    this.userProfile.favorite_mountain_name = mountain?.name || 'Unknown'
                }
                this.editingProfile = false
                this.showNotification('Profile updated successfully!', 'success')
            } catch (error) {
                console.error('Error updating profile:', error)
                this.showNotification('Failed to update profile', 'error')
            }
        },

        // Phase 2 - Support Ticket Methods
        async loadSupportTickets() {
            try {
                const { data, error } = await supabase
                    .from('admin_messages')
                    .select('*')
                    .eq('user_email', this.userEmail)
                    .order('created_at', { ascending: false, nullsFirst: false })

                if (error) throw error
                this.supportTickets = data || []
            } catch (error) {
                console.error('Error loading support tickets:', error)
            }
        },

        selectTicket(ticket) {
            this.selectedTicket = ticket
        },

        async submitSupportTicket() {
            if (!this.newTicket.subject || !this.newTicket.message) {
                this.showNotification('Please fill in all fields', 'error')
                return
            }

            try {
                const { data, error } = await supabase
                    .from('admin_messages')
                    .insert([{
                        user_email: this.userEmail,
                        subject: this.newTicket.subject,
                        message: this.newTicket.message,
                        category: this.newTicket.category,
                        status: 'open',
                        created_at: new Date().toISOString()
                    }])
                    .select()

                if (error) throw error

                this.showNotification('Support ticket created successfully!', 'success')
                this.showSupportModal = false
                this.newTicket = {
                    category: 'general',
                    subject: '',
                    message: ''
                }
                await this.loadSupportTickets()
            } catch (error) {
                console.error('Error creating ticket:', error)
                this.showNotification('Failed to create support ticket', 'error')
            }
        },

        async closeTicket(ticketId) {
            try {
                const { error } = await supabase
                    .from('admin_messages')
                    .update({ status: 'closed', resolved_at: new Date() })
                    .eq('id', ticketId)

                if (error) throw error

                this.selectedTicket = null
                await this.loadSupportTickets()
            } catch (error) {
                console.error('Error closing ticket:', error)
                this.showNotification('Failed to close ticket', 'error')
            }
        },

        async viewFriendProfile(friendship: any) {
            try {
                const friendEmail = this.getFriendEmail(friendship)
                const { data, error } = await supabase
                    .from('user_profiles')
                    .select('*')
                    .eq('email', friendEmail)
                    .single()

                if (error && error.code !== 'PGRST116') throw error

                if (data) {
                    this.selectedFriendProfile = data
                    // Load favorite mountain name if exists
                    if (data.favorite_mountain_id) {
                        const mountain = this.mountains.find(m => m.id === data.favorite_mountain_id)
                        this.selectedFriendProfile.favorite_mountain_name = mountain?.name || 'Unknown'
                    }
                } else {
                    // If no profile exists, create a basic profile object
                    this.selectedFriendProfile = {
                        email: friendEmail,
                        bio: '',
                        hiking_level: 'beginner',
                        total_hikes: 0,
                        total_mountains: 0,
                        favorite_mountain_id: null,
                        favorite_mountain_name: ''
                    }
                }

                // Load friend's booking stats
                await this.loadFriendStats(friendEmail)
                this.showFriendProfile = true
            } catch (error) {
                console.error('Error loading friend profile:', error)
                this.showNotification('Failed to load friend profile', 'error')
            }
        },

        async loadFriendStats(friendEmail: string) {
            try {
                // Count total bookings (hikes)
                const { data: bookings, error: bookingsError } = await supabase
                    .from('bookings')
                    .select('id, mountain_id')
                    .eq('email', friendEmail)

                if (bookingsError && bookingsError.code !== 'PGRST116') throw bookingsError

                // Count unique mountains
                const uniqueMountains = new Set()
                if (bookings) {
                    bookings.forEach(booking => {
                        if (booking.mountain_id) {
                            uniqueMountains.add(booking.mountain_id)
                        }
                    })
                }

                if (this.selectedFriendProfile) {
                    this.selectedFriendProfile.total_hikes = bookings?.length || 0
                    this.selectedFriendProfile.total_mountains = uniqueMountains.size
                }
            } catch (error) {
                console.error('Error loading friend stats:', error)
            }
        },

        messageThisFriend(friendEmail?: string) {
            const email = friendEmail || (this.selectedFriendProfile?.email || '')
            if (!email) return

            // Close the friend profile modal
            this.showFriendProfile = false

            // Switch to messages tab
            this.activeTab = 'messages'

            // Select the conversation with this friend
            this.selectedConversation = email

            // Mark messages as read
            this.directMessages.forEach(msg => {
                if (msg.sender_email === email && msg.receiver_email === this.userEmail) {
                    msg.is_read = true
                }
            })

            this.countUnreadMessages()
        }
    },
    mounted() {
        this.loadThreads()
        this.loadFriendships()
        this.loadMountains()
        this.loadDirectMessages()
        this.loadUserProfile()
        this.loadSupportTickets()
    }
})
</script>

<style scoped>
@import url('https://unpkg.com/@phosphor-icons/web@2.0.3/src/regular/style.css');
@import url('https://unpkg.com/@phosphor-icons/web@2.0.3/src/fill/style.css');

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

.connects-container {
    width: 100%;
    height: 100vh;
    margin: 0;
    padding: 0;
    background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
    color: #e2e8f0;
    display: flex;
    flex-direction: column;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 100;
}

.connects-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
    padding: 20px;
    border-bottom: 2px solid rgba(16, 185, 129, 0.2);
    flex-shrink: 0;
}

.header-left {
    display: flex;
    align-items: center;
    gap: 15px;
}

.back-btn-header {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    border: none;
    padding: 10px 14px;
    border-radius: 6px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    transition: all 0.3s;
    flex-shrink: 0;
}

.back-btn-header:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(16, 185, 129, 0.3);
}

.connects-header h2 {
    font-size: 28px;
    font-weight: 700;
    margin: 0;
}

.header-tabs {
    display: flex;
    align-items: center;
    gap: 15px;
    flex-wrap: wrap;
}

.tab-btn {
    background: rgba(16, 185, 129, 0.1);
    border: 1px solid rgba(16, 185, 129, 0.3);
    color: #94a3b8;
    padding: 8px 16px;
    border-radius: 6px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
    transition: all 0.3s;
    font-weight: 500;
}

.tab-btn:hover {
    border-color: rgba(16, 185, 129, 0.5);
    color: #cbd5e1;
}

.tab-btn.active {
    background: #10b981;
    color: white;
    border-color: #10b981;
}

/* Section Styles */
section {
    flex: 1;
    overflow-y: auto;
    padding: 20px;
    max-width: 1200px;
    margin: 0 auto;
    width: 100%;
}

/* Threads Section */
.threads-section {
    animation: fadeIn 0.3s ease-in;
}

.threads-controls {
    display: flex;
    gap: 15px;
    margin-bottom: 25px;
    flex-wrap: wrap;
}

.btn-create-thread {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 8px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
    transition: all 0.3s;
}

.btn-create-thread:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(16, 185, 129, 0.3);
}

.filter-buttons {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
}

.filter-buttons button {
    background: rgba(16, 185, 129, 0.1);
    border: 1px solid rgba(16, 185, 129, 0.3);
    color: #94a3b8;
    padding: 8px 14px;
    border-radius: 6px;
    cursor: pointer;
    font-size: 13px;
    font-weight: 500;
    transition: all 0.2s;
}

.filter-buttons button:hover {
    border-color: rgba(16, 185, 129, 0.5);
}

.filter-buttons button.active {
    background: #10b981;
    color: white;
    border-color: #10b981;
}

.threads-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.thread-card {
    background: rgba(30, 41, 59, 0.6);
    border: 1px solid rgba(16, 185, 129, 0.2);
    padding: 20px;
    border-radius: 10px;
    cursor: pointer;
    transition: all 0.3s;
}

.thread-card:hover {
    border-color: rgba(16, 185, 129, 0.5);
    background: rgba(30, 41, 59, 0.8);
    transform: translateX(4px);
}

.thread-header {
    display: flex;
    justify-content: space-between;
    align-items: start;
    gap: 10px;
    margin-bottom: 10px;
}

.thread-header h3 {
    font-size: 18px;
    font-weight: 600;
    color: #f1f5f9;
}

.badge-pinned {
    background: rgba(168, 85, 247, 0.2);
    color: #c084fc;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 4px;
    white-space: nowrap;
}

.thread-description {
    color: #cbd5e1;
    font-size: 14px;
    margin-bottom: 12px;
}

.thread-meta {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
    align-items: center;
    font-size: 12px;
    color: #94a3b8;
}

.category-badge {
    padding: 3px 8px;
    border-radius: 4px;
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
}

.category-badge.cat-general {
    background: rgba(59, 130, 246, 0.2);
    color: #60a5fa;
}

.category-badge.cat-tips {
    background: rgba(34, 197, 94, 0.2);
    color: #86efac;
}

.category-badge.cat-events {
    background: rgba(168, 85, 247, 0.2);
    color: #c084fc;
}

.category-badge.cat-support {
    background: rgba(249, 115, 22, 0.2);
    color: #fb923c;
}

.mountain-tag,
.reply-count,
.created-by,
.created-at {
    display: inline-flex;
    align-items: center;
    gap: 4px;
}

/* Friends Section */
.friends-section {
    animation: fadeIn 0.3s ease-in;
}

.friends-controls {
    margin-bottom: 25px;
}

.btn-add-friend {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 8px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
    transition: all 0.3s;
}

.btn-add-friend:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(16, 185, 129, 0.3);
}

.friends-grid {
    display: flex;
    flex-direction: column;
    gap: 25px;
}

.friends-category h3 {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 12px;
    color: #f1f5f9;
    border-bottom: 1px solid rgba(16, 185, 129, 0.2);
    padding-bottom: 8px;
}

.friends-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.friend-card {
    display: flex;
    align-items: center;
    gap: 15px;
    background: rgba(30, 41, 59, 0.6);
    border: 1px solid rgba(16, 185, 129, 0.2);
    padding: 15px;
    border-radius: 8px;
    transition: all 0.3s;
}

.friend-card:hover {
    border-color: rgba(16, 185, 129, 0.5);
    background: rgba(30, 41, 59, 0.8);
}

.friend-card.pending {
    border-color: rgba(249, 115, 22, 0.3);
}

.friend-avatar {
    width: 48px;
    height: 48px;
    background: linear-gradient(135deg, #10b981, #059669);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    color: white;
    flex-shrink: 0;
}

.friend-info {
    flex: 1;
}

.friend-info h4 {
    font-size: 14px;
    font-weight: 600;
    color: #f1f5f9;
    margin: 0 0 4px 0;
}

.friend-email {
    font-size: 12px;
    color: #94a3b8;
    margin: 0;
}

.friend-actions {
    display: flex;
    gap: 8px;
}

.btn-accept,
.btn-reject,
.btn-message,
.btn-remove {
    background: rgba(16, 185, 129, 0.1);
    border: 1px solid rgba(16, 185, 129, 0.3);
    color: #10b981;
    width: 36px;
    height: 36px;
    border-radius: 6px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
}

.btn-accept:hover {
    background: rgba(34, 197, 94, 0.2);
    border-color: rgba(34, 197, 94, 0.5);
}

.btn-reject:hover,
.btn-remove:hover {
    background: rgba(239, 68, 68, 0.2);
    border-color: rgba(239, 68, 68, 0.5);
    color: #ef4444;
}

.btn-message:hover {
    background: rgba(59, 130, 246, 0.2);
    border-color: rgba(59, 130, 246, 0.5);
    color: #3b82f6;
}

/* Modals */
.modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.7);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 20px;
}

.thread-detail-modal,
.create-thread-modal,
.search-friend-modal,
.friend-profile-modal {
    background: #1e293b;
    border: 1px solid rgba(16, 185, 129, 0.3);
    border-radius: 12px;
    padding: 30px;
    max-width: 600px;
    width: 100%;
    max-height: 90vh;
    overflow-y: auto;
    position: relative;
}

.search-friend-modal {
    max-width: 500px;
}

.friend-profile-modal {
    max-width: 550px;
}

.close-btn {
    position: absolute;
    top: 15px;
    right: 15px;
    background: none;
    border: none;
    color: #94a3b8;
    font-size: 24px;
    cursor: pointer;
    transition: color 0.2s;
}

.close-btn:hover {
    color: #f1f5f9;
}

.thread-detail-modal h2,
.create-thread-modal h2,
.search-friend-modal h2 {
    font-size: 22px;
    margin-bottom: 20px;
    color: #f1f5f9;
}

.thread-detail-header {
    margin-bottom: 25px;
}

.thread-detail-meta {
    display: flex;
    gap: 15px;
    margin-top: 12px;
    font-size: 12px;
    color: #94a3b8;
}

.thread-detail-body {
    background: rgba(30, 41, 59, 0.4);
    padding: 15px;
    border-radius: 8px;
    margin-bottom: 20px;
    line-height: 1.6;
    color: #cbd5e1;
}

.thread-replies {
    margin-bottom: 20px;
}

.thread-replies h3 {
    font-size: 16px;
    margin-bottom: 12px;
    color: #f1f5f9;
}

.no-replies {
    background: rgba(30, 41, 59, 0.4);
    padding: 15px;
    border-radius: 8px;
    color: #94a3b8;
    text-align: center;
    margin-bottom: 15px;
}

.reply-card {
    background: rgba(30, 41, 59, 0.4);
    padding: 12px;
    border-radius: 6px;
    margin-bottom: 10px;
}

.reply-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
    font-size: 12px;
}

.reply-header strong {
    color: #f1f5f9;
}

.reply-date {
    color: #64748b;
}

.reply-content {
    color: #cbd5e1;
    line-height: 1.5;
    margin: 0;
}

.reply-input-section {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.reply-textarea {
    background: rgba(30, 41, 59, 0.6);
    border: 1px solid rgba(16, 185, 129, 0.2);
    color: #e2e8f0;
    padding: 12px;
    border-radius: 6px;
    font-family: inherit;
    font-size: 14px;
    resize: vertical;
    min-height: 80px;
}

.reply-textarea:focus {
    outline: none;
    border-color: rgba(16, 185, 129, 0.5);
    background: rgba(30, 41, 59, 0.8);
}

.reply-actions {
    display: flex;
    gap: 10px;
    align-items: center;
}

.btn-submit-reply {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s;
}

.btn-submit-reply:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(16, 185, 129, 0.3);
}

.btn-submit-reply:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.btn-delete-thread {
    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s;
    display: flex;
    align-items: center;
    gap: 6px;
}

.btn-delete-thread:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(239, 68, 68, 0.3);
}

.btn-submit {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s;
}

.btn-submit:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(16, 185, 129, 0.3);
}

.btn-submit:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.form-group {
    margin-bottom: 15px;
}

.form-group label {
    display: block;
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 8px;
    color: #f1f5f9;
}

.form-input,
.form-select,
.form-textarea {
    width: 100%;
    background: rgba(30, 41, 59, 0.6);
    border: 1px solid rgba(16, 185, 129, 0.2);
    color: #e2e8f0;
    padding: 10px 12px;
    border-radius: 6px;
    font-family: inherit;
    font-size: 14px;
}

.form-textarea {
    resize: vertical;
    min-height: 100px;
}

.form-input:focus,
.form-select:focus,
.form-textarea:focus {
    outline: none;
    border-color: rgba(16, 185, 129, 0.5);
    background: rgba(30, 41, 59, 0.8);
}

.form-select option {
    background: #1e293b;
    color: #e2e8f0;
}

.modal-actions {
    display: flex;
    gap: 10px;
    margin-top: 20px;
}

.btn-create,
.btn-search {
    flex: 1;
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s;
}

.btn-create:hover:not(:disabled),
.btn-search:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(16, 185, 129, 0.3);
}

.btn-create:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.btn-cancel {
    flex: 1;
    background: rgba(16, 185, 129, 0.1);
    border: 1px solid rgba(16, 185, 129, 0.3);
    color: #10b981;
    padding: 10px 20px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s;
}

.btn-cancel:hover {
    background: rgba(16, 185, 129, 0.2);
    border-color: rgba(16, 185, 129, 0.5);
}

/* Friend Profile Modal Styles */
.friend-profile-content {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.friend-profile-header {
    display: flex;
    align-items: center;
    gap: 20px;
    text-align: left;
}

.friend-profile-avatar {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    background: linear-gradient(135deg, #10b981, #059669);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 36px;
    font-weight: bold;
    color: white;
    flex-shrink: 0;
}

.friend-profile-info h2 {
    font-size: 22px;
    color: #f1f5f9;
    margin: 0 0 5px 0;
}

.friend-profile-info p {
    font-size: 14px;
    color: #94a3b8;
    margin: 0;
}

.friend-profile-stats {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 15px;
}

.stat {
    background: rgba(30, 41, 59, 0.4);
    border: 1px solid rgba(16, 185, 129, 0.2);
    padding: 20px;
    border-radius: 8px;
    text-align: center;
}

.stat-value {
    font-size: 28px;
    font-weight: bold;
    color: #10b981;
    margin-bottom: 8px;
}

.stat-label {
    font-size: 12px;
    color: #94a3b8;
    font-weight: 600;
}

.friend-profile-details {
    background: rgba(30, 41, 59, 0.3);
    padding: 20px;
    border-radius: 8px;
    border: 1px solid rgba(16, 185, 129, 0.2);
}

.friend-profile-details h3 {
    font-size: 14px;
    color: #f1f5f9;
    margin: 0 0 8px 0;
    font-weight: 600;
}

.friend-profile-details h3:not(:first-child) {
    margin-top: 15px;
}

.friend-profile-details p {
    font-size: 13px;
    color: #cbd5e1;
    margin: 0;
    line-height: 1.5;
}

.hiking-level {
    display: inline-block;
    padding: 4px 10px;
    border-radius: 4px;
    font-weight: 600;
    font-size: 12px;
}

.level-beginner {
    background: rgba(59, 130, 246, 0.2);
    color: #3b82f6;
}

.level-intermediate {
    background: rgba(234, 179, 8, 0.2);
    color: #eab308;
}

.level-advanced {
    background: rgba(239, 68, 68, 0.2);
    color: #ef4444;
}

.level-expert {
    background: rgba(168, 85, 247, 0.2);
    color: #a855f7;
}

.friend-profile-actions {
    display: flex;
    gap: 10px;
    margin-top: 20px;
}

.friend-profile-actions .btn-message {
    flex: 1;
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
    font-size: 13px;
    transition: all 0.3s;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
}

.friend-profile-actions .btn-message:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(16, 185, 129, 0.3);
}

.search-results,
.no-results {
    background: rgba(30, 41, 59, 0.4);
    padding: 15px;
    border-radius: 8px;
    margin: 15px 0;
}

.search-results h3 {
    font-size: 14px;
    margin-bottom: 10px;
    color: #f1f5f9;
}

.search-result-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px;
    background: rgba(15, 23, 42, 0.4);
    border-radius: 6px;
    margin-bottom: 8px;
}

.search-result-item:last-child {
    margin-bottom: 0;
}

.result-avatar {
    width: 40px;
    height: 40px;
    background: linear-gradient(135deg, #10b981, #059669);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    color: white;
    flex-shrink: 0;
}

.result-info {
    flex: 1;
}

.result-info h4 {
    font-size: 13px;
    font-weight: 600;
    color: #f1f5f9;
    margin: 0 0 2px 0;
}

.result-info p {
    font-size: 11px;
    color: #94a3b8;
    margin: 0;
}

.btn-add {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    border: none;
    padding: 6px 12px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
    white-space: nowrap;
    transition: all 0.2s;
}

.btn-add:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 3px 10px rgba(16, 185, 129, 0.2);
}

.btn-add:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.no-results {
    text-align: center;
    color: #94a3b8;
}

.empty-state {
    text-align: center;
    padding: 40px 20px;
    color: #64748b;
}

.empty-state p {
    font-size: 14px;
}

/* Animations */
@keyframes fadeIn {
    from {
        opacity: 0;
        transform: translateY(10px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

/* Responsive */
@media (max-width: 768px) {
    .connects-container {
        padding: 15px;
    }

    .connects-header {
        flex-direction: column;
        align-items: flex-start;
    }

    .connects-header h2 {
        font-size: 22px;
    }

    .tab-btn {
        font-size: 13px;
        padding: 6px 12px;
    }

    .thread-card {
        padding: 15px;
    }

    .thread-header h3 {
        font-size: 16px;
    }

    .thread-detail-modal,
    .create-thread-modal,
    .search-friend-modal {
        padding: 20px;
    }

    .friend-card {
        padding: 12px;
    }

    .modal-actions {
        flex-direction: column;
    }
}

/* Phase 2 Styles */

/* Messages Section */
.messages-section {
    animation: fadeIn 0.3s ease-in;
}

.messages-layout {
    display: grid;
    grid-template-columns: 300px 1fr;
    gap: 15px;
    height: 600px;
    background: rgba(30, 41, 59, 0.6);
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid rgba(16, 185, 129, 0.2);
}

.conversations-panel {
    border-right: 1px solid rgba(16, 185, 129, 0.2);
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

.conversations-panel h3 {
    padding: 15px;
    border-bottom: 1px solid rgba(16, 185, 129, 0.2);
    margin: 0;
    color: #f1f5f9;
    font-size: 14px;
    font-weight: 600;
}

.conversations-list {
    flex: 1;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
}

.conversation-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 15px;
    cursor: pointer;
    border-bottom: 1px solid rgba(16, 185, 129, 0.1);
    transition: all 0.2s;
}

.conversation-item:hover {
    background: rgba(16, 185, 129, 0.1);
}

.conversation-item.active {
    background: rgba(16, 185, 129, 0.2);
    border-left: 3px solid #10b981;
}

.conv-avatar {
    width: 40px;
    height: 40px;
    background: linear-gradient(135deg, #10b981, #059669);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    color: white;
    flex-shrink: 0;
}

.conv-info {
    flex: 1;
    min-width: 0;
}

.conv-info h4 {
    font-size: 13px;
    font-weight: 600;
    color: #f1f5f9;
    margin: 0 0 3px 0;
}

.conv-info p {
    font-size: 11px;
    color: #94a3b8;
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.unread-badge {
    background: #ef4444;
    color: white;
    padding: 2px 6px;
    border-radius: 10px;
    font-size: 11px;
    font-weight: 700;
}

.chat-panel {
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

.chat-header {
    padding: 15px;
    border-bottom: 1px solid rgba(16, 185, 129, 0.2);
    background: rgba(15, 23, 42, 0.4);
}

.chat-header h3 {
    color: #f1f5f9;
    margin: 0 0 3px 0;
    font-size: 14px;
}

.chat-header p {
    color: #64748b;
    margin: 0;
    font-size: 12px;
}

.chat-messages {
    flex: 1;
    overflow-y: auto;
    padding: 15px;
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.message {
    display: flex;
    flex-direction: column;
    max-width: 70%;
    padding: 10px 12px;
    border-radius: 8px;
    background: rgba(16, 185, 129, 0.2);
    color: #cbd5e1;
    font-size: 13px;
    word-break: break-word;
}

.message.sent {
    align-self: flex-end;
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.3), rgba(16, 185, 129, 0.5));
    color: #e2e8f0;
}

.msg-time {
    font-size: 11px;
    color: #94a3b8;
    margin-top: 4px;
}

.chat-input-area {
    padding: 12px 15px;
    border-top: 1px solid rgba(16, 185, 129, 0.2);
    display: flex;
    gap: 8px;
}

.msg-textarea {
    flex: 1;
    background: rgba(30, 41, 59, 0.6);
    border: 1px solid rgba(16, 185, 129, 0.2);
    color: #e2e8f0;
    padding: 8px 10px;
    border-radius: 6px;
    font-family: inherit;
    font-size: 13px;
    resize: none;
    max-height: 100px;
}

.msg-textarea:focus {
    outline: none;
    border-color: rgba(16, 185, 129, 0.5);
}

.btn-send {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    border: none;
    padding: 8px 12px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    white-space: nowrap;
}

.btn-send:hover:not(:disabled) {
    box-shadow: 0 3px 10px rgba(16, 185, 129, 0.2);
}

.btn-send:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.no-chat {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: #64748b;
}

/* Profile Section */
.profile-section {
    animation: fadeIn 0.3s ease-in;
}

.profile-card {
    background: rgba(30, 41, 59, 0.6);
    border: 1px solid rgba(16, 185, 129, 0.2);
    border-radius: 12px;
    padding: 30px;
    max-width: 600px;
    margin: 0 auto;
}

.profile-header {
    display: flex;
    align-items: center;
    gap: 20px;
    margin-bottom: 30px;
    padding-bottom: 20px;
    border-bottom: 1px solid rgba(16, 185, 129, 0.2);
}

.profile-avatar-large {
    width: 80px;
    height: 80px;
    background: linear-gradient(135deg, #10b981, #059669);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    color: white;
    font-size: 24px;
    flex-shrink: 0;
}

.profile-name h2 {
    font-size: 22px;
    margin: 0 0 5px 0;
    color: #f1f5f9;
}

.profile-name p {
    color: #94a3b8;
    margin: 0;
    font-size: 13px;
}

.btn-edit-profile {
    margin-left: auto;
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    border: none;
    padding: 8px 16px;
    border-radius: 6px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 6px;
    font-weight: 600;
    font-size: 13px;
    white-space: nowrap;
}

.btn-edit-profile:hover {
    box-shadow: 0 3px 10px rgba(16, 185, 129, 0.2);
}

.profile-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 15px;
    margin-bottom: 30px;
}

.stat {
    background: rgba(16, 185, 129, 0.1);
    padding: 15px;
    border-radius: 8px;
    text-align: center;
    border: 1px solid rgba(16, 185, 129, 0.2);
}

.stat-value {
    font-size: 24px;
    font-weight: 700;
    color: #10b981;
}

.stat-label {
    font-size: 12px;
    color: #94a3b8;
    margin-top: 5px;
}

.profile-info h3 {
    color: #f1f5f9;
    font-size: 14px;
    margin: 15px 0 8px 0;
    font-weight: 600;
}

.profile-info p {
    color: #cbd5e1;
    margin: 0 0 10px 0;
    font-size: 13px;
}

.hiking-level {
    display: inline-block;
    padding: 6px 12px;
    border-radius: 6px;
    font-weight: 600;
    font-size: 12px;
}

.level-beginner {
    background: rgba(59, 130, 246, 0.2);
    color: #60a5fa;
}

.level-intermediate {
    background: rgba(34, 197, 94, 0.2);
    color: #86efac;
}

.level-advanced {
    background: rgba(168, 85, 247, 0.2);
    color: #c084fc;
}

.level-expert {
    background: rgba(249, 115, 22, 0.2);
    color: #fb923c;
}

.edit-profile-modal {
    background: #1e293b;
    border: 1px solid rgba(16, 185, 129, 0.3);
    border-radius: 12px;
    padding: 30px;
    max-width: 500px;
    width: 100%;
    max-height: 90vh;
    overflow-y: auto;
    position: relative;
}

.edit-profile-modal h2 {
    font-size: 22px;
    margin-top: 0;
    margin-bottom: 20px;
    color: #f1f5f9;
}

.btn-save {
    flex: 1;
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s;
}

.btn-save:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(16, 185, 129, 0.3);
}

/* Support Section */
.support-section {
    animation: fadeIn 0.3s ease-in;
}

.support-container {
    max-width: 800px;
    margin: 0 auto;
}

.support-controls {
    margin-bottom: 25px;
}

.btn-new-ticket {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 8px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
    transition: all 0.3s;
}

.btn-new-ticket:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(16, 185, 129, 0.3);
}

.support-tickets h3 {
    font-size: 16px;
    margin-bottom: 15px;
    color: #f1f5f9;
}

.ticket-card {
    background: rgba(30, 41, 59, 0.6);
    border: 1px solid rgba(16, 185, 129, 0.2);
    padding: 15px;
    border-radius: 8px;
    margin-bottom: 10px;
    cursor: pointer;
    transition: all 0.3s;
}

.ticket-card:hover {
    border-color: rgba(16, 185, 129, 0.5);
    background: rgba(30, 41, 59, 0.8);
    transform: translateX(4px);
}

.ticket-header {
    display: flex;
    justify-content: space-between;
    align-items: start;
    margin-bottom: 10px;
}

.ticket-header h4 {
    color: #f1f5f9;
    margin: 0;
    font-size: 14px;
}

.status-badge {
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 11px;
    font-weight: 600;
    white-space: nowrap;
}

.status-open {
    background: rgba(59, 130, 246, 0.2);
    color: #60a5fa;
}

.status-in_progress {
    background: rgba(249, 115, 22, 0.2);
    color: #fb923c;
}

.status-resolved {
    background: rgba(34, 197, 94, 0.2);
    color: #86efac;
}

.status-closed {
    background: rgba(94, 109, 126, 0.2);
    color: #cbd5e1;
}

.ticket-message {
    color: #cbd5e1;
    font-size: 13px;
    margin: 0 0 10px 0;
}

.ticket-meta {
    display: flex;
    gap: 10px;
    align-items: center;
    font-size: 12px;
    color: #94a3b8;
}

.category-tag {
    padding: 3px 8px;
    border-radius: 4px;
    font-size: 11px;
    font-weight: 600;
}

.cat-booking {
    background: rgba(59, 130, 246, 0.2);
    color: #60a5fa;
}

.cat-payment {
    background: rgba(34, 197, 94, 0.2);
    color: #86efac;
}

.cat-technical {
    background: rgba(168, 85, 247, 0.2);
    color: #c084fc;
}

.cat-feedback {
    background: rgba(249, 115, 22, 0.2);
    color: #fb923c;
}

.cat-general {
    background: rgba(94, 109, 126, 0.2);
    color: #cbd5e1;
}

.ticket-detail-modal,
.create-ticket-modal {
    background: #1e293b;
    border: 1px solid rgba(16, 185, 129, 0.3);
    border-radius: 12px;
    padding: 30px;
    max-width: 600px;
    width: 100%;
    max-height: 90vh;
    overflow-y: auto;
    position: relative;
}

.create-ticket-modal h2 {
    font-size: 22px;
    margin-top: 0;
    margin-bottom: 20px;
    color: #f1f5f9;
}

.ticket-detail-header {
    display: flex;
    justify-content: space-between;
    align-items: start;
    margin-bottom: 20px;
    gap: 10px;
}

.ticket-detail-header h2 {
    margin: 0;
}

.ticket-details {
    background: rgba(15, 23, 42, 0.4);
    padding: 15px;
    border-radius: 8px;
    margin-bottom: 20px;
}

.detail-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 0;
    border-bottom: 1px solid rgba(16, 185, 129, 0.1);
    font-size: 13px;
}

.detail-row:last-child {
    border-bottom: none;
}

.detail-row .label {
    color: #94a3b8;
    font-weight: 600;
}

.detail-row>span:not(.label) {
    color: #cbd5e1;
}

.ticket-message-section,
.admin-reply-section {
    background: rgba(30, 41, 59, 0.4);
    padding: 15px;
    border-radius: 8px;
    margin-bottom: 15px;
}

.ticket-message-section h3,
.admin-reply-section h3 {
    color: #f1f5f9;
    margin: 0 0 10px 0;
    font-size: 14px;
}

.ticket-message-section p,
.admin-reply-section p {
    color: #cbd5e1;
    margin: 0;
    line-height: 1.5;
}

.reply-date {
    display: block;
    color: #64748b;
    font-size: 11px;
    margin-top: 8px;
}

.ticket-actions {
    display: flex;
    gap: 10px;
}

.btn-close-ticket {
    flex: 1;
    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    color: white;
    border: none;
    padding: 10px 20px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s;
}

.btn-close-ticket:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(16, 185, 129, 0.3);
}

/* Badge Styles */
.badge-unread {
    background: #ef4444;
    color: white;
    padding: 2px 6px;
    border-radius: 10px;
    font-size: 11px;
    font-weight: 700;
    margin-left: 4px;
}

/* Notification Modal Styles */
.notification-modal {
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 9999;
    animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
    from {
        transform: translateX(400px);
        opacity: 0;
    }

    to {
        transform: translateX(0);
        opacity: 1;
    }
}

.notification-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 20px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    min-width: 300px;
    font-weight: 500;
}

.notification-success .notification-content {
    background-color: #10b981;
    color: white;
    border-left: 4px solid #059669;
}

.notification-error .notification-content {
    background-color: #ef4444;
    color: white;
    border-left: 4px solid #dc2626;
}

.notification-warning .notification-content {
    background-color: #f59e0b;
    color: white;
    border-left: 4px solid #d97706;
}

.notification-close {
    background: none;
    border: none;
    color: inherit;
    font-size: 20px;
    cursor: pointer;
    padding: 0;
    margin-left: 16px;
    opacity: 0.8;
    transition: opacity 0.2s;
}

.notification-close:hover {
    opacity: 1;
}

/* Responsive - Messages Grid */
@media (max-width: 900px) {
    .messages-layout {
        grid-template-columns: 1fr;
        height: auto;
    }

    .conversations-panel {
        border-right: none;
        border-bottom: 1px solid rgba(16, 185, 129, 0.2);
        max-height: 150px;
    }

    .conversations-list {
        flex-direction: row;
        overflow-x: auto;
    }

    .conversation-item {
        min-width: 200px;
        border-right: 1px solid rgba(16, 185, 129, 0.1);
        border-bottom: none;
    }

    .chat-messages {
        height: 400px;
    }
}

@media (max-width: 768px) {
    .profile-header {
        flex-wrap: wrap;
    }

    .profile-stats {
        grid-template-columns: repeat(2, 1fr);
    }

    .btn-edit-profile {
        margin-left: 0;
        width: 100%;
    }

    .status-badge,
    .category-tag {
        font-size: 10px;
    }
}
</style>
