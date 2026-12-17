import { MAIL_FROM } from '../../config/server-config.js';

export const workspaceJoinMail = (workspaceName) => {
  return {
    from: MAIL_FROM,
    subject: 'You have been added to workspace',
    text: `You have been added to workspace ${workspaceName}`
  };
};
