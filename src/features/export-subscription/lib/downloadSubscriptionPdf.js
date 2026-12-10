import { createSubscriptionDocument } from '../../../entities/subscription';
import { downloadPdf } from '../../../shared/lib/downloadPdf';

export function downloadSubscriptionPdf(total, months) {
  return downloadPdf(
    createSubscriptionDocument(total, months),
    'vivi-subscription.pdf',
  );
}
