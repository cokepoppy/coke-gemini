import { Router } from 'express';
import multer from 'multer';
import { requireAuth, AuthedRequest } from '../middleware/require-auth.js';
import {
  listPresentations,
  createPresentation,
  deletePresentation,
  getPresentation,
  createGeneratedPresentation,
} from '../services/presentations.js';
import { generatePresentationHtml } from '../services/generation.js';

export const presentationsRouter = Router();
const upload = multer({ limits: { fileSize: 2 * 1024 * 1024 } });

presentationsRouter.use(requireAuth);

presentationsRouter.get('/', async (req: AuthedRequest, res, next) => {
  try {
    const presentations = await listPresentations(req.user!.id);
    res.json(presentations);
  } catch (error) {
    next(error);
  }
});

presentationsRouter.post('/', async (req: AuthedRequest, res, next) => {
  try {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    const templateId = typeof req.body?.templateId === 'string' ? req.body.templateId : 'business';

    if (!prompt) {
      res.status(400).json({ message: 'Prompt is required.' });
      return;
    }

    const contentHtml = await generatePresentationHtml(prompt, templateId);
    const presentation = await createGeneratedPresentation({
      userId: req.user!.id,
      title: title || prompt,
      templateId,
      contentHtml,
      promptSummary: prompt.slice(0, 120),
    });
    res.status(201).json(presentation);
  } catch (error) {
    next(error);
  }
});

presentationsRouter.post('/upload', upload.single('file'), async (req: AuthedRequest, res, next) => {
  try {
    if (!req.file) {
      res.status(400).json({ message: 'File is required.' });
      return;
    }
    const content = req.file.buffer.toString('utf-8');
    if (!content.trim()) {
      res.status(400).json({ message: 'File content is empty.' });
      return;
    }
    const presentation = await createPresentation({
      userId: req.user!.id,
      title: req.file.originalname.replace(/\\.html$/i, ''),
      templateId: 'uploaded',
      contentHtml: content,
      source: 'uploaded',
    });
    res.status(201).json(presentation);
  } catch (error) {
    next(error);
  }
});

presentationsRouter.get('/:presentationId', async (req: AuthedRequest, res, next) => {
  try {
    const presentation = await getPresentation(req.user!.id, req.params.presentationId);
    if (!presentation) {
      res.status(404).json({ message: 'Presentation not found.' });
      return;
    }
    res.json(presentation);
  } catch (error) {
    next(error);
  }
});

presentationsRouter.delete('/:presentationId', async (req: AuthedRequest, res, next) => {
  try {
    await deletePresentation(req.user!.id, req.params.presentationId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
