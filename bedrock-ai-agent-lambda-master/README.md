# Grand Hotel Concierge - AI Assistant

A luxury hotel management system powered by AWS Bedrock AI, designed specifically for 5-star hotel dining experiences. This elegant web application enables guests to make table reservations, explore menu recommendations, and receive personalized culinary suggestions.

## Features

- **Luxury Hotel UI**: Elegant, responsive interface with premium styling and hotel-themed icons
- **Table Reservations**: Seamless booking system for restaurant tables
- **Menu Recommendations**: AI-powered food and wine pairing suggestions
- **Culinary Expertise**: Personalized dining recommendations based on preferences
- **Real-time Configuration**: Modify session_id, agent_id, alias_id, and enable_trace settings
- **Quick Actions**: One-click buttons for common requests (table booking, menu recommendations)
- **Professional Chat Interface**: Hotel concierge-style conversation experience

## Quick Start

1. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

2. **Run the Application**:
   ```bash
   python app.py
   ```

3. **Access the Interface**:
   Open your browser and navigate to `http://localhost:5000`

## Configuration

The application comes with default configuration values:
- **Session ID**: `abc12d3`
- **Agent ID**: `RBIQWCJS29`
- **Alias ID**: `TSTALIASID`
- **Enable Trace**: `true`

You can modify these values in real-time using the configuration panel on the left side of the interface.

## API Endpoint

The application connects to:
```
https://hpl8ra527j.execute-api.us-east-1.amazonaws.com/default/aws-genai-app-july25
```

## Usage

1. **Configure Settings**: Use the left panel to adjust your session, agent, and alias IDs
2. **Send Messages**: Type your query in the chat input and press Enter or click the send button
3. **View Responses**: See both the AI response and the request payload that was sent
4. **Reset Configuration**: Use the "Reset to Defaults" button to restore original settings

## Example Queries

**Table Reservations:**
- "Hi, I am Raj. I want to create a booking for 2 people, at 8pm on the 5th of September 2025."
- "What are your available time slots for tonight?"
- "Can you help me modify my booking to 7:30 PM?"

**Menu & Food Recommendations:**
- "What are your signature dishes?"
- "Can you recommend wine pairings for seafood?"
- "Do you have vegetarian options available?"
- "What's the chef's special today?"

**Dietary Requirements:**
- "I have gluten-free dietary restrictions, what can you recommend?"
- "Are there any vegan options on your menu?"
- "What dishes would you suggest for someone with nut allergies?"

## Project Structure

```
├── app.py              # Main Flask application
├── requirements.txt    # Python dependencies
├── templates/
│   └── index.html     # Main HTML template
├── static/
│   ├── style.css      # Custom CSS styles
│   └── script.js      # JavaScript functionality
└── README.md          # This file
```

## Error Handling

The application includes comprehensive error handling for:
- Network connectivity issues
- API response errors
- Invalid configuration
- Timeout scenarios

All errors are displayed in the chat interface with detailed information to help with troubleshooting.