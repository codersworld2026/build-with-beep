import type { SVGProps } from 'react';

/** Chunky line icons that match the drawings. They are decoration: the button has the words. */
function Icon({ children, ...rest }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="1.25em" height="1.25em" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>
      {children}
    </svg>
  );
}

export const PlayIcon = () => <Icon fill="currentColor"><path d="M7 4.500v15l12-7.500z" /></Icon>;
export const ArrowIcon = () => <Icon><path d="M4 12h15M13 5.500 19.500 12 13 18.500" /></Icon>;
export const BackIcon = () => <Icon><path d="M20 12H5M11 5.500 4.500 12l6.500 6.500" /></Icon>;
export const HomeIcon = () => <Icon><path d="M4 11.500 12 4l8 7.500M6.500 10v9.500h11V10" /></Icon>;
export const CheckIcon = () => <Icon><path d="m4.500 12.500 5 5 10-11" /></Icon>;
export const LockIcon = () => <Icon><rect x="5" y="11" width="14" height="9" rx="2.500" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></Icon>;
export const AgainIcon = () => <Icon><path d="M5 12a7 7 0 1 0 2.300-5.200M5 4v4.500h4.500" /></Icon>;
export const PencilIcon = () => <Icon><path d="m5 19 1-4L16.500 4.500l3 3L9 18z" /></Icon>;
export const DoorIcon = () => <Icon><path d="M13 4H6v16h7M10.500 12H20M16.500 8.500 20 12l-3.500 3.500" /></Icon>;
export const PlusIcon = () => <Icon><path d="M12 5v14M5 12h14" /></Icon>;
export const DiceIcon = () => (
  <Icon><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M8.500 8.500h.01M15.500 15.500h.01M12 12h.01" /></Icon>
);
export const SoundIcon = () => <Icon><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.500 4.500 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11" /></Icon>;
export const MuteIcon = () => <Icon><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5" /></Icon>;
