import type { ReactNode } from "react";

type IconProps = {
  size?: number;
  className?: string;
};

function Glyph({
  size = 16,
  className,
  children,
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

export const BoldIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M8 5h5.3a3.6 3.6 0 0 1 0 7.2H8z" />
    <path d="M8 12.2h6.1a3.65 3.65 0 0 1 0 7.3H8z" />
  </Glyph>
);

export const ItalicIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M19 4h-8M13 20H5M15 4 9 20" />
  </Glyph>
);

export const StrikeIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M6 12h12" />
    <path d="M16.4 6.6A5 5 0 0 0 12.3 5c-2.8 0-4.5 1.4-4.5 3.3 0 1.2.7 2.2 2.2 2.9" />
    <path d="M8.4 17.3a5.5 5.5 0 0 0 3.8 1.4c2.7 0 4.4-1.4 4.4-3.4" />
  </Glyph>
);

export const QuoteIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M9.5 6.8C7 8 5.6 10 5.6 12.4v4.8h4.9v-4.9H7.7c0-1.5.7-2.7 2.2-3.4z" />
    <path d="M19 6.8c-2.5 1.2-3.9 3.2-3.9 5.6v4.8h4.9v-4.9h-2.8c0-1.5.7-2.7 2.2-3.4z" />
  </Glyph>
);

export const ListIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M9 6h11M9 12h11M9 18h11" />
    <path d="M4.6 6h.01M4.6 12h.01M4.6 18h.01" strokeWidth={2.6} />
  </Glyph>
);

export const OrderedListIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M9.5 6h10.5M9.5 12h10.5M9.5 18h10.5" />
    <path d="M4 5.6 5.4 5v4.2M4 9.2h2.8" strokeWidth={1.4} />
    <path d="M4 14.2c0-.8.6-1.3 1.3-1.3s1.3.5 1.3 1.2c0 1.2-2.6 2-2.6 3.5h2.7" strokeWidth={1.4} />
  </Glyph>
);

export const TaskIcon = (props: IconProps) => (
  <Glyph {...props}>
    <rect x="3.4" y="4.4" width="17.2" height="15.2" rx="3.2" />
    <path d="m7.6 12.1 2.5 2.4 5-5.2" />
  </Glyph>
);

export const CodeIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="m9 8-4.2 4L9 16M15 8l4.2 4L15 16" />
  </Glyph>
);

export const CodeBlockIcon = (props: IconProps) => (
  <Glyph {...props}>
    <rect x="3" y="4.6" width="18" height="14.8" rx="3" />
    <path d="m7.6 9.8 2.2 2.2-2.2 2.2M12.4 14.2h4" />
  </Glyph>
);

export const LinkIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M10.4 13.6a3.5 3.5 0 0 0 5 0l2.4-2.4a3.54 3.54 0 0 0-5-5L11.4 7.6" />
    <path d="M13.6 10.4a3.5 3.5 0 0 0-5 0L6.2 12.8a3.54 3.54 0 0 0 5 5l1.4-1.4" />
  </Glyph>
);

export const ImageIcon = (props: IconProps) => (
  <Glyph {...props}>
    <rect x="3" y="4.6" width="18" height="14.8" rx="3" />
    <circle cx="8.6" cy="9.7" r="1.5" />
    <path d="m4.4 17.6 4.2-4a2 2 0 0 1 2.8 0l3 2.9M14 15.2l1.6-1.5a2 2 0 0 1 2.8 0l1.8 1.7" />
  </Glyph>
);

export const TableIcon = (props: IconProps) => (
  <Glyph {...props}>
    <rect x="3" y="4.6" width="18" height="14.8" rx="3" />
    <path d="M3 9.6h18M3 14.4h18M9.2 9.6v9.8M14.8 9.6v9.8" />
  </Glyph>
);

export const DividerIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M3 12h4.4M9.8 12h4.4M16.6 12H21" strokeWidth={2.2} />
  </Glyph>
);

export const UndoIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M9 14 4 9l5-5" />
    <path d="M4.5 9H13a6 6 0 0 1 0 12h-3" />
  </Glyph>
);

export const RedoIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="m15 14 5-5-5-5" />
    <path d="M19.5 9H11a6 6 0 0 0 0 12h3" />
  </Glyph>
);

export const SunIcon = (props: IconProps) => (
  <Glyph {...props}>
    <circle cx="12" cy="12" r="3.7" />
    <path d="M12 2.6v2M12 19.4v2M2.6 12h2M19.4 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" />
  </Glyph>
);

export const MoonIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M20 14.4A8.2 8.2 0 0 1 9.6 4 8.5 8.5 0 1 0 20 14.4Z" />
  </Glyph>
);

export const DownloadIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M12 3.6v10.2m0 0 3.9-3.9M12 13.8 8.1 9.9" />
    <path d="M4.6 16.2v2.2a1.6 1.6 0 0 0 1.6 1.6h11.6a1.6 1.6 0 0 0 1.6-1.6v-2.2" />
  </Glyph>
);

export const UploadIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M12 14.4V4.2m0 0 3.9 3.9M12 4.2 8.1 8.1" />
    <path d="M4.6 16.2v2.2a1.6 1.6 0 0 0 1.6 1.6h11.6a1.6 1.6 0 0 0 1.6-1.6v-2.2" />
  </Glyph>
);

export const ChevronDownIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="m6.5 9.5 5.5 5.2 5.5-5.2" />
  </Glyph>
);

export const CopyIcon = (props: IconProps) => (
  <Glyph {...props}>
    <rect x="9" y="9" width="11.4" height="11.4" rx="2.6" />
    <path d="M15.2 5.6A2.2 2.2 0 0 0 13.2 3.6H6.6A2.6 2.6 0 0 0 4 6.2v6.6a2.2 2.2 0 0 0 1.6 2" />
  </Glyph>
);

export const FileTextIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M13.4 3.6H7.6a2 2 0 0 0-2 2v12.8a2 2 0 0 0 2 2h8.8a2 2 0 0 0 2-2V8.6z" />
    <path d="M13.4 3.6v5h5M8.4 12.4h6.4M8.4 16h4.4" />
  </Glyph>
);

export const FileCodeIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M13.4 3.6H7.6a2 2 0 0 0-2 2v12.8a2 2 0 0 0 2 2h8.8a2 2 0 0 0 2-2V8.6z" />
    <path d="M13.4 3.6v5h5M10.2 12.6 8.6 14.4l1.6 1.8M13.6 12.6l1.6 1.8-1.6 1.8" />
  </Glyph>
);

export const PrinterIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M7.2 8.8V4.4h9.6v4.4" />
    <rect x="4" y="8.8" width="16" height="7.4" rx="2.2" />
    <path d="M7.2 14h9.6v5.8H7.2z" />
  </Glyph>
);

export const CloseIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="m6.4 6.4 11.2 11.2M17.6 6.4 6.4 17.6" />
  </Glyph>
);

export const CheckIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="m4.8 12.6 4.8 4.8L19.4 6.6" />
  </Glyph>
);

export const SparkIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M11.4 4.2 13 8.6l4.4 1.6L13 11.8l-1.6 4.4-1.6-4.4L5.4 10.2 9.8 8.6z" />
    <path d="m18.4 15 .7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z" />
  </Glyph>
);

export const ArrowUpRightIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M7 17 17 7M9.2 7H17v7.8" />
  </Glyph>
);

export const KeyboardIcon = (props: IconProps) => (
  <Glyph {...props}>
    <rect x="2.6" y="6" width="18.8" height="12" rx="2.6" />
    <path d="M6 10h.01M9.4 10h.01M12.8 10h.01M16.2 10h.01M6 13.4h.01M9.4 13.4h.01M12.8 13.4h.01M16.2 13.4h.01M8 16.2h8" />
  </Glyph>
);

export const BookIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M4.2 5.8a2.2 2.2 0 0 1 2.2-2.2h13.2v16.8H6.4a2.2 2.2 0 0 0-2.2 2.2z" />
    <path d="M4.2 19.8a2.2 2.2 0 0 1 2.2-2.2h13.2" />
  </Glyph>
);

export const MaximizeIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M9.4 4.4H4.4v5M14.6 4.4h5v5M14.6 19.6h5v-5M9.4 19.6h-5v-5" />
  </Glyph>
);

export const MinimizeIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M4.4 9.4h5v-5M19.6 9.4h-5v-5M19.6 14.6h-5v5M4.4 14.6h5v5" />
  </Glyph>
);

export const IndentIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M10.4 6h9.4M10.4 12h9.4M10.4 18h9.4" />
    <path d="m4.4 8.4 3.2 3.6-3.2 3.6" />
  </Glyph>
);

export const OutdentIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M10.4 6h9.4M10.4 12h9.4M10.4 18h9.4" />
    <path d="M7.6 8.4 4.4 12l3.2 3.6" />
  </Glyph>
);

export const EraserIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M8.2 20 4 15.8a2.1 2.1 0 0 1 0-3l7.9-7.9a2.1 2.1 0 0 1 3 0l3.9 3.9a2.1 2.1 0 0 1 0 3L12.2 20z" />
    <path d="M20 20h-7.8M9.6 6.6l6.8 6.8" />
  </Glyph>
);

export const SmileIcon = (props: IconProps) => (
  <Glyph {...props}>
    <circle cx="12" cy="12" r="8.6" />
    <path d="M8.5 14.1a4.1 4.1 0 0 0 7 0" />
    <path d="M9.2 9.7h.01M14.8 9.7h.01" strokeWidth={2.4} />
  </Glyph>
);

export const GlobeIcon = (props: IconProps) => (
  <Glyph {...props}>
    <circle cx="12" cy="12" r="8.6" />
    <path d="M3.6 12h16.8M12 3.4c2.2 2.4 3.4 5.4 3.4 8.6s-1.2 6.2-3.4 8.6c-2.2-2.4-3.4-5.4-3.4-8.6S9.8 5.8 12 3.4Z" />
  </Glyph>
);

export const PlusIcon = (props: IconProps) => (
  <Glyph {...props}>
    <path d="M12 5.2v13.6M5.2 12h13.6" />
  </Glyph>
);

export const BrandGlyph = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M8.4 16.6 15.6 6.2"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <circle cx="16.2" cy="16.6" r="2.1" fill="currentColor" />
  </svg>
);