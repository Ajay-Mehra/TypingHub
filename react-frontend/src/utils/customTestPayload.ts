import { isDevanagariText } from '../typing/hindiKeymaps';
export function customTestPayload(value: unknown) {
  if (!value || typeof value !== 'object') return null;
  const item=value as Record<string,unknown>;
  if(typeof item.passage!=='string'||!item.passage.trim()||item.passage.length>100000)return null;
  const duration=typeof item.duration==='number' && Number.isFinite(item.duration) && item.duration>=60 && item.duration<=3600 ? Math.floor(item.duration) : 300;
  const hindiKeyboard=item.hindiKeyboard==='inscript'||item.hindiKeyboard==='krutidev'?item.hindiKeyboard:'remington';
  return {passage:item.passage.trim(),duration,isHindi:isDevanagariText(item.passage),hindiKeyboard} as const;
}
