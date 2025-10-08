from flask import Flask, render_template, request, jsonify
import requests
import json
import logging

app = Flask(__name__)
logging.basicConfig(level=logging.INFO)

# Default configuration
DEFAULT_CONFIG = {
    "session_id": "abc12d3",
    "agent_id": "RBIQWCJS29", 
    "alias_id": "TSTALIASID",
    "enable_trace": True
}

API_ENDPOINT = "https://hpl8ra527j.execute-api.us-east-1.amazonaws.com/default/aws-genai-app-july25"

@app.route('/')
def index():
    return render_template('index.html', config=DEFAULT_CONFIG)

@app.route('/api/chat', methods=['POST'])
def chat():
    try:
        data = request.get_json()
        
        # Build payload for AWS Bedrock
        payload = {
            "query": data.get('query', ''),
            "session_id": data.get('session_id', DEFAULT_CONFIG['session_id']),
            "agent_id": data.get('agent_id', DEFAULT_CONFIG['agent_id']),
            "alias_id": data.get('alias_id', DEFAULT_CONFIG['alias_id']),
            "enable_trace": data.get('enable_trace', DEFAULT_CONFIG['enable_trace'])
        }
        
        # Make request to AWS Bedrock
        response = requests.post(
            API_ENDPOINT,
            json=payload,
            headers={'Content-Type': 'application/json'},
            timeout=30
        )
        
        if response.status_code == 200:
            return jsonify({
                'success': True,
                'response': response.json(),
                'payload_sent': payload
            })
        else:
            return jsonify({
                'success': False,
                'error': f'API returned status {response.status_code}',
                'details': response.text
            }), response.status_code
            
    except requests.exceptions.RequestException as e:
        app.logger.error(f"Request error: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Network error occurred',
            'details': str(e)
        }), 500
    except Exception as e:
        app.logger.error(f"Unexpected error: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'An unexpected error occurred',
            'details': str(e)
        }), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)