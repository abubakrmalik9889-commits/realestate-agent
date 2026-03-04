/**
 * REALESTATE AI CHAT WIDGET
 * Embeddable chat widget for real estate agencies
 * 
 * Installation:
 * <script src="https://your-domain.com/widget.js" data-agency-id="agency_001"></script>
 */

(function () {
    'use strict';

    // Configuration
    const API_URL = window.location.origin;
    const AGENCY_ID = document.currentScript?.getAttribute('data-agency-id') || 'agency_001';

    class RealEstateAIChatWidget {
        constructor() {
            this.sessionId = null;
            this.isOpen = false;
            this.config = null;
            this.language = 'en';
            this.lastLeadId = null;
            this.leadFormShown = false;
            this.bookingFormShown = false;
            this.init();
        }

        async init() {
            // Load configuration
            await this.loadConfig();

            // Create widget DOM
            this.createWidget();

            // Load initial message
            await this.initializeChat();
        }

        async loadConfig() {
            try {
                const response = await fetch(`${API_URL}/api/widget/config/${AGENCY_ID}`);
                const data = await response.json();
                this.config = data;
            } catch (error) {
                console.error('Failed to load widget config:', error);
                this.config = {
                    agencyId: AGENCY_ID,
                    agencyName: 'Real Estate Agency',
                    agentName: 'Sarah Chen',
                    agentTitle: 'Virtual Real Estate Consultant',
                    colors: {
                        primary: '#1e40af',
                        secondary: '#3b82f6'
                    }
                };
            }
        }

        createWidget() {
            // Add CSS styles for animations and responsive design
            const styleElement = document.createElement('style');
            styleElement.textContent = `
                @keyframes slideIn {
                    from { transform: translateY(100px); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }
                @keyframes bounce {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-8px); }
                }
                @keyframes pulse {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.05); }
                }
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                #re-ai-chat-window {
                    animation: slideIn 0.3s ease-out !important;
                }
                #re-ai-chat-toggle:hover {
                    transform: scale(1.1);
                    box-shadow: 0 6px 20px rgba(0,0,0,0.2);
                }
                #re-ai-message-form button:hover {
                    transform: scale(1.1);
                }
                .unread-badge {
                    position: absolute;
                    top: -5px;
                    right: -5px;
                    background: #ef4444;
                    color: white;
                    border-radius: 50%;
                    width: 20px;
                    height: 20px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 12px;
                    font-weight: bold;
                    animation: pulse 2s infinite;
                }
                .re-ai-bot-avatar {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-weight: bold;
                    font-size: 18px;
                    margin-right: 12px;
                }
                @media (max-width: 480px) {
                    #re-ai-chat-window {
                        width: 100vw !important;
                        height: 100vh !important;
                        bottom: 0 !important;
                        right: 0 !important;
                        border-radius: 0 !important;
                    }
                }
            `;
            document.head.appendChild(styleElement);

            const containerHtml = `
        <div id="re-ai-chat-widget" style="${this.getContainerStyles()}">
          <!-- Floating Button -->
          <button id="re-ai-chat-toggle" style="${this.getToggleButtonStyles()}">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>
            <span id="re-ai-unread" style="display: none;" class="unread-badge">1</span>
          </button>

          <!-- Chat Window -->
          <div id="re-ai-chat-window" style="${this.getChatWindowStyles()}">
            <!-- Header -->
            <div id="re-ai-chat-header" style="${this.getHeaderStyles()}">
              <div style="display: flex; align-items: center;">
                <div class="re-ai-bot-avatar">SC</div>
                <div>
                  <h4 style="margin: 0; font-size: 14px; font-weight: 600;">
                    ${this.config.agentName}
                  </h4>
                  <p style="margin: 2px 0 0 0; font-size: 12px; opacity: 0.8;">
                    ${this.config.agentTitle}
                  </p>
                </div>
              </div>
              <select id="re-ai-language" style="border: none; background: rgba(255,255,255,0.2); color: white; padding: 4px; border-radius: 4px; margin-right: 8px;">
                <option value="en" style="color:#111;">EN</option>
                <option value="ur" style="color:#111;">UR</option>
              </select>
              <button id="re-ai-chat-close" style="${this.getCloseButtonStyles()}">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            <!-- Messages -->
            <div id="re-ai-messages" style="${this.getMessagesContainerStyles()}">
              <div style="text-align: center; padding: 20px; color: #666; font-size: 14px;">
                Loading conversation...
              </div>
            </div>

            <!-- Input -->
            <div id="re-ai-input-area" style="${this.getInputAreaStyles()}">
              <form id="re-ai-message-form" style="display: flex; gap: 8px;">
                <input
                  type="text"
                  id="re-ai-message-input"
                  placeholder="Type your message..."
                  style="${this.getInputStyles()}"
                />
                <button type="submit" style="${this.getSendButtonStyles()}">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M16.6915026,12.4744748 L3.50612381,13.2599618 C3.19218622,13.2599618 3.03521743,13.4170592 3.03521743,13.5741566 L1.15159189,20.0151496 C0.8376543,20.8006365 0.99,21.89 1.77946707,22.52 C2.41,22.99 3.50612381,23.1 4.13399899,22.8429026 L21.714504,14.0454487 C22.6563168,13.5741566 23.1272231,12.6315722 22.9702544,11.6889879 L4.13399899,1.16151496 C3.34915502,0.9 2.40734225,0.9 1.77946707,1.4433249 C0.994623095,2.0424192 0.837654326,3.1382911 1.15159189,3.92378797 L3.03521743,10.3647809 C3.03521743,10.5218784 3.19218622,10.6789758 3.50612381,10.6789758 L16.6915026,11.4644626 C16.6915026,11.4644626 17.1624089,11.4644626 17.1624089,12.0635568 C17.1624089,12.6315722 16.6915026,12.4744748 16.6915026,12.4744748 Z"></path>
                  </svg>
                </button>
              </form>
            </div>
          </div>
        </div>
      `;

            // Insert widget into page
            const container = document.createElement('div');
            container.innerHTML = containerHtml;
            document.body.appendChild(container.firstElementChild);

            // Attach event listeners
            document.getElementById('re-ai-chat-toggle').addEventListener('click', () => this.toggleChat());
            document.getElementById('re-ai-chat-close').addEventListener('click', () => this.toggleChat());
            document.getElementById('re-ai-message-form').addEventListener('submit', (e) => this.sendMessage(e));
            document.getElementById('re-ai-language').addEventListener('change', (e) => {
                this.language = e.target.value;
            });
        }

        async initializeChat() {
            try {
                const response = await fetch(`${API_URL}/api/chat/init`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        agencyId: AGENCY_ID,
                        language: this.language
                    })
                });

                const data = await response.json();
                this.sessionId = data.data.sessionId;

                // Display initial greeting
                this.addMessage(data.data.initialMessage, 'bot');
            } catch (error) {
                console.error('Failed to initialize chat:', error);
                this.addMessage('Hi! How can we help you today?', 'bot');
            }
        }

        async sendMessage(event) {
            event.preventDefault();

            const input = document.getElementById('re-ai-message-input');
            const message = input.value.trim();

            if (!message) return;

            // Add user message to UI
            this.addMessage(message, 'user');
            input.value = '';
            input.focus();

            // Show loading indicator
            this.showTyping();

            try {
                const response = await fetch(`${API_URL}/api/chat/message`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        message,
                        sessionId: this.sessionId,
                        agencyId: AGENCY_ID,
                        language: this.language
                    })
                });

                const data = await response.json();

                // Remove typing indicator
                this.removeTyping();

                // Add bot response
                this.addMessage(data.data.message, 'bot');

                // AUTO-LEAD CAPTURE: Check if customer shows strong buying interest
                if (data.data.shouldShowLeadForm && data.data.leadQualified) {
                    // Auto-show lead form after a short delay
                    setTimeout(() => {
                        this.showLeadForm();
                    }, 1500);
                }

                // Check if lead capture is needed
                if (data.data.analysis?.hasLeadCapture) {
                    this.showLeadForm();
                }

                // Check if booking is needed
                if (data.data.analysis?.hasBookingOffer) {
                    this.showBookingOption();
                }
            } catch (error) {
                console.error('Chat error:', error);
                this.removeTyping();
                this.addMessage('Sorry, something went wrong. Please try again.', 'bot');
            }
        }

        addMessage(text, sender) {
            const messagesContainer = document.getElementById('re-ai-messages');

            // Clear "loading" message if exists
            const loadingMsg = messagesContainer.querySelector('[data-loading]');
            if (loadingMsg) loadingMsg.remove();

            const messageDiv = document.createElement('div');
            messageDiv.style.cssText = `
        margin-bottom: 12px;
        display: flex;
        justify-content: ${sender === 'user' ? 'flex-end' : 'flex-start'};
      `;

            const contentDiv = document.createElement('div');
            contentDiv.style.cssText = `
        max-width: 80%;
        padding: 10px 12px;
        border-radius: 8px;
        font-size: 14px;
        line-height: 1.4;
        ${sender === 'user'
                    ? `background: ${this.config.colors.primary}; color: white;`
                    : `background: #f0f0f0; color: #333;`
                }
      `;

            contentDiv.textContent = text;
            messageDiv.appendChild(contentDiv);
            messagesContainer.appendChild(messageDiv);

            // Auto-scroll to bottom
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }

        showTyping() {
            const messagesContainer = document.getElementById('re-ai-messages');
            const typingDiv = document.createElement('div');
            typingDiv.id = 're-ai-typing';
            typingDiv.style.cssText = `
        display: flex;
        gap: 4px;
        padding: 10px 12px;
        background: #f0f0f0;
        border-radius: 8px;
        width: fit-content;
      `;

            for (let i = 0; i < 3; i++) {
                const dot = document.createElement('div');
                dot.style.cssText = `
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #999;
          opacity: 0.6;
          animation: bounce 1.4s infinite;
        `;
                typingDiv.appendChild(dot);
            }

            messagesContainer.appendChild(typingDiv);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }

        removeTyping() {
            const typing = document.getElementById('re-ai-typing');
            if (typing) typing.remove();
        }

        showLeadForm() {
            if (this.leadFormShown) return;
            this.leadFormShown = true;
            const messagesContainer = document.getElementById('re-ai-messages');
            const formDiv = document.createElement('div');
            formDiv.style.cssText = `
        background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%);
        padding: 15px;
        border-radius: 8px;
        margin-top: 12px;
        font-size: 13px;
        border: 1px solid #bbf7d0;
      `;

            formDiv.innerHTML = `
                <div style="margin-bottom: 8px; font-weight: 600; color: #166534;">📝 Please share some details with us</div>
                <form id="re-ai-lead-form" style="display: flex; flex-direction: column; gap: 8px;">
                    <input type="text" id="lead-name" placeholder="Your Name" required style="padding: 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 13px;">
                    <input type="email" id="lead-email" placeholder="Your Email" required style="padding: 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 13px;">
                    <input type="tel" id="lead-phone" placeholder="Phone Number (optional)" style="padding: 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 13px;">
                    <button type="submit" style="padding: 10px; background: linear-gradient(135deg, ${this.config.colors.primary} 0%, ${this.config.colors.secondary} 100%); color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 13px; font-weight: 600;">✓ Submit</button>
                </form>
            `;

            messagesContainer.appendChild(formDiv);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;

            formDiv.querySelector('#re-ai-lead-form').addEventListener('submit', (e) => {
                e.preventDefault();
                const form = e.target;
                const name = document.getElementById('lead-name').value.trim();
                const email = document.getElementById('lead-email').value.trim();
                const phone = document.getElementById('lead-phone').value.trim();

                if (!name || !email) {
                    alert('Please enter name and email');
                    return;
                }

                this.submitLead(name, email, phone);
                formDiv.style.display = 'none';
            });
        }

        async submitLead(name, email, phone) {
            try {
                // Show processing message
                this.addMessage('⏳ Processing your request...', 'bot');

                const response = await fetch(`${API_URL}/api/chat/capture-lead`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name,
                        email,
                        phone,
                        agencyId: AGENCY_ID,
                        sessionId: this.sessionId
                    })
                });

                const data = await response.json();

                if (data.success) {
                    this.lastLeadId = data.data?.lead?.id || null;
                    // Success message
                    this.addMessage(
                        `✅ Thank you ${name}! Your request has been received.\n\n` +
                        `📧 We received your details successfully.\n\n` +
                        `⏱️ A specialist will contact you via email/call within 1-2 hours.`,
                        'bot'
                    );
                    this.showBookingOption();
                } else {
                    this.addMessage('Sorry, something went wrong. Please try again.', 'bot');
                }
            } catch (error) {
                console.error('Lead submission error:', error);
                this.addMessage('Thank you! We\'re interested in helping you. A specialist will contact you soon.', 'bot');
            }
        }

        showBookingOption() {
            if (this.bookingFormShown) return;
            this.bookingFormShown = true;

            const messagesContainer = document.getElementById('re-ai-messages');
            const bookingDiv = document.createElement('div');
            bookingDiv.style.cssText = `
                background: #eef2ff;
                padding: 15px;
                border-radius: 8px;
                margin-top: 12px;
                border: 1px solid #c7d2fe;
            `;

            bookingDiv.innerHTML = `
                <div style="margin-bottom: 8px; font-weight: 600; color: #1e3a8a;">📅 Book a visit/call</div>
                <form id="re-ai-booking-form" style="display: flex; flex-direction: column; gap: 8px;">
                    <input type="date" id="booking-date" required style="padding: 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 13px;">
                    <input type="time" id="booking-time" required style="padding: 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 13px;">
                    <select id="booking-type" style="padding: 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 13px;">
                        <option value="property_visit">Property Visit</option>
                        <option value="consultation_call">Consultation Call</option>
                    </select>
                    <input type="text" id="booking-property" placeholder="Property IDs/Names (optional, comma separated)" style="padding: 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 13px;">
                    <button type="submit" style="padding: 10px; background: linear-gradient(135deg, ${this.config.colors.primary} 0%, ${this.config.colors.secondary} 100%); color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 13px; font-weight: 600;">Book Now</button>
                </form>
            `;

            messagesContainer.appendChild(bookingDiv);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;

            bookingDiv.querySelector('#re-ai-booking-form').addEventListener('submit', (e) => {
                e.preventDefault();
                const date = document.getElementById('booking-date').value;
                const time = document.getElementById('booking-time').value;
                const type = document.getElementById('booking-type').value;
                const property = document.getElementById('booking-property').value.trim();

                this.submitBooking({ date, time, type, property });
                bookingDiv.style.display = 'none';
            });
        }

        async submitBooking({ date, time, type, property }) {
            if (!this.lastLeadId) {
                this.addMessage('Please share your name/email first so we can confirm your booking.', 'bot');
                return;
            }

            const properties = property
                ? property.split(',').map((p) => p.trim()).filter(Boolean)
                : [];

            try {
                const response = await fetch(`${API_URL}/api/bookings`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        leadId: this.lastLeadId,
                        date,
                        time,
                        type,
                        properties,
                        agencyId: AGENCY_ID
                    })
                });

                const data = await response.json();
                if (data.success) {
                    this.addMessage(`✅ ${data.data.confirmationMessage}`, 'bot');
                } else {
                    this.addMessage(`Booking failed: ${data.error || 'Please try again.'}`, 'bot');
                }
            } catch (error) {
                console.error('Booking submission error:', error);
                this.addMessage('Booking request failed. Please try again in a moment.', 'bot');
            }
        }

        toggleChat() {
            const chatWindow = document.getElementById('re-ai-chat-window');
            this.isOpen = !this.isOpen;

            if (this.isOpen) {
                chatWindow.style.display = 'flex';
                document.getElementById('re-ai-message-input').focus();
            } else {
                chatWindow.style.display = 'none';
            }
        }

        // Styling Methods
        getContainerStyles() {
            return 'position: fixed; bottom: 20px; right: 20px; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; z-index: 9999;';
        }

        getToggleButtonStyles() {
            return `
                position: fixed;
                bottom: 20px;
                right: 20px;
                width: 60px;
                height: 60px;
                border-radius: 50%;
                background: linear-gradient(135deg, ${this.config.colors.primary} 0%, ${this.config.colors.secondary} 100%);
                color: white;
                border: none;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                box-shadow: 0 4px 20px rgba(30, 64, 175, 0.3);
                transition: all 0.3s ease;
                z-index: 10000;
                font-weight: bold;
            `;
        }

        getChatWindowStyles() {
            return `
                position: fixed;
                bottom: 90px;
                right: 20px;
                width: 380px;
                height: 500px;
                background: white;
                border-radius: 12px;
                box-shadow: 0 5px 40px rgba(0,0,0,0.16);
                display: none;
                flex-direction: column;
                z-index: 9999;
                overflow: hidden;
            `;
        }

        getHeaderStyles() {
            return `
                background: linear-gradient(135deg, ${this.config.colors.primary} 0%, ${this.config.colors.secondary} 100%);
                color: white;
                padding: 16px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: none;
            `;
        }

        getCloseButtonStyles() {
            return 'background: none; border: none; color: white; cursor: pointer; padding: 4px;';
        }

        getMessagesContainerStyles() {
            return 'flex: 1; overflow-y: auto; padding: 16px; background: white;';
        }

        getInputAreaStyles() {
            return 'padding: 12px; border-top: 1px solid #eee; background: white;';
        }

        getInputStyles() {
            return 'flex: 1; padding: 8px 12px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; outline: none;';
        }

        getSendButtonStyles() {
            return `
                background: linear-gradient(135deg, ${this.config.colors.primary} 0%, ${this.config.colors.secondary} 100%);
                color: white;
                border: none;
                border-radius: 6px;
                padding: 8px 14px;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.2s ease;
                font-weight: 600;
            `;
        }
    }

    // Initialize widget when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            new RealEstateAIChatWidget();
        });
    } else {
        new RealEstateAIChatWidget();
    }
})();
