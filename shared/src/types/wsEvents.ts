export type WSEvent = 'init_captcha' | 'task_assigned' | 'task_completed' | 'captcha_complete';

export interface WSMessageBase<T, E extends WSEvent> {
  event: E;
  data: T;
}

export type WSMessage = WSClientToServer | WSServerToClient;

export type WSClientToServer = InitCaptchaMessage | TasksCompletedMessage;
export type WSServerToClient = TaskAssignedMessage | CaptchaCompleteMessage;

export type InitCaptchaMessage = WSMessageBase<InitCaptcha, 'init_captcha'>;
export type TaskAssignedMessage = WSMessageBase<TaskAssigned, 'task_assigned'>;
export type TasksCompletedMessage = WSMessageBase<TasksCompleted, 'task_completed'>;
export type CaptchaCompleteMessage = WSMessageBase<CaptchaComplete, 'captcha_complete'>;

export interface InitCaptcha {
  token: string;
  mode: 'labeling' | 'labeling_and_bot_detection' | 'bot_detection';
}

export interface TaskAssigned {
  project: string;
  taskId: string;
  lsfConfig: any;
}

export interface TasksCompleted {
  token: string;
  project: string;
  taskId: string;
  data: any[];
}
export interface CaptchaComplete {
  status: 'done' | 'fail' | 'error';
  message?: string;
}
