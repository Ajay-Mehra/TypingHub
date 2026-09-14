import { API_CONFIG } from '../../config/api';
import { getAccessToken } from '../../utils/authToken';

export type DeletableType =
  | 'passage'
  | 'test'
  | 'question'
  | 'live_exam'
  | 'blog'
  | 'product'
  | 'order'
  | 'course'
  | 'coupon'
  | 'hero_slide'
  | 'notice';

export async function submitDeleteRequest(payload: {
  type: DeletableType;
  itemId: string;
  itemName: string;
}): Promise<void> {
  const token = getAccessToken();
  if (!token) throw new Error('No authentication token found');

  const response = await fetch(`${API_CONFIG.BASE_URL}/delete-requests`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Failed to create delete request');
  }
}

export async function deleteDirectlyOrRequest(options: {
  isSuperAdmin: boolean;
  type: DeletableType;
  itemId: string;
  itemName: string;
  confirmMessage: string;
  requestMessage?: string;
  executeDelete: () => Promise<void>;
}): Promise<'deleted' | 'requested' | 'cancelled'> {
  const requestMessage = options.requestMessage
    || `You cannot delete this directly. Send a deletion request for "${options.itemName}"? Super Admin will approve it.`;
  const confirmed = window.confirm(options.isSuperAdmin ? options.confirmMessage : requestMessage);
  if (!confirmed) return 'cancelled';

  if (options.isSuperAdmin) {
    await options.executeDelete();
    return 'deleted';
  }

  await submitDeleteRequest({
    type: options.type,
    itemId: options.itemId,
    itemName: options.itemName
  });
  return 'requested';
}
