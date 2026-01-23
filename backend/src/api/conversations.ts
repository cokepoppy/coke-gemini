import { Router } from 'express';
import { requireAuth, AuthedRequest } from '../middleware/require-auth.js';
import {
  listConversations,
  createConversation,
  getConversation,
  deleteConversation,
  addMessage,
  isConversationOwnedByUser,
} from '../services/conversations.js';
import { generateChatReply } from '../services/generation.js';

export const conversationsRouter = Router();

conversationsRouter.use(requireAuth);

conversationsRouter.get('/', async (req: AuthedRequest, res, next) => {
  try {
    const conversations = await listConversations(req.user!.id);
    res.json(conversations);
  } catch (error) {
    next(error);
  }
});

conversationsRouter.post('/', async (req: AuthedRequest, res, next) => {
  try {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : 'New chat';
    const conversation = await createConversation(req.user!.id, title || 'New chat');
    res.status(201).json(conversation);
  } catch (error) {
    next(error);
  }
});

conversationsRouter.get('/:conversationId', async (req: AuthedRequest, res, next) => {
  try {
    const data = await getConversation(req.user!.id, req.params.conversationId);
    if (!data) {
      res.status(404).json({ message: 'Conversation not found.' });
      return;
    }
    res.json(data);
  } catch (error) {
    next(error);
  }
});

conversationsRouter.delete('/:conversationId', async (req: AuthedRequest, res, next) => {
  try {
    await deleteConversation(req.user!.id, req.params.conversationId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

conversationsRouter.post('/:conversationId/messages', async (req: AuthedRequest, res, next) => {
  try {
    const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
    const model = req.body?.model === 'flash' || req.body?.model === 'lite' ? req.body.model : 'pro';
    if (!content) {
      res.status(400).json({ message: 'Message content is required.' });
      return;
    }

    const ownsConversation = await isConversationOwnedByUser(req.user!.id, req.params.conversationId);
    if (!ownsConversation) {
      res.status(404).json({ message: 'Conversation not found.' });
      return;
    }

    const userMessage = await addMessage(req.params.conversationId, 'user', content);
    const reply = await generateChatReply(content, model);
    const modelMessage = await addMessage(req.params.conversationId, 'model', reply);

    res.json({ userMessage, modelMessage });
  } catch (error) {
    next(error);
  }
});
