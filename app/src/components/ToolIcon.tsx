// Icon màu của công cụ/nhóm (Fluent Emoji Flat): tên lấy từ danh mục, ảnh SVG do backend phục vụ.
import { apiUrl } from '../lib/api';

export default function ToolIcon({ name, size = 22, className }: { name: string; size?: number; className?: string }) {
  return (
    <img
      className={'tool-icon' + (className ? ' ' + className : '')}
      src={apiUrl(`/api/icon/${encodeURIComponent(name)}.svg`)}
      width={size}
      height={size}
      alt=""
      aria-hidden
      decoding="async"
      draggable={false}
    />
  );
}
