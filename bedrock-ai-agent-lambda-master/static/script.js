// Default configuration
const DEFAULT_CONFIG = {
    session_id: "abc12d3",
    agent_id: "RBIQWCJS29",
    alias_id: "TSTALIASID",
    enable_trace: true
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function () {
    // Focus on message input
    document.getElementById('messageInput').focus();
});

// Handle Enter key press in textarea
function handleKeyPress(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

// Send quick message from buttons
function sendQuickMessage(message) {
    const messageInput = document.getElementById('messageInput');
    messageInput.value = message;
    sendMessage();
}

// Send message to the AI agent
async function sendMessage() {
    const messageInput = document.getElementById('messageInput');
    const message = messageInput.value.trim();

    if (!message) {
        return;
    }

    // Get current configuration
    const config = getCurrentConfig();

    // Clear input and disable send button
    messageInput.value = '';
    const sendBtn = document.getElementById('sendBtn');
    const originalBtnContent = sendBtn.innerHTML;
    sendBtn.innerHTML = '<div class="loading"></div>';
    sendBtn.disabled = true;

    // Add user message to chat
    addMessage(message, 'user');

    try {
        // Prepare payload
        const payload = {
            query: message,
            ...config
        };

        // Send request to Flask backend
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (data.success) {
            // Add bot response with formatted content
            addMessage(data.response, 'bot', data.payload_sent);
        } else {
            // Add error message
            addMessage(`Error: ${data.error}`, 'error', data.details);
        }

    } catch (error) {
        console.error('Error:', error);
        addMessage(`Network Error: ${error.message}`, 'error');
    } finally {
        // Re-enable send button
        sendBtn.innerHTML = originalBtnContent;
        sendBtn.disabled = false;
        messageInput.focus();
    }
}

// Add message to chat interface
function addMessage(content, type, additionalInfo = null) {
    const chatMessages = document.getElementById('chatMessages');

    // Remove welcome message if it exists
    const welcomeMessage = chatMessages.querySelector('.welcome-message');
    if (welcomeMessage) {
        welcomeMessage.remove();
    }

    const messageDiv = document.createElement('div');
    messageDiv.className = `message message-${type}`;

    const timestamp = new Date().toLocaleTimeString();

    let messageContent = '';

    if (type === 'user') {
        messageContent = `
            <div class="message-content">${escapeHtml(content)}</div>
            <div class="message-timestamp">You • ${timestamp}</div>
        `;
    } else if (type === 'bot') {
        const formattedResponse = formatApiResponse(content);

        messageContent = `
            <div class="message-content">
                <strong><i class="fas fa-concierge-bell me-1 text-warning"></i>Hotel Concierge:</strong>
                ${formattedResponse}
            </div>
            <div class="message-timestamp">Hotel Concierge • ${timestamp}</div>
        `;

        if (additionalInfo) {
            messageContent += `
                <div class="payload-info">
                    <small><strong><i class="fas fa-paper-plane me-1"></i>Request Payload:</strong></small>
                    <div class="response-json">${JSON.stringify(additionalInfo, null, 2)}</div>
                </div>
            `;
        }
    } else if (type === 'error') {
        messageContent = `
            <div class="message-content">
                <strong><i class="fas fa-exclamation-triangle me-1"></i>Error:</strong><br>
                ${escapeHtml(content)}
            </div>
            <div class="message-timestamp">System • ${timestamp}</div>
        `;

        if (additionalInfo) {
            messageContent += `
                <div class="payload-info">
                    <small><strong>Details:</strong></small>
                    <div class="response-json">${escapeHtml(additionalInfo)}</div>
                </div>
            `;
        }
    }

    messageDiv.innerHTML = messageContent;
    chatMessages.appendChild(messageDiv);

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Get current configuration from form
function getCurrentConfig() {
    return {
        session_id: document.getElementById('sessionId').value,
        agent_id: document.getElementById('agentId').value,
        alias_id: document.getElementById('aliasId').value,
        enable_trace: document.getElementById('enableTrace').checked
    };
}

// Reset configuration to defaults
function resetToDefaults() {
    document.getElementById('sessionId').value = DEFAULT_CONFIG.session_id;
    document.getElementById('agentId').value = DEFAULT_CONFIG.agent_id;
    document.getElementById('aliasId').value = DEFAULT_CONFIG.alias_id;
    document.getElementById('enableTrace').checked = DEFAULT_CONFIG.enable_trace;
}

// Format API response for better readability
function formatApiResponse(response) {
    if (!response) {
        return '<div class="alert alert-warning">No response received</div>';
    }

    // If it's a string, try to parse as JSON
    if (typeof response === 'string') {
        try {
            response = JSON.parse(response);
        } catch (e) {
            // If not JSON, return as formatted text
            return `<div class="response-text">${escapeHtml(response)}</div>`;
        }
    }

    // If it's an object, format it nicely
    if (typeof response === 'object') {
        let formattedHtml = '<div class="response-container">';

        // Check for common AWS Bedrock response fields
        if (response.output && response.output.text) {
            formattedHtml += `
                <div class="response-section">
                    <div class="response-label"><i class="fas fa-comment-dots me-1"></i>Agent Response:</div>
                    <div class="response-text">${escapeHtml(response.output.text)}</div>
                </div>
            `;
        }

        if (response.sessionId) {
            formattedHtml += `
                <div class="response-section">
                    <div class="response-label"><i class="fas fa-id-card me-1"></i>Session ID:</div>
                    <div class="response-value">${escapeHtml(response.sessionId)}</div>
                </div>
            `;
        }

        if (response.trace && response.trace.length > 0) {
            formattedHtml += `
                <div class="response-section">
                    <div class="response-label"><i class="fas fa-route me-1"></i>Trace Information:</div>
                    <div class="trace-container">
            `;

            response.trace.forEach((traceItem, index) => {
                if (traceItem.orchestrationTrace) {
                    const trace = traceItem.orchestrationTrace;
                    formattedHtml += `
                        <div class="trace-item">
                            <strong>Step ${index + 1}:</strong> ${escapeHtml(trace.invocationType || 'Unknown')}
                            ${trace.modelInvocationInput ? `<br><small>Input: ${escapeHtml(JSON.stringify(trace.modelInvocationInput, null, 2))}</small>` : ''}
                        </div>
                    `;
                }
            });

            formattedHtml += '</div></div>';
        }

        // Show raw JSON for debugging (collapsible)
        formattedHtml += `
            <div class="response-section">
                <div class="response-label">
                    <button class="btn btn-sm btn-outline-secondary" type="button" data-bs-toggle="collapse" data-bs-target="#rawJson${Date.now()}" aria-expanded="false">
                        <i class="fas fa-code me-1"></i>Show Raw Response
                    </button>
                </div>
                <div class="collapse" id="rawJson${Date.now()}">
                    <div class="response-json mt-2">${JSON.stringify(response, null, 2)}</div>
                </div>
            </div>
        `;

        formattedHtml += '</div>';
        return formattedHtml;
    }

    // Fallback for other types
    return `<div class="response-text">${escapeHtml(String(response))}</div>`;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    if (typeof text !== 'string') {
        text = String(text);
    }
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, function (m) { return map[m]; });
}