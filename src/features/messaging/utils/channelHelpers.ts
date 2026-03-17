export function buildJobChannelName(jobId: string) {
  return 'job:' + jobId + ':messages';
}

export function buildTypingChannelName(conversationId: string) {
  return 'conversation:' + conversationId + ':typing';
}
