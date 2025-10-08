import json
import boto3
import logging
import pprint
from datetime import datetime

# Initialize Bedrock client
bedrock_agent_runtime_client = boto3.client("bedrock-agent-runtime")

logging.basicConfig(
    format='[%(asctime)s] p%(process)s {%(filename)s:%(lineno)d} %(levelname)s - %(message)s',
    level=logging.INFO
)
logger = logging.getLogger(__name__)


# Custom JSON encoder for datetime
class DateTimeEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, datetime):
            return obj.isoformat()
        return super().default(obj)


def lambda_handler(event, context):
    """
    AWS Lambda entry point (API Gateway).
    Incoming event has .body (string), which contains query, session_id, agent_id, alias_id.
    """

    try:
        # Parse the body from API Gateway
        body = event.get("body")
        if body:
            body = json.loads(body)
        else:
            body = {}

        query = body.get("query")
        session_id = body.get("session_id")
        agent_id = body.get("agent_id")
        alias_id = body.get("alias_id")
        enable_trace = body.get("enable_trace", False)
        session_state = body.get("session_state", {})

        if not all([query, session_id, agent_id, alias_id]):
            return {
                "statusCode": 400,
                "body": json.dumps({"error": "Missing required parameters"})
            }

        # Call Bedrock Agent Runtime
        agent_response = bedrock_agent_runtime_client.invoke_agent(
            inputText=query,
            agentId=agent_id,
            agentAliasId=alias_id,
            sessionId=session_id,
            enableTrace=enable_trace,
            endSession=False,
            sessionState=session_state
        )

        if enable_trace:
            logger.info(pprint.pformat(agent_response))

        event_stream = agent_response["completion"]

        # Collect all streamed chunks
        agent_answer_parts = []
        for e in event_stream:
            if "chunk" in e:
                data = e["chunk"]["bytes"]
                agent_answer_parts.append(data.decode("utf-8"))
            elif "trace" in e and enable_trace:
                logger.info(json.dumps(e["trace"], indent=2, cls=DateTimeEncoder))

        agent_answer = "".join(agent_answer_parts) if agent_answer_parts else None

        return {
            "statusCode": 200,
            "body": json.dumps({
                "answer": agent_answer,
                "session_id": session_id
            }, cls=DateTimeEncoder)
        }

    except Exception as e:
        logger.error(f"Error invoking agent: {str(e)}")
        return {
            "statusCode": 500,
            "body": json.dumps({"error": str(e)})
        }
