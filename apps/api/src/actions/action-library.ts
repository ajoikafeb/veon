export interface ActionConfigField {
  key: string;
  label: string;
  type: 'text' | 'url' | 'number' | 'textarea' | 'tags';
  placeholder?: string;
  required?: boolean;
  min?: number;
  max?: number;
  defaultValue?: string | number;
}

export interface ProofRequirement {
  type: 'screenshot' | 'url' | 'text' | 'video';
  label: string;
  required: boolean;
}

export interface PlatformAction {
  id: string;
  name: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  recommendedReward: number;
  configFields: ActionConfigField[];
  proofRequirements: ProofRequirement[];
}

export interface PlatformLibrary {
  id: string;
  name: string;
  icon: string;
  color: string;
  actions: PlatformAction[];
}

export const ACTION_LIBRARY: PlatformLibrary[] = [
  {
    id: 'TWITTER',
    name: 'Twitter / X',
    icon: 'twitter',
    color: '#1DA1F2',
    actions: [
      {
        id: 'follow',
        name: 'Follow Account',
        description: 'Follow a Twitter/X account',
        difficulty: 'easy',
        recommendedReward: 10,
        configFields: [
          { key: 'username', label: 'Twitter Username', type: 'text', placeholder: '@username', required: true },
          { key: 'profileUrl', label: 'Profile URL', type: 'url', placeholder: 'https://x.com/username', required: false },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of follow', required: true }],
      },
      {
        id: 'like',
        name: 'Like Tweet',
        description: 'Like a specific tweet',
        difficulty: 'easy',
        recommendedReward: 5,
        configFields: [
          { key: 'tweetUrl', label: 'Tweet URL', type: 'url', placeholder: 'https://x.com/user/status/123', required: true },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of like', required: true }],
      },
      {
        id: 'retweet',
        name: 'Retweet',
        description: 'Retweet a specific tweet',
        difficulty: 'easy',
        recommendedReward: 10,
        configFields: [
          { key: 'tweetUrl', label: 'Tweet URL', type: 'url', placeholder: 'https://x.com/user/status/123', required: true },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of retweet', required: true }],
      },
      {
        id: 'quote_tweet',
        name: 'Quote Tweet',
        description: 'Quote a tweet with custom text',
        difficulty: 'medium',
        recommendedReward: 15,
        configFields: [
          { key: 'tweetUrl', label: 'Tweet URL', type: 'url', placeholder: 'https://x.com/user/status/123', required: true },
          { key: 'minChars', label: 'Minimum Characters', type: 'number', min: 1, max: 280, defaultValue: 10 },
          { key: 'maxChars', label: 'Maximum Characters', type: 'number', min: 1, max: 280, defaultValue: 280 },
          { key: 'forbiddenWords', label: 'Forbidden Words', type: 'tags', required: false },
        ],
        proofRequirements: [
          { type: 'screenshot', label: 'Screenshot of quote tweet', required: true },
          { type: 'url', label: 'Quote tweet URL', required: true },
        ],
      },
      {
        id: 'reply',
        name: 'Reply Tweet',
        description: 'Reply to a tweet with custom text',
        difficulty: 'medium',
        recommendedReward: 15,
        configFields: [
          { key: 'tweetUrl', label: 'Tweet URL', type: 'url', placeholder: 'https://x.com/user/status/123', required: true },
          { key: 'minChars', label: 'Minimum Characters', type: 'number', min: 1, max: 280, defaultValue: 10 },
          { key: 'maxChars', label: 'Maximum Characters', type: 'number', min: 1, max: 280, defaultValue: 280 },
          { key: 'forbiddenWords', label: 'Forbidden Words', type: 'tags', required: false },
        ],
        proofRequirements: [
          { type: 'screenshot', label: 'Screenshot of reply', required: true },
          { type: 'url', label: 'Reply URL', required: true },
        ],
      },
      {
        id: 'bookmark',
        name: 'Bookmark Tweet',
        description: 'Bookmark a specific tweet',
        difficulty: 'easy',
        recommendedReward: 5,
        configFields: [
          { key: 'tweetUrl', label: 'Tweet URL', type: 'url', placeholder: 'https://x.com/user/status/123', required: true },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of bookmark', required: true }],
      },
      {
        id: 'poll_vote',
        name: 'Vote Poll',
        description: 'Vote in a Twitter poll',
        difficulty: 'easy',
        recommendedReward: 10,
        configFields: [
          { key: 'pollUrl', label: 'Poll URL', type: 'url', placeholder: 'https://x.com/user/status/123', required: true },
          { key: 'voteOption', label: 'Vote Option', type: 'text', placeholder: 'Option to vote for', required: true },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of vote', required: true }],
      },
      {
        id: 'view_tweet',
        name: 'View Tweet',
        description: 'View a tweet (impressions)',
        difficulty: 'easy',
        recommendedReward: 2,
        configFields: [
          { key: 'tweetUrl', label: 'Tweet URL', type: 'url', placeholder: 'https://x.com/user/status/123', required: true },
          { key: 'viewDuration', label: 'View Duration (seconds)', type: 'number', min: 5, max: 60, defaultValue: 10 },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of view', required: true }],
      },
      {
        id: 'view_profile',
        name: 'View Profile',
        description: 'Visit a Twitter profile',
        difficulty: 'easy',
        recommendedReward: 3,
        configFields: [
          { key: 'profileUrl', label: 'Profile URL', type: 'url', placeholder: 'https://x.com/username', required: true },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of profile view', required: true }],
      },
    ],
  },
  {
    id: 'INSTAGRAM',
    name: 'Instagram',
    icon: 'instagram',
    color: '#E4405F',
    actions: [
      {
        id: 'follow',
        name: 'Follow Account',
        description: 'Follow an Instagram account',
        difficulty: 'easy',
        recommendedReward: 10,
        configFields: [
          { key: 'username', label: 'Instagram Username', type: 'text', placeholder: '@username', required: true },
          { key: 'profileUrl', label: 'Profile URL', type: 'url', placeholder: 'https://instagram.com/username', required: false },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of follow', required: true }],
      },
      {
        id: 'like',
        name: 'Like Post',
        description: 'Like an Instagram post',
        difficulty: 'easy',
        recommendedReward: 5,
        configFields: [
          { key: 'postUrl', label: 'Post URL', type: 'url', placeholder: 'https://instagram.com/p/...', required: true },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of like', required: true }],
      },
      {
        id: 'comment',
        name: 'Comment',
        description: 'Comment on an Instagram post',
        difficulty: 'medium',
        recommendedReward: 15,
        configFields: [
          { key: 'postUrl', label: 'Post URL', type: 'url', placeholder: 'https://instagram.com/p/...', required: true },
          { key: 'minChars', label: 'Minimum Characters', type: 'number', min: 2, max: 100, defaultValue: 5 },
          { key: 'suggestedComment', label: 'Suggested Comment', type: 'textarea', placeholder: 'Optional comment suggestion', required: false },
          { key: 'forbiddenWords', label: 'Forbidden Words', type: 'tags', required: false },
        ],
        proofRequirements: [
          { type: 'screenshot', label: 'Screenshot of comment', required: true },
          { type: 'url', label: 'Comment URL', required: true },
        ],
      },
      {
        id: 'save',
        name: 'Save Post',
        description: 'Save an Instagram post',
        difficulty: 'easy',
        recommendedReward: 8,
        configFields: [
          { key: 'postUrl', label: 'Post URL', type: 'url', placeholder: 'https://instagram.com/p/...', required: true },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of saved post', required: true }],
      },
      {
        id: 'share_story',
        name: 'Share Story',
        description: 'Share a post to Instagram Story',
        difficulty: 'medium',
        recommendedReward: 20,
        configFields: [
          { key: 'postUrl', label: 'Post URL', type: 'url', placeholder: 'https://instagram.com/p/...', required: true },
        ],
        proofRequirements: [
          { type: 'screenshot', label: 'Screenshot of story share', required: true },
          { type: 'video', label: 'Screen recording (optional)', required: false },
        ],
      },
      {
        id: 'watch_reel',
        name: 'Watch Reel',
        description: 'Watch an Instagram Reel',
        difficulty: 'easy',
        recommendedReward: 3,
        configFields: [
          { key: 'reelUrl', label: 'Reel URL', type: 'url', placeholder: 'https://instagram.com/reel/...', required: true },
          { key: 'watchDuration', label: 'Watch Duration (seconds)', type: 'number', min: 5, max: 60, defaultValue: 10 },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of viewed reel', required: true }],
      },
      {
        id: 'watch_story',
        name: 'Watch Story',
        description: 'Watch an Instagram Story',
        difficulty: 'easy',
        recommendedReward: 3,
        configFields: [
          { key: 'username', label: 'Account Username', type: 'text', placeholder: '@username', required: true },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of story view', required: true }],
      },
    ],
  },
  {
    id: 'TIKTOK',
    name: 'TikTok',
    icon: 'music',
    color: '#000000',
    actions: [
      {
        id: 'follow',
        name: 'Follow Creator',
        description: 'Follow a TikTok creator',
        difficulty: 'easy',
        recommendedReward: 10,
        configFields: [
          { key: 'username', label: 'TikTok Username', type: 'text', placeholder: '@username', required: true },
          { key: 'profileUrl', label: 'Profile URL', type: 'url', placeholder: 'https://tiktok.com/@username', required: false },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of follow', required: true }],
      },
      {
        id: 'like',
        name: 'Like Video',
        description: 'Like a TikTok video',
        difficulty: 'easy',
        recommendedReward: 5,
        configFields: [
          { key: 'videoUrl', label: 'Video URL', type: 'url', placeholder: 'https://tiktok.com/@user/video/...', required: true },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of like', required: true }],
      },
      {
        id: 'comment',
        name: 'Comment',
        description: 'Comment on a TikTok video',
        difficulty: 'medium',
        recommendedReward: 15,
        configFields: [
          { key: 'videoUrl', label: 'Video URL', type: 'url', placeholder: 'https://tiktok.com/@user/video/...', required: true },
          { key: 'minChars', label: 'Minimum Characters', type: 'number', min: 2, max: 100, defaultValue: 5 },
          { key: 'suggestedComment', label: 'Suggested Comment', type: 'textarea', required: false },
          { key: 'forbiddenWords', label: 'Forbidden Words', type: 'tags', required: false },
        ],
        proofRequirements: [
          { type: 'screenshot', label: 'Screenshot of comment', required: true },
          { type: 'url', label: 'Comment URL', required: true },
        ],
      },
      {
        id: 'favorite',
        name: 'Favorite',
        description: 'Favorite a TikTok video',
        difficulty: 'easy',
        recommendedReward: 5,
        configFields: [
          { key: 'videoUrl', label: 'Video URL', type: 'url', placeholder: 'https://tiktok.com/@user/video/...', required: true },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of favorite', required: true }],
      },
      {
        id: 'share',
        name: 'Share',
        description: 'Share a TikTok video',
        difficulty: 'easy',
        recommendedReward: 8,
        configFields: [
          { key: 'videoUrl', label: 'Video URL', type: 'url', placeholder: 'https://tiktok.com/@user/video/...', required: true },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of share', required: true }],
      },
      {
        id: 'watch',
        name: 'Watch Video',
        description: 'Watch a TikTok video fully',
        difficulty: 'easy',
        recommendedReward: 3,
        configFields: [
          { key: 'videoUrl', label: 'Video URL', type: 'url', placeholder: 'https://tiktok.com/@user/video/...', required: true },
          { key: 'watchDuration', label: 'Watch Duration (seconds)', type: 'number', min: 5, max: 180, defaultValue: 15 },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of viewed video', required: true }],
      },
    ],
  },
  {
    id: 'YOUTUBE',
    name: 'YouTube',
    icon: 'youtube',
    color: '#FF0000',
    actions: [
      {
        id: 'subscribe',
        name: 'Subscribe Channel',
        description: 'Subscribe to a YouTube channel',
        difficulty: 'easy',
        recommendedReward: 15,
        configFields: [
          { key: 'channelUrl', label: 'Channel URL', type: 'url', placeholder: 'https://youtube.com/@channel', required: true },
          { key: 'channelName', label: 'Channel Name', type: 'text', required: false },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of subscription', required: true }],
      },
      {
        id: 'like',
        name: 'Like Video',
        description: 'Like a YouTube video',
        difficulty: 'easy',
        recommendedReward: 5,
        configFields: [
          { key: 'videoUrl', label: 'Video URL', type: 'url', placeholder: 'https://youtube.com/watch?v=...', required: true },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of like', required: true }],
      },
      {
        id: 'comment',
        name: 'Comment',
        description: 'Comment on a YouTube video',
        difficulty: 'medium',
        recommendedReward: 15,
        configFields: [
          { key: 'videoUrl', label: 'Video URL', type: 'url', placeholder: 'https://youtube.com/watch?v=...', required: true },
          { key: 'minChars', label: 'Minimum Characters', type: 'number', min: 2, max: 500, defaultValue: 10 },
          { key: 'suggestedComment', label: 'Suggested Comment', type: 'textarea', required: false },
          { key: 'forbiddenWords', label: 'Forbidden Words', type: 'tags', required: false },
        ],
        proofRequirements: [
          { type: 'screenshot', label: 'Screenshot of comment', required: true },
          { type: 'url', label: 'Comment URL', required: true },
        ],
      },
      {
        id: 'watch',
        name: 'Watch Video',
        description: 'Watch a YouTube video',
        difficulty: 'easy',
        recommendedReward: 5,
        configFields: [
          { key: 'videoUrl', label: 'Video URL', type: 'url', placeholder: 'https://youtube.com/watch?v=...', required: true },
          { key: 'watchDuration', label: 'Watch Duration (seconds)', type: 'number', min: 10, max: 600, defaultValue: 30 },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of watched video', required: true }],
      },
      {
        id: 'share',
        name: 'Share Video',
        description: 'Share a YouTube video',
        difficulty: 'easy',
        recommendedReward: 8,
        configFields: [
          { key: 'videoUrl', label: 'Video URL', type: 'url', placeholder: 'https://youtube.com/watch?v=...', required: true },
          { key: 'platform', label: 'Share Platform', type: 'text', placeholder: 'Where to share', required: true },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of share', required: true }],
      },
    ],
  },
  {
    id: 'FACEBOOK',
    name: 'Facebook',
    icon: 'facebook',
    color: '#1877F2',
    actions: [
      {
        id: 'like_page',
        name: 'Like Page',
        description: 'Like a Facebook page',
        difficulty: 'easy',
        recommendedReward: 10,
        configFields: [
          { key: 'pageUrl', label: 'Page URL', type: 'url', placeholder: 'https://facebook.com/pagename', required: true },
          { key: 'pageName', label: 'Page Name', type: 'text', required: false },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of page like', required: true }],
      },
      {
        id: 'follow_page',
        name: 'Follow Page',
        description: 'Follow a Facebook page',
        difficulty: 'easy',
        recommendedReward: 10,
        configFields: [
          { key: 'pageUrl', label: 'Page URL', type: 'url', placeholder: 'https://facebook.com/pagename', required: true },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of follow', required: true }],
      },
      {
        id: 'like_post',
        name: 'Like Post',
        description: 'Like a Facebook post',
        difficulty: 'easy',
        recommendedReward: 5,
        configFields: [
          { key: 'postUrl', label: 'Post URL', type: 'url', placeholder: 'https://facebook.com/.../posts/...', required: true },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of like', required: true }],
      },
      {
        id: 'comment',
        name: 'Comment',
        description: 'Comment on a Facebook post',
        difficulty: 'medium',
        recommendedReward: 15,
        configFields: [
          { key: 'postUrl', label: 'Post URL', type: 'url', placeholder: 'https://facebook.com/.../posts/...', required: true },
          { key: 'minChars', label: 'Minimum Characters', type: 'number', min: 2, max: 200, defaultValue: 5 },
          { key: 'suggestedComment', label: 'Suggested Comment', type: 'textarea', required: false },
          { key: 'forbiddenWords', label: 'Forbidden Words', type: 'tags', required: false },
        ],
        proofRequirements: [
          { type: 'screenshot', label: 'Screenshot of comment', required: true },
          { type: 'url', label: 'Comment URL', required: true },
        ],
      },
      {
        id: 'share',
        name: 'Share Post',
        description: 'Share a Facebook post',
        difficulty: 'medium',
        recommendedReward: 12,
        configFields: [
          { key: 'postUrl', label: 'Post URL', type: 'url', placeholder: 'https://facebook.com/.../posts/...', required: true },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of share', required: true }],
      },
      {
        id: 'join_group',
        name: 'Join Group',
        description: 'Join a Facebook group',
        difficulty: 'easy',
        recommendedReward: 10,
        configFields: [
          { key: 'groupUrl', label: 'Group URL', type: 'url', placeholder: 'https://facebook.com/groups/...', required: true },
          { key: 'groupName', label: 'Group Name', type: 'text', required: false },
        ],
        proofRequirements: [{ type: 'screenshot', label: 'Screenshot of group join', required: true }],
      },
    ],
  },
];

export function getPlatformLibrary(platformId: string): PlatformLibrary | undefined {
  return ACTION_LIBRARY.find((p) => p.id === platformId);
}

export function getActionById(platformId: string, actionId: string): PlatformAction | undefined {
  const platform = getPlatformLibrary(platformId);
  return platform?.actions.find((a) => a.id === actionId);
}

export function calculateDifficulty(reward: number): 'easy' | 'medium' | 'hard' {
  if (reward <= 10) return 'easy';
  if (reward <= 20) return 'medium';
  return 'hard';
}

export function getRecommendedReward(actions: { actionId: string; platform: string }[]): number {
  let total = 0;
  for (const a of actions) {
    const action = getActionById(a.platform, a.actionId);
    if (action) total += action.recommendedReward;
  }
  return total;
}

export interface CampaignActionConfig {
  actionId: string;
  config: Record<string, any>;
}

export interface CampaignActionsPayload {
  actions: CampaignActionConfig[];
}

export interface WorkerRequirements {
  minTier?: string;
  minReputation?: number;
  country?: string;
  language?: string;
  trustedOnly?: boolean;
  workerGroupId?: string;
  maxActiveTasks?: number;
}

export interface CampaignSettings {
  name: string;
  description?: string;
  rewardPerTask: number;
  workerNeeded: number;
  endDate?: string;
  visibility: 'PUBLIC' | 'PRIVATE' | 'INVITE_ONLY';
  claimTimeoutHours?: number;
  dailyWorkerLimit?: number;
  autoClose?: boolean;
  enableAppeal?: boolean;
}

export function validateCampaignActions(platformId: string, actions: CampaignActionConfig[]): string[] {
  const errors: string[] = [];
  const platform = getPlatformLibrary(platformId);
  if (!platform) {
    errors.push(`Unknown platform: ${platformId}`);
    return errors;
  }

  for (const ca of actions) {
    const actionDef = getActionById(platformId, ca.actionId);
    if (!actionDef) {
      errors.push(`Unknown action: ${ca.actionId} for platform ${platformId}`);
      continue;
    }
    for (const field of actionDef.configFields) {
      if (field.required && !ca.config[field.key]) {
        errors.push(`${actionDef.name}: "${field.label}" is required`);
      }
    }
  }

  return errors;
}

export function calculateCampaignCost(rewardPerTask: number, workerNeeded: number, feePercent: number = 10) {
  const rewardTotal = rewardPerTask * workerNeeded;
  const fee = Math.ceil(rewardTotal * (feePercent / 100));
  const total = rewardTotal + fee;
  return { rewardTotal, fee, total };
}
