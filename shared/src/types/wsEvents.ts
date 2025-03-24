export type WSEvent = 'init_captcha' | 'task_assigned' | 'captcha_complete';

export interface WSMessageBase<T, E extends WSEvent> {
  event: E;
  data: T;
}

export type WSMessage = WSClientToServer | WSServerToClient;

export type WSClientToServer = InitCaptchaMessage;
export type WSServerToClient = TaskAssignedMessage | CaptchaCompleteMessage;

export type InitCaptchaMessage = WSMessageBase<InitCaptcha, 'init_captcha'>;
export type TaskAssignedMessage = WSMessageBase<TaskAssigned, 'task_assigned'>;
export type CaptchaCompleteMessage = WSMessageBase<CaptchaComplete, 'captcha_complete'>;

export interface InitCaptcha {
  userId: string;
  mode: 'labeling' | 'labeling_and_bot_detection' | 'bot_detection';
}

export interface TaskAssigned {
  project: string;
  taskId: string;
}

export interface CaptchaComplete {
  status: 'done' | 'fail' | 'error';
  type: 'box' | 'ranking' | 'classification';
  data: [];
}

export interface CaptchaComplete {
  status: 'done' | 'fail' | 'error';
  message?: string;
}
