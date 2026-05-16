export type SpeakerRole = "agent" | "customer";

export interface CallTurn {
  turn_id: string;
  role: SpeakerRole;
  speaker: string;
  start_ms: number;
  end_ms: number;
  text: string;
  asr_confidence: number;
}

export interface CallTranscript {
  call_id: string;
  agent_id: string;
  agent_name: string;
  customer_id: string;
  business_type: string;
  call_time: string;
  duration_seconds: number;
  metadata: {
    channel: string;
    scenario: string;
    region: string;
    asr_engine: string;
    [key: string]: unknown;
  };
  turns: CallTurn[];
}
